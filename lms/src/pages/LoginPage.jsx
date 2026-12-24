import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import {
  GraduationCap,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { getFriendlyAuthError } from '../utils/security';

const COOLDOWN_KEY = 'csl_lms_login_cooldown';
const FAIL_COUNT_KEY = 'csl_lms_login_fails';
const MAX_FAILS = 5;
const COOLDOWN_SECONDS = 30;

export function LoginPage() {
  const { user, profile, loading: authLoading, authNotice, clearAuthNotice } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [cooldownRemaining, setCooldownRemaining] = useState(0);

  // Redirect if already signed in and active
  useEffect(() => {
    if (authLoading) return;
    if (user && profile) {
      if (profile.mustChangePassword === true) {
        navigate('/change-password', { replace: true });
      } else if (profile.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [authLoading, user, profile, navigate]);

  // Restore cooldown timer if active
  useEffect(() => {
    const readRemaining = () => {
      const until = Number(sessionStorage.getItem(COOLDOWN_KEY) || 0);
      const diff = Math.ceil((until - Date.now()) / 1000);
      return diff > 0 ? diff : 0;
    };

    const initial = readRemaining();
    setCooldownRemaining(initial);

    if (initial <= 0) return undefined;
    const timer = setInterval(() => {
      const rem = readRemaining();
      setCooldownRemaining(rem);
      if (rem <= 0) {
        sessionStorage.removeItem(COOLDOWN_KEY);
        sessionStorage.removeItem(FAIL_COUNT_KEY);
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownRemaining > 0]);

  const registerFailure = () => {
    const nextFails = Number(sessionStorage.getItem(FAIL_COUNT_KEY) || 0) + 1;
    sessionStorage.setItem(FAIL_COUNT_KEY, String(nextFails));
    if (nextFails >= MAX_FAILS) {
      const until = Date.now() + COOLDOWN_SECONDS * 1000;
      sessionStorage.setItem(COOLDOWN_KEY, String(until));
      setCooldownRemaining(COOLDOWN_SECONDS);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    clearAuthNotice();

    if (!isFirebaseConfigured) {
      setError('Firebase is not configured yet. Please add your project keys in src/firebase.js.');
      return;
    }

    if (cooldownRemaining > 0) {
      setError(`Too many failed attempts. Please wait ${cooldownRemaining}s and try again.`);
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
      sessionStorage.removeItem(FAIL_COUNT_KEY);
      sessionStorage.removeItem(COOLDOWN_KEY);
      // AuthContext listener validates users/{uid} and triggers redirect above
    } catch (err) {
      registerFailure();
      setError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    clearAuthNotice();

    if (!isFirebaseConfigured) {
      setError('Firebase is not configured yet. Please add your project keys in src/firebase.js.');
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your account email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setInfoMessage(
        'If an account exists for that email, a password reset link has been sent. Please check your inbox and spam folder.'
      );
    } catch (err) {
      setError(getFriendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setInfoMessage('');
    clearAuthNotice();
    if (!isFirebaseConfigured) {
      setError('Firebase is not configured yet.');
      return;
    }
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
      sessionStorage.removeItem(FAIL_COUNT_KEY);
      sessionStorage.removeItem(COOLDOWN_KEY);
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setError(getFriendlyAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0a1c2c]">
      {/* Left Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-[#0a1c2c] via-[#0c2638] to-[#0f4c4c] text-white border-r border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#0f4c4c] flex items-center justify-center border border-teal-400/40 shadow-lg">
            <GraduationCap className="w-6 h-6 text-teal-200" aria-hidden="true" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight">CoreSudo Labs</div>
            <div className="text-xs font-medium text-teal-300">Internship Learning Portal</div>
          </div>
        </div>

        <div className="max-w-md space-y-6">
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Build real projects. Track your growth. Earn your certificate.
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            Sign in with the credentials sent to you after your internship application was
            approved. Submit project links, receive mentor feedback, and download your
            verifiable certificate.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <div className="text-sm font-semibold text-teal-200">Invite-only access</div>
              <div className="text-xs text-slate-300 mt-1">
                Accounts are provisioned exclusively by CoreSudo Labs.
              </div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-4">
              <div className="text-sm font-semibold text-teal-200">Verified certificates</div>
              <div className="text-xs text-slate-300 mt-1">
                Unique IDs and QR verification links upon completion.
              </div>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400">
          © {new Date().getFullYear()} CoreSudo Labs · lms.coresudolabs.dev
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-10 bg-slate-50">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Brand */}
          <div className="flex lg:hidden items-center justify-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#0a1c2c] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-teal-300" aria-hidden="true" />
            </div>
            <div>
              <div className="font-bold text-[#0a1c2c] leading-tight">CoreSudo Labs</div>
              <div className="text-xs text-[#0f4c4c] font-medium">LMS Portal</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-[#0a1c2c] tracking-tight">
                {mode === 'login' ? 'Sign in to LMS' : 'Reset your password'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {mode === 'login'
                  ? 'Enter your internship email and password to continue.'
                  : 'Enter your email address and we will send you a reset link.'}
              </p>
            </div>

            {!isFirebaseConfigured && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900"
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <div>
                  <span className="font-semibold">Setup required:</span> Paste your Firebase web
                  config into <code className="font-mono">src/firebase.js</code> to enable login.
                </div>
              </div>
            )}

            {authNotice && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{authNotice}</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {infoMessage && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm text-emerald-800"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{infoMessage}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30 focus:border-[#0f4c4c]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setInfoMessage('');
                      }}
                      className="text-xs font-semibold text-[#0f4c4c] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30 focus:border-[#0f4c4c]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || cooldownRemaining > 0}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0a1c2c] hover:bg-[#0f4c4c] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-2.5 px-4 text-sm transition-colors cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {cooldownRemaining > 0
                      ? `Try again in ${cooldownRemaining}s`
                      : submitting
                      ? 'Signing in...'
                      : 'Sign In'}
                  </span>
                </button>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-slate-200" />
                  </div>
                  <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                    <span className="bg-white px-2.5 text-slate-400 font-semibold">
                      Founder / Admin
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleGoogleSignIn}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-800 font-semibold py-2.5 px-4 text-sm transition-colors cursor-pointer"
                >
                  <span>Sign in with Google</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Account email address
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      id="reset-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0f4c4c]/30 focus:border-[#0f4c4c]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0f4c4c] hover:bg-[#0a1c2c] disabled:opacity-60 text-white font-semibold py-2.5 px-4 text-sm transition-colors cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{submitting ? 'Sending link...' : 'Send Reset Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setInfoMessage('');
                  }}
                  className="w-full flex items-center justify-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0a1c2c] py-1 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to sign in</span>
                </button>
              </form>
            )}
          </div>

          <p className="text-center text-xs text-slate-500">
            Accounts are created only after internship approval. Apply at{' '}
            <a
              href="https://coresudolabs.dev/internships"
              className="font-semibold text-[#0f4c4c] hover:underline"
              rel="noopener noreferrer"
            >
              coresudolabs.dev/internships
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
