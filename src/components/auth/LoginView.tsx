import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MoutryxLogo } from '../common/MoutryxLogo';
import {
  Lock,
  Mail,
  User,
  Phone,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  Building2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { UserRole } from '../../types';

export const LoginView: React.FC = () => {
  const { login, register, error, clearError } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('proprietario');
  const [regCompanyId, setRegCompanyId] = useState('comp-1');

  // Quick Demo Accounts
  const demoAccounts = [
    {
      label: 'Lucas Moura',
      role: 'Proprietário',
      email: 'lucas@moutryx.com',
      password: 'senha123',
      company: 'AeroAgro Drones (comp-1)',
      badge: 'bg-emerald-900/80 text-emerald-300 border-emerald-700',
    },
    {
      label: 'Mariana Costa',
      role: 'Administradora',
      email: 'admin@moutryx.com',
      password: 'admin123',
      company: 'AeroAgro Drones (comp-1)',
      badge: 'bg-blue-900/80 text-blue-300 border-blue-700',
    },
    {
      label: 'Rodrigo Toledo',
      role: 'Gestor Operacional',
      email: 'gestor@moutryx.com',
      password: 'gestor123',
      company: 'AeroAgro Drones (comp-1)',
      badge: 'bg-cyan-900/80 text-cyan-300 border-cyan-700',
    },
    {
      label: 'João Pedro',
      role: 'Piloto / Campo',
      email: 'piloto@moutryx.com',
      password: 'piloto123',
      company: 'AeroAgro Drones (comp-1)',
      badge: 'bg-amber-900/80 text-amber-300 border-amber-700',
    },
    {
      label: 'Patrícia Nogueira',
      role: 'Financeiro',
      email: 'financeiro@moutryx.com',
      password: 'financeiro123',
      company: 'AeroAgro Drones (comp-1)',
      badge: 'bg-teal-900/80 text-teal-300 border-teal-700',
    },
    {
      label: 'Diretor AgroFly',
      role: 'Proprietário Tenant B',
      email: 'agrofly@moutryx.com',
      password: 'senha123',
      company: 'AgroFly Drones (comp-2)',
      badge: 'bg-purple-900/80 text-purple-300 border-purple-700',
    },
  ];

  const handleQuickLogin = async (acc: typeof demoAccounts[0]) => {
    setLoginEmail(acc.email);
    setLoginPassword(acc.password);
    setLocalError(null);
    clearError();
    setIsSubmitting(true);
    await login(acc.email, acc.password);
    setIsSubmitting(false);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    if (!loginEmail || !loginPassword) {
      setLocalError('Preencha seu e-mail e senha.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(loginEmail, loginPassword);
    setIsSubmitting(false);
    if (!result.success) {
      setLocalError(result.error || 'Credenciais inválidas.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    if (!regName.trim()) {
      setLocalError('Informe seu nome completo.');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setLocalError('Informe um e-mail válido.');
      return;
    }
    if (regPassword.length < 6) {
      setLocalError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    setIsSubmitting(true);
    const result = await register({
      name: regName,
      email: regEmail,
      password: regPassword,
      role: regRole,
      companyId: regCompanyId,
      phone: regPhone,
    });
    setIsSubmitting(false);
    if (!result.success) {
      setLocalError(result.error || 'Erro ao realizar cadastro.');
    }
  };

  const currentDisplayError = localError || error;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#0B251A] via-[#123C2A] to-[#0D1E16] flex flex-col justify-center items-center p-4 sm:p-6 text-white">
      {/* Background Subtle Grid Accent */}
      <div className="absolute inset-0 bg-[radial-gradient(#2F6B3F_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />

      <div className="relative w-full max-w-md z-10">
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <MoutryxLogo variant="stacked" size="lg" />
          </div>
          <p className="text-xs text-[#D8C7A3] font-medium tracking-wide">
            SISTEMA OPERACIONAL AEROAGRÍCOLA & GESTÃO DE DRONES
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-[#17211C]/90 backdrop-blur-md border border-[#2F6B3F]/40 rounded-2xl p-6 sm:p-8 shadow-2xl">
          {/* Tab Switcher */}
          <div className="flex rounded-xl bg-[#0B251A] p-1 mb-6 border border-[#2F6B3F]/30">
            <button
              id="tab-login"
              type="button"
              onClick={() => {
                setMode('login');
                setLocalError(null);
                clearError();
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#2F6B3F] text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Acessar Sistema
            </button>
            <button
              id="tab-register"
              type="button"
              onClick={() => {
                setMode('register');
                setLocalError(null);
                clearError();
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#2F6B3F] text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Novo Cadastro
            </button>
          </div>

          {/* Error Banner */}
          {currentDisplayError && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#B94A48]/50 bg-[#B94A48]/20 p-3 text-xs text-red-200 animate-fadeIn">
              <AlertCircle className="h-4 w-4 text-[#B94A48] shrink-0 mt-0.5" />
              <span>{currentDisplayError}</span>
            </div>
          )}

          {/* Login Form */}
          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="login-email">
                  E-mail Profissional
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="seu.email@empresa.com.br"
                    className="w-full pl-9 pr-3 py-2.5 bg-[#0B251A] border border-[#2F6B3F]/40 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#5F8F4E] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5" htmlFor="login-password">
                  Senha
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-10 py-2.5 bg-[#0B251A] border border-[#2F6B3F]/40 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#5F8F4E] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                id="btn-login-submit"
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#2F6B3F] hover:bg-[#245431] text-white font-bold text-xs tracking-wide shadow-lg shadow-[#2F6B3F]/30 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Autenticando...</span>
                  </>
                ) : (
                  <>
                    <span>Entrar no MOUTRYX</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1" htmlFor="reg-name">
                  Nome Completo
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="h-4 w-4" />
                  </div>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Ex: João da Silva"
                    className="w-full pl-9 pr-3 py-2 bg-[#0B251A] border border-[#2F6B3F]/40 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#5F8F4E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1" htmlFor="reg-email">
                  E-mail
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="seu.email@empresa.com"
                    className="w-full pl-9 pr-3 py-2 bg-[#0B251A] border border-[#2F6B3F]/40 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#5F8F4E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1" htmlFor="reg-password">
                    Senha (mín. 6)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="h-3.5 w-3.5" />
                    </div>
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full pl-8 pr-2 py-2 bg-[#0B251A] border border-[#2F6B3F]/40 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#5F8F4E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1" htmlFor="reg-phone">
                    WhatsApp / Fone
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="h-3.5 w-3.5" />
                    </div>
                    <input
                      id="reg-phone"
                      type="text"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="(66) 99999-9999"
                      className="w-full pl-8 pr-2 py-2 bg-[#0B251A] border border-[#2F6B3F]/40 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#5F8F4E]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1" htmlFor="reg-role">
                    Função Principal
                  </label>
                  <select
                    id="reg-role"
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as UserRole)}
                    className="w-full py-2 px-2.5 bg-[#0B251A] border border-[#2F6B3F]/40 rounded-xl text-xs text-white focus:outline-none focus:border-[#5F8F4E]"
                  >
                    <option value="proprietario">Proprietário</option>
                    <option value="administrador">Administrador</option>
                    <option value="gestor_operacional">Gestor Operacional</option>
                    <option value="piloto">Piloto de Drone</option>
                    <option value="financeiro">Financeiro</option>
                    <option value="consultor">Consultor Agronômico</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1" htmlFor="reg-company">
                    Empresa / Tenant
                  </label>
                  <select
                    id="reg-company"
                    value={regCompanyId}
                    onChange={(e) => setRegCompanyId(e.target.value)}
                    className="w-full py-2 px-2.5 bg-[#0B251A] border border-[#2F6B3F]/40 rounded-xl text-xs text-white focus:outline-none focus:border-[#5F8F4E]"
                  >
                    <option value="comp-1">AeroAgro Drones (MT)</option>
                    <option value="comp-2">AgroFly Drones (Tenant B)</option>
                  </select>
                </div>
              </div>

              <button
                id="btn-register-submit"
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#5F8F4E] hover:bg-[#4E763F] text-white font-bold text-xs tracking-wide shadow-lg shadow-[#5F8F4E]/30 transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Cadastrando...</span>
                  </>
                ) : (
                  <>
                    <span>Criar Conta no Sistema</span>
                    <CheckCircle2 className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Fast Demo Accounts Quick Fill */}
          <div className="mt-6 pt-5 border-t border-[#2F6B3F]/30">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-bold text-[#D8C7A3] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#D8C7A3]" />
                Acesso Rápido de Demonstração
              </span>
              <span className="text-[10px] text-slate-400">1-clique para entrar</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map((acc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickLogin(acc)}
                  disabled={isSubmitting}
                  className="flex flex-col items-start p-2 rounded-xl bg-[#0B251A]/80 hover:bg-[#2F6B3F]/30 border border-[#2F6B3F]/40 hover:border-[#5F8F4E] transition-all text-left cursor-pointer group disabled:opacity-50"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold text-slate-100 group-hover:text-white truncate">
                      {acc.label}
                    </span>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded border font-semibold ${acc.badge}`}>
                      {acc.role.split(' ')[0]}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 truncate mt-0.5">{acc.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Security Note */}
        <div className="mt-6 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#5F8F4E]" />
          <span>Autenticação criptografada com scrypt e sessões HMAC-SHA256</span>
        </div>
      </div>
    </div>
  );
};
