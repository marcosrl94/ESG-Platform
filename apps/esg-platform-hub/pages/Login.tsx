import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  UserPlus,
  Eye,
  EyeOff,
  CheckCircle,
  X,
  Zap,
} from 'lucide-react';

declare global {
  interface Window {
    __ESG_GOOGLE_INIT__?: boolean;
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (r: { credential: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
            ux_mode?: 'popup' | 'redirect';
          }) => void;
          renderButton: (
            el: HTMLElement,
            config: { theme?: string; size?: string; text?: string; width?: number; ux_mode?: string }
          ) => void;
        };
      };
    };
  }
}

const loadGoogleScript = (): Promise<void> =>
  new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }
    const el = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
    if (el) {
      el.addEventListener('load', () => resolve());
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google'));
    document.head.appendChild(script);
  });

const LoginPage: React.FC = () => {
  const {
    login,
    loginWithGoogle,
    register,
    isLoading,
    error,
    clearError,
  } = useAuth();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registerData, setRegisterData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
  });
  const [rememberMe, setRememberMe] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const googleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const remembered = localStorage.getItem('esg_remembered_email');
    if (remembered && !isRegisterMode) {
      setEmail(remembered);
      setRememberMe(true);
    }
  }, [isRegisterMode]);

  useEffect(() => {
    if (rememberMe && email) {
      localStorage.setItem('esg_remembered_email', email);
    } else if (!rememberMe) {
      localStorage.removeItem('esg_remembered_email');
    }
  }, [rememberMe, email]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash ? new URLSearchParams(window.location.hash.slice(1)) : null;
    const credential =
      params.get('credential') || params.get('id_token') || hash?.get('id_token') || hash?.get('credential');

    if (credential) {
      window.history.replaceState({}, document.title, window.location.pathname);
      loginWithGoogle(rememberMe, keepSignedIn, credential)
        .then(() => setSuccess(true))
        .catch((e) => setLocalError((e as Error).message));
    }
  }, [loginWithGoogle, rememberMe, keepSignedIn]);

  useEffect(() => {
    if (isRegisterMode || !googleRef.current || window.__ESG_GOOGLE_INIT__) return;

    const GOOGLE_CLIENT_ID =
      import.meta.env.VITE_GOOGLE_CLIENT_ID ||
      '169907416354-f7a2tcrkhtq4pbel40tc2ho6c84npkd2.apps.googleusercontent.com';

    if (!GOOGLE_CLIENT_ID) return;

    window.__ESG_GOOGLE_INIT__ = true;

    loadGoogleScript()
      .then(() => {
        if (!window.google?.accounts?.id || !googleRef.current) return;
        if (googleRef.current.querySelector('div[role="button"]')) return;

        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (r) => {
            clearError();
            setLocalError(null);
            try {
              await loginWithGoogle(rememberMe, keepSignedIn, r.credential);
              setSuccess(true);
            } catch (e) {
              setLocalError((e as Error).message);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
          ux_mode: 'popup',
        });

        window.google.accounts.id.renderButton(googleRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          width: googleRef.current.offsetWidth || 320,
          ux_mode: 'popup',
        });
      })
      .catch(() => setLocalError('Google Sign-In no disponible'));
  }, [isRegisterMode, loginWithGoogle, rememberMe, keepSignedIn, clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalError(null);
    setSuccess(false);

    try {
      if (isRegisterMode) {
        if (registerData.password !== registerData.confirmPassword) {
          setLocalError('Las contraseñas no coinciden');
          return;
        }
        if (registerData.password.length < 8) {
          setLocalError('La contraseña debe tener al menos 8 caracteres');
          return;
        }
        await register(
          {
            email: registerData.email,
            password: registerData.password,
            name: registerData.name,
          },
          rememberMe,
          keepSignedIn
        );
        setSuccess(true);
      } else {
        await login(email, password, rememberMe, keepSignedIn);
        setSuccess(true);
      }
    } catch {
      // error ya en context
    }
  };

  const handleDemoLogin = async () => {
    clearError();
    setLocalError(null);
    setSuccess(false);
    try {
      await login('demo@esg.local', 'demo123', true, true);
      setSuccess(true);
    } catch {
      // ignore
    }
  };

  const err = error || localError;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#000] overflow-hidden relative">
      {/* Grid background */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,255,136,0.4) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,255,136,0.4) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#000] via-[#050505] to-[#000]" />
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#00ff88]/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#0066cc]/10 rounded-full blur-3xl" />

      <div className="w-full max-w-[420px] z-10 p-6">
        <div className="bg-[#0a0a0a]/95 backdrop-blur-xl rounded-2xl border border-[#1a1a1a] overflow-hidden shadow-2xl shadow-black/50">
          {/* Header - estilo Salesforce */}
          <div className="p-8 text-center border-b border-[#1a1a1a]">
            <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-[#00ff88] to-[#00a8ff] flex items-center justify-center shadow-lg shadow-[#00ff88]/25">
              <ShieldCheck className="w-7 h-7 text-black" strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight mb-1">
              ESG Platform 360
            </h1>
            <p className="text-[11px] text-[#666] uppercase tracking-[0.2em] font-medium">
              Acceso unificado · Gestión sostenible
            </p>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-[#1a1a1a]">
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode(false);
                clearError();
                setLocalError(null);
              }}
              className={`flex-1 py-3.5 text-sm font-medium flex items-center justify-center gap-2 ${
                !isRegisterMode ? 'text-[#00ff88] bg-[#0a0a0a] border-b-2 border-[#00ff88]' : 'text-[#666] hover:text-white hover:bg-[#111]'
              }`}
            >
              <Lock size={14} />
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode(true);
                clearError();
                setLocalError(null);
              }}
              className={`flex-1 py-3.5 text-sm font-medium flex items-center justify-center gap-2 ${
                isRegisterMode ? 'text-[#00ff88] bg-[#0a0a0a] border-b-2 border-[#00ff88]' : 'text-[#666] hover:text-white hover:bg-[#111]'
              }`}
            >
              <UserPlus size={14} />
              Registrarse
            </button>
          </div>

          {/* Form */}
          <div className="p-6">
            {success && (
              <div className="mb-4 p-3 bg-[#00ff88]/10 border border-[#00ff88]/30 rounded-lg flex items-center gap-3">
                <CheckCircle className="text-[#00ff88] shrink-0" size={20} />
                <p className="text-sm text-[#00ff88] font-medium">¡Autenticación correcta! Redirigiendo...</p>
              </div>
            )}

            {err && (
              <div className="mb-4 p-3 bg-red-500/10 border-l-4 border-red-500 rounded flex items-start gap-2">
                <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
                <span className="flex-1 text-sm text-red-400">{err}</span>
                <button type="button" onClick={() => { clearError(); setLocalError(null); }} className="text-red-400 hover:text-red-300">
                  <X size={16} />
                </button>
              </div>
            )}

            {/* Acceso Demo - destacado */}
            {!isRegisterMode && (
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={isLoading}
                className="w-full mb-5 py-3 px-4 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/40 hover:bg-[#00ff88]/25 hover:border-[#00ff88]/60 transition-all disabled:opacity-50"
              >
                <Zap size={18} />
                Acceso demo (sin backend)
              </button>
            )}

            {/* Google */}
            {!isRegisterMode && (
              <div className="mb-5">
                <div ref={googleRef} className="flex justify-center min-h-[48px]" />
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#1a1a1a]" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="px-3 bg-[#0a0a0a] text-[10px] text-[#555] uppercase">o con email</span>
                  </div>
                </div>
              </div>
            )}

            {isLoading && !success ? (
              <div className="py-8 flex justify-center">
                <div className="w-10 h-10 border-2 border-[#00ff88] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {isRegisterMode ? (
                  <>
                    <div>
                      <label className="block text-[11px] font-medium text-[#888] mb-1.5 uppercase tracking-wider">Nombre</label>
                      <input
                        type="text"
                        value={registerData.name}
                        onChange={(e) => setRegisterData((p) => ({ ...p, name: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-[#111] border border-[#1a1a1a] rounded-lg text-white placeholder-[#444] focus:ring-2 focus:ring-[#00ff88]/50 focus:border-[#00ff88] outline-none text-sm"
                        placeholder="Tu nombre"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#888] mb-1.5 uppercase tracking-wider">Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]" />
                        <input
                          type="email"
                          value={registerData.email}
                          onChange={(e) => setRegisterData((p) => ({ ...p, email: e.target.value }))}
                          className="w-full pl-10 pr-4 py-2.5 bg-[#111] border border-[#1a1a1a] rounded-lg text-white placeholder-[#444] focus:ring-2 focus:ring-[#00ff88]/50 focus:border-[#00ff88] outline-none text-sm"
                          placeholder="email@ejemplo.com"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#888] mb-1.5 uppercase tracking-wider">Contraseña</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={registerData.password}
                          onChange={(e) => setRegisterData((p) => ({ ...p, password: e.target.value }))}
                          className="w-full pl-10 pr-10 py-2.5 bg-[#111] border border-[#1a1a1a] rounded-lg text-white placeholder-[#444] focus:ring-2 focus:ring-[#00ff88]/50 focus:border-[#00ff88] outline-none text-sm"
                          placeholder="••••••••"
                          required
                          minLength={8}
                        />
                        <button type="button" onClick={() => setShowPassword((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555] hover:text-white">
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                      <p className="mt-1 text-[10px] text-[#555]">Mínimo 8 caracteres</p>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#888] mb-1.5 uppercase tracking-wider">Confirmar contraseña</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]" />
                        <input
                          type={showConfirm ? 'text' : 'password'}
                          value={registerData.confirmPassword}
                          onChange={(e) => setRegisterData((p) => ({ ...p, confirmPassword: e.target.value }))}
                          className="w-full pl-10 pr-10 py-2.5 bg-[#111] border border-[#1a1a1a] rounded-lg text-white placeholder-[#444] focus:ring-2 focus:ring-[#00ff88]/50 focus:border-[#00ff88] outline-none text-sm"
                          placeholder="••••••••"
                          required
                        />
                        <button type="button" onClick={() => setShowConfirm((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555] hover:text-white">
                          {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-[11px] font-medium text-[#888] mb-1.5 uppercase tracking-wider">Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full pl-10 pr-4 py-2.5 bg-[#111] border border-[#1a1a1a] rounded-lg text-white placeholder-[#444] focus:ring-2 focus:ring-[#00ff88]/50 focus:border-[#00ff88] outline-none text-sm"
                          placeholder="email@ejemplo.com"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#888] mb-1.5 uppercase tracking-wider">Contraseña</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555]" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full pl-10 pr-10 py-2.5 bg-[#111] border border-[#1a1a1a] rounded-lg text-white placeholder-[#444] focus:ring-2 focus:ring-[#00ff88]/50 focus:border-[#00ff88] outline-none text-sm"
                          placeholder="••••••••"
                          required
                        />
                        <button type="button" onClick={() => setShowPassword((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555] hover:text-white">
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="w-3.5 h-3.5 rounded border-[#333] bg-[#111] text-[#00ff88] focus:ring-[#00ff88]" />
                        <span className="text-[11px] text-[#777]">Recordar email</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={keepSignedIn} onChange={(e) => setKeepSignedIn(e.target.checked)} className="w-3.5 h-3.5 rounded border-[#333] bg-[#111] text-[#00ff88] focus:ring-[#00ff88]" />
                        <span className="text-[11px] text-[#777]">Mantener sesión (30 días)</span>
                      </label>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={isLoading || (isRegisterMode && registerData.password !== registerData.confirmPassword)}
                  className="w-full py-3 mt-4 rounded-lg font-semibold text-sm text-black bg-gradient-to-r from-[#00ff88] to-[#00a8ff] hover:from-[#00e673] hover:to-[#0099e6] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                >
                  {isRegisterMode ? 'Crear cuenta' : 'Iniciar sesión'}
                  <ArrowRight size={18} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
