import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

type AuthStep = 'signin' | 'register' | 'verify' | 'forgot' | 'reset';

const USERNAME_REGEX = /^[a-z0-9_.-]{3,30}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_REGEX = /^\d{6}$/;

const extractErrorMessage = (err: unknown, fallback: string): string => {
  const axiosErr = err as { response?: { status?: number; data?: { message?: string } | string } };
  const status = axiosErr?.response?.status;
  if (status === 429) {
    return 'Too many requests. Please wait a minute and try again.';
  }
  const data = axiosErr?.response?.data;
  if (typeof data === 'object' && data !== null && typeof data.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (typeof data === 'string' && data.trim()) {
    return data;
  }
  if (status === 401) {
    return 'Invalid username, email, or password.';
  }
  return fallback;
};

export const AuthPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, requestOtp, verifyOtp, forgotPassword, resetPassword } = useAuth();

  const [step, setStep] = useState<AuthStep>(() =>
    location.pathname === '/register' ? 'register' : 'signin'
  );

  // Credentials kept strictly in component state (never localStorage)
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [resendCooldown, setResendCooldown] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  useEffect(() => {
    if (step === 'signin') {
      document.title = 'Sign In — CalTrack';
    } else if (step === 'register') {
      document.title = 'Create Account — CalTrack';
    } else if (step === 'verify') {
      document.title = 'Verify Email — CalTrack';
    } else {
      document.title = 'Reset Password — CalTrack';
    }
  }, [step]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const switchMode = (target: 'signin' | 'register') => {
    setStep(target);
    setFieldError(null);
    setOtp('');
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier) {
      setFieldError('Please enter your username or email.');
      return;
    }
    if (password.length < 6 || password.length > 72) {
      setFieldError('Password must be between 6 and 72 characters.');
      return;
    }

    try {
      setIsSubmitting(true);
      await login(trimmedIdentifier, password);
      navigate('/dashboard');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to sign in. Please try again.');
      setFieldError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);

    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    if (!USERNAME_REGEX.test(trimmedUsername)) {
      setFieldError(
        'Username must be 3–30 characters and use only lowercase letters, numbers, underscores, dots, or hyphens.'
      );
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setFieldError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6 || password.length > 72) {
      setFieldError('Password must be between 6 and 72 characters.');
      return;
    }

    try {
      setIsSubmitting(true);
      await requestOtp(trimmedUsername, trimmedEmail, password);
      setOtp('');
      setResendCooldown(60);
      setStep('verify');
      toast.success(`Verification code sent to ${trimmedEmail}`);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Could not send verification code. Please try again.');
      setFieldError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);

    const cleanOtp = otp.trim();
    if (!OTP_REGEX.test(cleanOtp)) {
      setFieldError('Please enter the 6-digit verification code.');
      return;
    }

    try {
      setIsSubmitting(true);
      const trimmedEmail = email.trim();
      const trimmedUsername = username.trim();
      await verifyOtp(trimmedEmail, cleanOtp);
      await login(trimmedUsername, password);
      toast.success('Account created. Welcome to CalTrack!');
      navigate('/dashboard');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Invalid or expired verification code.');
      setFieldError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;
    setFieldError(null);

    try {
      setIsResending(true);
      await requestOtp(username.trim(), email.trim(), password);
      setResendCooldown(60);
      toast.success('A new verification code has been sent.');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Could not resend verification code. Please try again.');
      setFieldError(msg);
      toast.error(msg);
    } finally {
      setIsResending(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);

    const trimmedEmail = resetEmail.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setFieldError('Please enter a valid email address.');
      return;
    }

    try {
      setIsSubmitting(true);
      const message = await forgotPassword(trimmedEmail);
      setOtp('');
      setNewPassword('');
      setResendCooldown(60);
      setStep('reset');
      toast.success(message || 'If that email is registered, a code was sent');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Could not send reset code. Please try again.');
      setFieldError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);

    const cleanOtp = otp.trim();
    if (!OTP_REGEX.test(cleanOtp)) {
      setFieldError('Please enter the 6-digit reset code.');
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 72) {
      setFieldError('Password must be between 6 and 72 characters.');
      return;
    }

    try {
      setIsSubmitting(true);
      const trimmedEmail = resetEmail.trim();
      await resetPassword(trimmedEmail, cleanOtp, newPassword);
      toast.success('Password reset successfully. Sign in with your new password.');
      setIdentifier(trimmedEmail);
      setPassword('');
      setNewPassword('');
      setOtp('');
      setFieldError(null);
      setStep('signin');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Invalid or expired reset code.');
      setFieldError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendResetOtp = async () => {
    if (resendCooldown > 0 || isResending) return;
    setFieldError(null);

    try {
      setIsResending(true);
      const message = await forgotPassword(resetEmail.trim());
      setResendCooldown(60);
      toast.success(message || 'If that email is registered, a code was sent');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Could not resend reset code. Please try again.');
      setFieldError(msg);
      toast.error(msg);
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-11 h-11 mx-auto rounded-xl bg-green-700 text-white flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">CalTrack</h1>
          <p className="text-sm text-slate-600">
            Track daily calories, macros, and meals.
          </p>
        </div>

        {/* Auth Card */}
        <div className="ct-card p-6 sm:p-8">
          {(step === 'signin' || step === 'register') && (
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-6" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={step === 'signin'}
                onClick={() => switchMode('signin')}
                className={`min-h-[44px] sm:min-h-[38px] text-sm font-semibold rounded-md transition-colors ${
                  step === 'signin'
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={step === 'register'}
                onClick={() => switchMode('register')}
                className={`min-h-[44px] sm:min-h-[38px] text-sm font-semibold rounded-md transition-colors ${
                  step === 'register'
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Create account
              </button>
            </div>
          )}

          {fieldError && (
            <div
              role="alert"
              className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
            >
              {fieldError}
            </div>
          )}

          {/* STEP 1: SIGN IN */}
          {step === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4" noValidate>
              <div>
                <label htmlFor="signin-identifier" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Username or email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signin-identifier"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    required
                    placeholder="Enter username or email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="ct-input w-full pl-10 pr-3.5 py-2.5 placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="signin-password" className="block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = identifier.trim();
                      if (EMAIL_REGEX.test(trimmed)) {
                        setResetEmail(trimmed);
                      }
                      setFieldError(null);
                      setOtp('');
                      setNewPassword('');
                      setStep('forgot');
                    }}
                    className="text-xs font-semibold text-green-700 hover:text-green-800 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="signin-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="ct-input w-full pl-10 pr-3.5 py-2.5 placeholder:text-slate-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="ct-btn w-full mt-2 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: REGISTER */}
          {step === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4" noValidate>
              <div>
                <label htmlFor="reg-username" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-username"
                    type="text"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    required
                    placeholder="Choose a username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="ct-input w-full pl-10 pr-3.5 py-2.5 placeholder:text-slate-500"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  3–30 characters: lowercase letters, numbers, _, ., -
                </p>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="ct-input w-full pl-10 pr-3.5 py-2.5 placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    maxLength={72}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="ct-input w-full pl-10 pr-3.5 py-2.5 placeholder:text-slate-500"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-600">6 to 72 characters.</p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="ct-btn w-full mt-2 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending code...</span>
                  </>
                ) : (
                  <>
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 3: VERIFY 6-DIGIT CODE */}
          {step === 'verify' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('register');
                    setFieldError(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 min-h-[44px] sm:min-h-[32px]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Edit registration details</span>
                </button>
                <h2 className="text-lg font-bold text-slate-900">Enter verification code</h2>
                <p className="text-sm text-slate-600">
                  We sent a 6-digit code to <strong className="text-slate-900">{email.trim()}</strong>.
                </p>
              </div>

              <div>
                <label htmlFor="verify-otp" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  6-digit code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="verify-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="ct-input w-full pl-10 pr-3.5 py-2.5 tracking-[0.25em] font-semibold text-slate-900 placeholder:text-slate-400"
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-600">Code valid for 15 minutes.</p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="ct-btn w-full bg-green-700 hover:bg-green-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Verify and create account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-600">Didn&apos;t receive the code?</span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || isResending}
                  className="min-h-[44px] sm:min-h-[36px] px-3 inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 hover:text-green-800 disabled:text-slate-500 disabled:cursor-not-allowed rounded-lg"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
                  <span>
                    {resendCooldown > 0 ? `Resend code (${resendCooldown}s)` : 'Resend code'}
                  </span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: FORGOT PASSWORD (EMAIL) */}
          {step === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-4" noValidate>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('signin');
                    setFieldError(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 min-h-[44px] sm:min-h-[32px]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to sign in</span>
                </button>
                <h2 className="text-lg font-bold text-slate-900">Forgot password?</h2>
                <p className="text-sm text-slate-600">
                  Enter your account email and we&apos;ll send you a 6-digit code to reset your password.
                </p>
              </div>

              <div>
                <label htmlFor="forgot-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="ct-input w-full pl-10 pr-3.5 py-2.5 placeholder:text-slate-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="ct-btn w-full bg-green-700 hover:bg-green-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending code...</span>
                  </>
                ) : (
                  <>
                    <span>Send reset code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 5: RESET PASSWORD (CODE + NEW PASSWORD) */}
          {step === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4" noValidate>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('forgot');
                    setFieldError(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 min-h-[44px] sm:min-h-[32px]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change email</span>
                </button>
                <h2 className="text-lg font-bold text-slate-900">Reset password</h2>
                <p className="text-sm text-slate-600">
                  If <strong className="text-slate-900">{resetEmail.trim()}</strong> is registered, a 6-digit code was sent.
                </p>
              </div>

              <div>
                <label htmlFor="reset-otp" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  6-digit code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="ct-input w-full pl-10 pr-3.5 py-2.5 tracking-[0.25em] font-semibold text-slate-900 placeholder:text-slate-400"
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-600">Code valid for 15 minutes.</p>
              </div>

              <div>
                <label htmlFor="reset-new-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  New password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-new-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    maxLength={72}
                    placeholder="Create a new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="ct-input w-full pl-10 pr-3.5 py-2.5 placeholder:text-slate-500"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-600">6 to 72 characters.</p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="ct-btn w-full bg-green-700 hover:bg-green-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Resetting password...</span>
                  </>
                ) : (
                  <>
                    <span>Reset password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-600">Didn&apos;t receive the code?</span>
                <button
                  type="button"
                  onClick={handleResendResetOtp}
                  disabled={resendCooldown > 0 || isResending}
                  className="min-h-[44px] sm:min-h-[36px] px-3 inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 hover:text-green-800 disabled:text-slate-500 disabled:cursor-not-allowed rounded-lg"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
                  <span>
                    {resendCooldown > 0 ? `Resend code (${resendCooldown}s)` : 'Resend code'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
