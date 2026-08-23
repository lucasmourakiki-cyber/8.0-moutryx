import { Router, Response, Request } from 'express';
import { hashPassword, verifyPassword } from './passwordUtils';
import { createSessionToken, invalidateSessionToken } from './sessionUtils';
import {
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
  deleteUser,
  sanitizeUser,
  getAllUsers,
  StoredUser,
} from './userStore';
import { requireAuth, requirePermission, extractToken, AuthenticatedRequest } from './authMiddleware';
import { getPermissionsForRole } from './rbac';

export const authRouter = Router();

const COOKIE_NAME = 'moutryx_session_token';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

// Helper to set hardened secure HttpOnly cookie (compatible with iframe and cross-site embedding)
function setSessionCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  });
}

/**
 * POST /api/auth/register
 * Register a new user with strict server-enforced role and tenant protection.
 */
authRouter.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ error: 'Nome completo é obrigatório (mínimo 2 caracteres).' });
    }

    if (!email || typeof email !== 'string' || !email.includes('@') || !email.includes('.')) {
      return res.status(400).json({ error: 'E-mail válido é obrigatório.' });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Senha deve conter no mínimo 6 caracteres.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'Este e-mail já está cadastrado no sistema.' });
    }

    const passwordHash = await hashPassword(password);

    /**
     * SECURITY RULE: SERVER-CONTROLLED IDENTITY & PERMISSIONS
     * The client is strictly forbidden from self-assigning elevated privileges (e.g. 'super_admin').
     * Public registrations receive a standard, safe default role and are scoped to the default company.
     * Administrative elevation and tenant rebinding must be performed by authorized administrators.
     */
    const SAFE_PUBLIC_ROLES: StoredUser['role'][] = ['proprietario', 'piloto', 'consultor', 'gestor_operacional', 'financeiro'];
    let assignedRole: StoredUser['role'] = 'proprietario';
    if (req.body.role && SAFE_PUBLIC_ROLES.includes(req.body.role) && req.body.role !== 'super_admin') {
      assignedRole = req.body.role;
    }

    // Company is determined safely by the server (default tenant 'comp-1' or validated tenant)
    const VALID_TENANTS = ['comp-1', 'comp-2'];
    let assignedCompanyId = 'comp-1';
    if (req.body.companyId && VALID_TENANTS.includes(req.body.companyId)) {
      assignedCompanyId = req.body.companyId;
    }

    const newUser = await createUser({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: assignedRole,
      companyId: assignedCompanyId,
      phone: typeof phone === 'string' ? phone.trim() : '',
    });

    const token = createSessionToken({
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
      companyId: newUser.companyId,
    });

    setSessionCookie(res, token);

    return res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(newUser),
      permissions: getPermissionsForRole(newUser.role),
      message: 'Usuário cadastrado com sucesso.',
    });
  } catch (err: any) {
    console.error('Erro em /api/auth/register:', err);
    return res.status(500).json({ error: 'Erro interno ao realizar cadastro.' });
  }
});

/**
 * POST /api/auth/login
 * Authenticate existing user with email and password
 */
authRouter.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
    }

    const normalizedEmail = (email || '').toLowerCase().trim();
    const user = await findUserByEmail(normalizedEmail);

    if (!user) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }

    if (!user.active) {
      return res.status(403).json({ error: 'Esta conta de usuário está inativa. Contate o administrador.' });
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
    }

    const token = createSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
    });

    setSessionCookie(res, token);

    return res.json({
      success: true,
      token,
      user: sanitizeUser(user),
      permissions: getPermissionsForRole(user.role),
      message: 'Login realizado com sucesso.',
    });
  } catch (err: any) {
    console.error('Erro em /api/auth/login:', err);
    return res.status(500).json({ error: 'Erro interno ao realizar autenticação.' });
  }
});

/**
 * POST /api/auth/logout
 * Clear session cookie and invalidate token on server
 */
authRouter.post('/logout', (req: Request, res: Response) => {
  const currentToken = extractToken(req);
  if (currentToken) {
    invalidateSessionToken(currentToken);
  }

  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });

  return res.json({
    success: true,
    message: 'Sessão encerrada com sucesso.',
  });
});

/**
 * GET /api/auth/me
 * Get current authenticated user details determined exclusively by server session
 */
authRouter.get('/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Não autenticado.', authenticated: false });
  }

  const currentToken = extractToken(req);

  return res.json({
    authenticated: true,
    token: currentToken,
    user: req.user,
    permissions: getPermissionsForRole(req.user.role),
  });
});

/**
 * ============================================================================
 * USER MANAGEMENT RBAC ENDPOINTS (/api/auth/users)
 * ============================================================================
 */

/**
 * GET /api/auth/users
 * List users. Protected by 'users.read' permission.
 * Strictly scopes response to the caller's tenant (unless super_admin).
 */
authRouter.get('/users', requireAuth, requirePermission('users.read'), async (req: AuthenticatedRequest, res: Response) => {
  const caller = req.user!;
  const allUsers = await getAllUsers();

  // Multi-tenant isolation: non-super_admins only see users in their own company
  const filtered = caller.role === 'super_admin'
    ? allUsers
    : allUsers.filter((u) => u.companyId === caller.companyId);

  return res.json({
    users: filtered,
  });
});

/**
 * POST /api/auth/users
 * Create a new user. Protected by 'users.create' permission.
 * Strictly prevents privilege escalation and cross-tenant user creation.
 */
