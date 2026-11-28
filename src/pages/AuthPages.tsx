import {
  createUserWithEmailAndPassword,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Mail, RefreshCw, Upload } from 'lucide-react';
import React, { useState } from 'react';
import { useAura } from '../context/AuraContext';
import { auth, configureAuthPersistence, googleProvider, mapFirebaseAuthError } from '../lib/firebase';
import { ensureFirestoreUserProfile, uploadProfilePicture } from '../services/firestoreService';

export function AuthPages({ mode }: { mode: 'login' | 'signup' | 'forgot-password' | 'verify-email' }) {
  const { firebaseUser, navigate, toast, refreshAll } = useAura();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setFormError('Profile picture must be JPEG, PNG, WebP, or GIF.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFormError('Profile picture must be 2 MB or smaller.');
      return;
    }
    setFormError('');
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleGoogleAuth = async () => {
    setFormError('');
    setSubmitting(true);
    try {
      await configureAuthPersistence(rememberMe);
      const cred = await signInWithPopup(auth, googleProvider);
      await ensureFirestoreUserProfile(cred.user);
      await refreshAll();
      toast('Signed in with Google', 'success');
      navigate('newchat');
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setFormError(msg);
      toast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!email.trim() || !password) {
      setFormError('Please enter both your email address and password.');
      return;
    }
    setSubmitting(true);
    try {
      await configureAuthPersistence(rememberMe);
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await ensureFirestoreUserProfile(cred.user);
      await refreshAll();
      toast('Welcome back to AURA AI', 'success');
      navigate('newchat');
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName) {
      setFormError('Full name is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setFormError('Password must be at least 8 characters and include both letters and numbers.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Password and Confirm Password do not match.');
      return;
    }
    if (!agreedTerms) {
      setFormError('You must agree to the Terms and Privacy Policy to create an account.');
      return;
    }

    setSubmitting(true);
    try {
      await configureAuthPersistence(true);
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      let uploadedPhotoUrl = '';
      if (avatarFile) {
        uploadedPhotoUrl = await uploadProfilePicture(cred.user.uid, avatarFile);
      }
      await updateProfile(cred.user, {
        displayName: cleanName,
        ...(uploadedPhotoUrl ? { photoURL: uploadedPhotoUrl } : {}),
      });
      await ensureFirestoreUserProfile(cred.user, {
        displayName: cleanName,
        photoURL: uploadedPhotoUrl,
      });
      try {
        await sendEmailVerification(cred.user);
      } catch {
        // Non-blocking verification dispatch
      }
      await refreshAll();
      toast('Account created! Verification email sent.', 'success');
      navigate('newchat');
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Enter a valid email address to receive a password reset link.');
      return;
    }
    setSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSuccessMsg(`Password reset instructions have been sent to ${email.trim()}.`);
    } catch (err) {
      setFormError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) {
      navigate('login');
      return;
    }
    setFormError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      await sendEmailVerification(auth.currentUser);
      setSuccessMsg(`Verification email dispatched to ${auth.currentUser.email}.`);
    } catch (err) {
      setFormError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckVerified = async () => {
    if (!auth.currentUser) {
      navigate('login');
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await reload(auth.currentUser);
      await refreshAll();
      if (auth.currentUser.emailVerified) {
        toast('Email verified!', 'success');
        navigate('newchat');
      } else {
        setFormError('Your email is still showing as unverified. Click the link in your inbox and check again.');
      }
    } catch (err) {
      setFormError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between p-4 sm:p-6 bg-[#FAFAFB] dark:bg-[#0F1115] aura-ambient-halo">
      <div className="max-w-[1100px] w-full mx-auto pt-1">
        <button
          type="button"
          onClick={() => navigate(firebaseUser ? 'newchat' : 'landing')}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#555] dark:text-[#9CA3AF] hover:text-[#171717] dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{firebaseUser ? 'Back to AURA AI Chat' : 'Back to AURA AI Home'}</span>
        </button>
      </div>

      <div className="my-auto py-8 flex items-center justify-center">
        <div className="w-full max-w-[440px] rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-xl p-7 space-y-5">
          <div className="flex flex-col items-center text-center space-y-2">
            <img src="/assets/aistudio/AuraAI_a29c2793.png" alt="AURA AI" className="w-12 h-12 object-contain" />
            <h1 className="text-[22px] font-semibold tracking-tight text-[#171717] dark:text-white">
              {mode === 'login' && 'Sign in to AURA AI'}
              {mode === 'signup' && 'Create your AURA AI account'}
              {mode === 'forgot-password' && 'Reset your password'}
              {mode === 'verify-email' && 'Verify your email address'}
            </h1>
            <p className="text-[13px] text-[#777] dark:text-[#9CA3AF]">
              {mode === 'login' && 'Access your personal AI conversations, projects, and tools.'}
              {mode === 'signup' && 'Start with Google or Email & Password — free to begin.'}
              {mode === 'forgot-password' && 'Enter your email and we will send a Firebase reset link.'}
              {mode === 'verify-email' && 'Confirm ownership of your email address for full account verification.'}
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-[#DE5264]/35 bg-[#FFF1F2] dark:bg-[#2A1519] px-3.5 py-2.5 text-[13px] text-[#B91C1C] dark:text-[#FCA5A5]"
            >
              {formError}
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl border border-[#16A36A]/35 bg-[#ECFDF5] dark:bg-[#0F241B] px-3.5 py-2.5 text-[13px] text-[#15803D] dark:text-[#86EFAC]">
              {successMsg}
            </div>
          )}

          {(mode === 'login' || mode === 'signup') && (
            <>
              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleAuth}
                className="w-full py-2.5 px-4 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#0F1115] hover:bg-[#F7F7F8] dark:hover:bg-[#1C2029] text-[13.5px] font-medium flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="flex items-center gap-3 text-[12px] text-[#888]">
                <div className="flex-1 h-px bg-[#EAEAEA] dark:bg-[#262A34]" />
                <span>or continue with email</span>
                <div className="flex-1 h-px bg-[#EAEAEA] dark:bg-[#262A34]" />
              </div>
            </>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="block text-[12.5px] font-medium mb-1">Email Address</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-medium mb-1">Password</label>
                <div className="relative">
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777] hover:text-[#171717] dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-[12.5px]">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-[#CCC]"
                  />
                  <span className="text-[#555] dark:text-[#D1D5DB]">Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => navigate('forgot-password')}
                  className="text-[#16A36A] font-medium hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? 'Signing in...' : 'Login'}
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-3.5">
              <div>
                <label className="block text-[12.5px] font-medium mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Vishal Kumar"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-medium mb-1">Email Address</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium mb-1">Password</label>
                  <div className="relative">
                    <input
                      required
                      minLength={8}
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 8 chars, letter+num"
                      className="w-full pl-3.5 pr-9 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#777]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium mb-1">Confirm Password</label>
                  <input
                    required
                    minLength={8}
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-medium mb-1">Profile Picture (optional)</label>
                <div className="flex items-center gap-3">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar preview" className="w-10 h-10 rounded-full object-cover border border-[#EAEAEA]" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#F1F1F2] dark:bg-[#0F1115] border border-[#EAEAEA] dark:border-[#262A34] flex items-center justify-center text-[13px] font-semibold">
                      {(name || 'A').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] cursor-pointer hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{avatarFile ? avatarFile.name : 'Choose image (max 2MB)'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-[12.5px] text-[#555] dark:text-[#D1D5DB] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 rounded border-[#CCC]"
                />
                <span>
                  I agree to the{' '}
                  <button
                    type="button"
                    onClick={() => navigate('terms')}
                    className="text-[#16A36A] font-medium underline"
                  >
                    Terms & Conditions
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => navigate('privacy')}
                    className="text-[#16A36A] font-medium underline"
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

          {mode === 'forgot-password' && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-[12.5px] font-medium mb-1">Registered Email Address</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13.5px]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? 'Sending...' : 'Send Password Reset Email'}
              </button>
            </form>
          )}

          {mode === 'verify-email' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[13.5px] font-medium">
                  {firebaseUser?.emailVerified ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#16A36A]" />
                      <span>Email Verified</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4 text-[#D97706]" />
                      <span>Verification Pending</span>
                    </>
                  )}
                </div>
                <div className="text-[12.5px] text-[#777] dark:text-[#9CA3AF]">
                  Account: {firebaseUser?.email || 'Not signed in'}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                {!firebaseUser?.emailVerified && (
                  <>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleResendVerification}
                      className="w-full py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13.5px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                    >
                      Resend Verification Email
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleCheckVerified}
                      className="w-full py-2.5 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>I Have Verified — Check Status</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => navigate(firebaseUser ? 'newchat' : 'login')}
                  className="w-full py-2.5 rounded-xl bg-[#16A36A] text-white text-[13.5px] font-semibold hover:opacity-90"
                >
                  {firebaseUser ? 'Continue to AURA AI Chat' : 'Go to Login'}
                </button>
              </div>
            </div>
          )}

          <div className="text-center text-[13px] text-[#777] dark:text-[#9CA3AF]">
            {mode === 'login' && (
              <>
                Don&apos;t have an account?{' '}
                <button type="button" onClick={() => navigate('signup')} className="text-[#16A36A] font-medium hover:underline">
                  Create Account
                </button>
              </>
            )}
            {mode === 'signup' && (
              <>
                Already have an account?{' '}
                <button type="button" onClick={() => navigate('login')} className="text-[#16A36A] font-medium hover:underline">
                  Login
                </button>
              </>
            )}
            {mode === 'forgot-password' && (
              <button type="button" onClick={() => navigate('login')} className="text-[#16A36A] font-medium hover:underline">
                Return to Login
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="text-center text-[12px] text-[#777] pb-2 flex items-center justify-center gap-4">
        <button type="button" onClick={() => navigate('privacy')} className="hover:underline">
          Privacy Policy
        </button>
        <button type="button" onClick={() => navigate('terms')} className="hover:underline">
          Terms & Conditions
        </button>
      </div>
    </div>
  );
}
