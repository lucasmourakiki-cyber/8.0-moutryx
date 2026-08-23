import { Request, Response, NextFunction } from 'express';
import { verifySessionToken } from './sessionUtils';
import { findUserById, sanitizeUser, SafeUser } from './userStore';
import { Permission, hasPermission, ROLE_PERMISSIONS } from './rbac';
import { UserRole } from '../../types';

export interface AuthenticatedRequest extends Request {
  user?: SafeUser;
  authenticatedUser?: SafeUser;
  effectiveCompanyId?: string;
}

const COOKIE_NAME = 'moutryx_session_token';

/**
 * Extracts session token exclusively from HttpOnly Cookies or optional Bearer header
 */
export function extractToken(req: Request): string | null {
  // 1. Check cookies via cookie-parser middleware
  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }

  // 2. Fallback: Parse raw Cookie header if cookie-parser was bypassed
  const rawCookie = req.headers.cookie;
  if (rawCookie) {
    const match = rawCookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
    if (match && match[1]) {
      return decodeURIComponent(match[1]);
    }
  }

  // 3. Fallback: Authorization header (Bearer <token>) if provided
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }

  return null;
}

/**
 * Middleware: Strictly requires valid server-authenticated session.
 * Returns HTTP 401 if missing, invalid, or expired.
 */
export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({
      error: 'Não autenticado. Sessão ausente.',
      authenticated: false,
    });
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    return res.status(401).json({
      error: 'Sessão inválida ou expirada. Faça login novamente.',
      authenticated: false,
    });
  }

  const user = await findUserById(payload.userId);
  if (!user || !user.active) {
    return res.status(401).json({
      error: 'Usuário inativo ou inexistente.',
      authenticated: false,
    });
  }

  const sanitized = sanitizeUser(user);
  req.user = sanitized;
  req.authenticatedUser = sanitized;
  req.effectiveCompanyId = sanitized.companyId;
  next();
}

/**
 * Middleware: Optional authentication (attaches req.user & req.authenticatedUser if valid session exists)
 */
export async function optionalAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (token) {
    const payload = verifySessionToken(token);
    if (payload) {
      const user = await findUserById(payload.userId);
      if (user && user.active) {
        const sanitized = sanitizeUser(user);
        req.user = sanitized;
        req.authenticatedUser = sanitized;
        req.effectiveCompanyId = sanitized.companyId;
      }
    }
  }
  next();
}

/**
 * Middleware: Server-Side Granular Permission Enforcement (RBAC)
 * - If not authenticated: returns HTTP 401 Unauthorized
 * - If authenticated but role lacks the required permission(s): returns HTTP 403 Forbidden
 */
export function requirePermission(permissionOrList: Permission | Permission[]) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // 1. Ensure authentication is verified first
    if (!req.user) {
      // Try to authenticate on the fly if token present
      const token = extractToken(req);
      if (!token) {
        return res.status(401).json({
          error: 'Não autenticado. Sessão ausente.',
          authenticated: false,
        });
      }

      const payload = verifySessionToken(token);
      if (!payload) {
        return res.status(401).json({
          error: 'Sessão inválida ou expirada. Faça login novamente.',
          authenticated: false,
        });
      }

      const user = await findUserById(payload.userId);
      if (!user || !user.active) {
        return res.status(401).json({
          error: 'Usuário inativo ou inexistente.',
          authenticated: false,
        });
      }

      const sanitized = sanitizeUser(user);
      req.user = sanitized;
      req.authenticatedUser = sanitized;
      req.effectiveCompanyId = sanitized.companyId;
    }

    const userRole = req.user.role;
    const required = Array.isArray(permissionOrList) ? permissionOrList : [permissionOrList];

    // 2. Check if user's role has all required permissions
    const hasAll = required.every((perm) => hasPermission(userRole, perm));

    if (!hasAll) {
      return res.status(403).json({
        error: 'Acesso negado. Permissão insuficiente.',
        requiredPermissions: required,
        userRole: userRole,
        companyId: req.user.companyId,
      });
    }

    next();
  };
}

/**
 * Middleware: Server-Side Role Enforcement
 * - If not authenticated: returns HTTP 401 Unauthorized
 * - If authenticated but role is not in the allowed list: returns HTTP 403 Forbidden
 */
export function requireRole(allowedRoles: UserRole | UserRole[]) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      const token = extractToken(req);
      if (!token) {
        return res.status(401).json({
          error: 'Não autenticado. Sessão ausente.',
          authenticated: false,
        });
      }

      const payload = verifySessionToken(token);
      if (!payload) {
        return res.status(401).json({
          error: 'Sessão inválida ou expirada. Faça login novamente.',
          authenticated: false,
        });
      }

      const user = await findUserById(payload.userId);
      if (!user || !user.active) {
        return res.status(401).json({
          error: 'Usuário inativo ou inexistente.',
          authenticated: false,
        });
      }

      const sanitized = sanitizeUser(user);
      req.user = sanitized;
      req.authenticatedUser = sanitized;
      req.effectiveCompanyId = sanitized.companyId;
    }

    const userRole = req.user.role;
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    if (userRole !== 'super_admin' && !roles.includes(userRole)) {
      return res.status(403).json({
        error: 'Acesso negado. Perfil de usuário não autorizado para esta ação.',
        allowedRoles: roles,
        userRole: userRole,
      });
    }

    next();
  };
}

/**
 * Middleware: Enforces Multi-Tenant Isolation
 * - Prevents non-super_admin users from querying, mutating or passing a companyId different from their authenticated session.
 * - If a non-super_admin user specifies a target companyId that does not match req.user.companyId, returns HTTP 403.
 * - Forces req.effectiveCompanyId = req.user.companyId for regular users.
 */
export function enforceTenantIsolation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      error: 'Não autenticado. Sessão ausente.',
      authenticated: false,
    });
  }

  const requestedCompanyId =
    req.body?.companyId ||
    req.body?.companyContext?.companyId ||
    req.query?.companyId ||
    req.params?.companyId ||
    req.headers['x-company-id'];

  if (requestedCompanyId && typeof requestedCompanyId === 'string') {
    if (req.user.role !== 'super_admin' && requestedCompanyId !== req.user.companyId) {
      return res.status(403).json({
        error: 'Acesso proibido a dados de outra organização/tenant.',
        userCompanyId: req.user.companyId,
        attemptedCompanyId: requestedCompanyId,
      });
    }
    req.effectiveCompanyId = requestedCompanyId;
  } else {
    req.effectiveCompanyId = req.user.companyId;
  }

  next();
}