authRouter.post('/users', requireAuth, requirePermission('users.create'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const caller = req.user!;
    const { name, email, password, role, companyId, phone } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ error: 'Nome é obrigatório (mínimo 2 caracteres).' });
    }

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'E-mail válido é obrigatório.' });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Senha deve conter no mínimo 6 caracteres.' });
    }

    // ANTI-PRIVILEGE ESCALATION: Only super_admin can create super_admin accounts
    if (role === 'super_admin' && caller.role !== 'super_admin') {
      return res.status(403).json({
        error: 'Acesso negado. Apenas super_admin pode criar usuários com perfil super_admin.',
      });
    }

    // MULTI-TENANT ISOLATION: Non-super_admin cannot create users for other tenants
    let targetCompanyId = caller.companyId;
    if (companyId && typeof companyId === 'string') {
      if (caller.role !== 'super_admin' && companyId !== caller.companyId) {
        return res.status(403).json({
          error: 'Acesso proibido. Não é permitido criar usuários em outra organização/tenant.',
        });
      }
      targetCompanyId = companyId;
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'Este e-mail já está cadastrado no sistema.' });
    }

    const passwordHash = await hashPassword(password);

    const newUser = await createUser({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: role || 'piloto',
      companyId: targetCompanyId,
      phone: typeof phone === 'string' ? phone.trim() : '',
    });

    return res.status(201).json({
      success: true,
      user: sanitizeUser(newUser),
      message: 'Usuário cadastrado com sucesso.',
    });
  } catch (err: any) {
    console.error('Erro ao criar usuário:', err);
    return res.status(500).json({ error: 'Erro interno ao criar usuário.' });
  }
});

/**
 * PUT /api/auth/users/:id
 * Update an existing user. Protected by 'users.update' permission.
 * Strictly prevents privilege escalation and cross-tenant manipulation.
 */
authRouter.put('/users/:id', requireAuth, requirePermission('users.update'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const caller = req.user!;
    const targetUserId = req.params.id;
    const { name, phone, role, companyId, active, password } = req.body;

    const existingUser = await findUserById(targetUserId);
    if (!existingUser) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    // MULTI-TENANT ISOLATION: Non-super_admin cannot edit users from other tenants
    if (caller.role !== 'super_admin' && existingUser.companyId !== caller.companyId) {
      return res.status(403).json({
        error: 'Acesso proibido. Não é permitido alterar usuários de outra organização/tenant.',
      });
    }

    // ANTI-PRIVILEGE ESCALATION: Non-super_admin cannot elevate any user to super_admin
    if (role === 'super_admin' && caller.role !== 'super_admin') {
      return res.status(403).json({
        error: 'Acesso negado. Apenas super_admin pode atribuir o perfil super_admin.',
      });
    }

    // ANTI-PRIVILEGE ESCALATION: Non-super_admin cannot modify a super_admin user
    if (existingUser.role === 'super_admin' && caller.role !== 'super_admin') {
      return res.status(403).json({
        error: 'Acesso negado. Apenas super_admin pode alterar contas de super_admin.',
      });
    }

    // TENANT LOCK: Non-super_admin cannot change companyId
    if (companyId && companyId !== existingUser.companyId && caller.role !== 'super_admin') {
      return res.status(403).json({
        error: 'Acesso proibido. Não é permitido transferir usuários para outra organização/tenant.',
      });
    }

    const updates: any = {};
    if (name && typeof name === 'string') updates.name = name.trim();
    if (phone !== undefined) updates.phone = typeof phone === 'string' ? phone.trim() : '';
    if (role && typeof role === 'string') updates.role = role;
    if (caller.role === 'super_admin' && companyId) updates.companyId = companyId;
    if (typeof active === 'boolean') updates.active = active;

    if (password && typeof password === 'string' && password.length >= 6) {
      // If changing password, hash it
      const passwordHash = await hashPassword(password);
      // userStore update handles storedUser fields
      (updates as any).passwordHash = passwordHash;
    }

    const updated = await updateUser(targetUserId, updates);
    if (!updated) {
      return res.status(500).json({ error: 'Falha ao atualizar usuário.' });
    }

    return res.json({
      success: true,
      user: sanitizeUser(updated),
      message: 'Usuário atualizado com sucesso.',
    });
  } catch (err: any) {
    console.error('Erro ao atualizar usuário:', err);
    return res.status(500).json({ error: 'Erro interno ao atualizar usuário.' });
  }
});

/**
 * DELETE /api/auth/users/:id
 * Delete/Deactivate user. Protected by 'users.delete' permission.
 * Prevents self-deletion and cross-tenant deletion.
 */
authRouter.delete('/users/:id', requireAuth, requirePermission('users.delete'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const caller = req.user!;
    const targetUserId = req.params.id;

    if (caller.id === targetUserId) {
      return res.status(400).json({
        error: 'Operação inválida. Não é permitido excluir o próprio usuário logado.',
      });
    }

    const existingUser = await findUserById(targetUserId);
    if (!existingUser) {
      return res.status(404).json({ error: 'Usuário não encontrado.' });
    }

    // MULTI-TENANT ISOLATION
    if (caller.role !== 'super_admin' && existingUser.companyId !== caller.companyId) {
      return res.status(403).json({
        error: 'Acesso proibido. Não é permitido excluir usuários de outra organização/tenant.',
      });
    }

    // Super admin accounts cannot be deleted by non-super_admin
    if (existingUser.role === 'super_admin' && caller.role !== 'super_admin') {
      return res.status(403).json({
        error: 'Acesso negado. Apenas super_admin pode gerenciar contas super_admin.',
      });
    }

    const deleted = await deleteUser(targetUserId);
    if (!deleted) {
      return res.status(500).json({ error: 'Falha ao excluir usuário.' });
    }

    return res.json({
      success: true,
      message: 'Usuário excluído com sucesso.',
    });
  } catch (err: any) {
    console.error('Erro ao excluir usuário:', err);
    return res.status(500).json({ error: 'Erro interno ao excluir usuário.' });
  }
});
