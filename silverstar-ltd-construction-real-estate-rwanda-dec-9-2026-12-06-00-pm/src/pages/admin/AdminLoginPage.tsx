import React, { useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  ShieldAlert,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { SilverstarLogo } from '../../components/SilverstarLogo';
import {
  AUTHORIZED_ADMIN_EMAIL,
  SPMS_PORTAL_URL,
} from '../../services/supabaseAuth';

interface AdminLoginPageProps {
  onNavigate: (path: string) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onNavigate }) => {
  const { publicSite, sessionUser, isUnauthorizedSession, loginWithPassword, logoutAdmin } =
    useSiteData();
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [showDirectLogin, setShowDirectLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const spmsPortalLoginUrl = SPMS_PORTAL_URL;

  const handleSignOut = async () => {
    await logoutAdmin();
  };

  const handleOpenDirectLogin = () => {
    setAuthError(null);
    setShowDirectLogin(true);
  };

  const handleDirectLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setAuthError('Please enter your administrator email and password.');
      return;
    }

    setSubmitting(true);
    setAuthError(null);
    try {
      const result = await loginWithPassword(email, password);
      if (result.ok) {
        onNavigate('/admin');
        return;
      }
      setAuthError(result.error || 'Unable to sign in with Supabase Auth.');
    } catch {
      setAuthError('An unexpected error occurred while signing in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F5F6F8] min-h-[75vh] py-8 sm:py-10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-5">
        {/* Top Portal Bar inside Website Shell */}
        <div className="bg-white rounded-lg border border-[#DCE0E7] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="shrink-0">
              <SilverstarLogo
                logoUrl={publicSite.company.logoUrl}
                companyName={publicSite.company.name}
                size="admin"
              />
            </div>
            <div className="hidden sm:block h-10 w-px bg-[#DCE0E7]" aria-hidden="true" />
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#5E6775]">
                <Lock className="w-3.5 h-3.5 text-[#5E6775]" />
                {showDirectLogin ? 'Website Administrator Access' : 'SPMS Administrator Portal'}
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#13161C] tracking-tight">
                {showDirectLogin ? 'Web Admin Sign-In' : 'Silverstar SPMS Sign-In'}
              </h1>
              <p className="text-xs sm:text-sm text-[#4A5260]">
                {showDirectLogin ? (
                  <>
                    Sign in directly with Supabase Auth as{' '}
                    <span className="font-mono text-xs">{AUTHORIZED_ADMIN_EMAIL}</span> or a{' '}
                    <span className="font-mono text-xs">web_admin</span> account to open the
                    Administrator Dashboard.
                  </>
                ) : (
                  <>
                    Sign in via SPMS as{' '}
                    <span className="font-mono text-xs">{AUTHORIZED_ADMIN_EMAIL}</span> or a{' '}
                    <span className="font-mono text-xs">web_admin</span> account to manage and
                    publish website updates.
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-[#C8CFD9] bg-[#F5F6F8] text-xs font-semibold text-[#13161C] hover:bg-white hover:border-[#8E97A6] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#5E6775]" />
              Back to Home
            </button>
            <a
              href={spmsPortalLoginUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded charcoal-metallic-btn text-xs font-semibold whitespace-nowrap"
            >
              <span>Open SPMS Directly</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#C8CFD9]" />
            </a>
          </div>
        </div>

        {/* Role Check Warning for Non-web_admin Sessions */}
        {isUnauthorizedSession && sessionUser && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 text-xs sm:text-sm text-amber-950">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold">Account Not Authorized for Website CMS</div>
                <p className="text-xs text-amber-900 leading-relaxed">
                  Currently signed in as{' '}
                  <span className="font-mono font-semibold">{sessionUser.email}</span>. Access to
                  the Administrator Dashboard requires{' '}
                  <span className="font-mono">{AUTHORIZED_ADMIN_EMAIL}</span> or the{' '}
                  <span className="font-mono">web_admin</span> role.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-amber-900 text-white text-xs font-semibold hover:bg-amber-950 transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out Account
            </button>
          </div>
        )}

        {showDirectLogin ? (
          /* Direct Web Admin Login Form (Supabase Auth -> #/admin) */
          <div className="rounded-lg border border-[#DCE0E7] bg-white overflow-hidden shadow-sm">
            <div className="px-4 sm:px-6 py-3 bg-[#13161C] text-white flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-medium text-[#C8CFD9]">
                Direct Web Admin Authentication (Supabase Auth)
              </span>
              <button
                type="button"
                onClick={() => {
                  setFrameLoaded(false);
                  setShowDirectLogin(false);
                  setAuthError(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E4E8EE] hover:text-white underline decoration-[#8E97A6] underline-offset-4 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Back to SPMS frame</span>
              </button>
            </div>

            <div className="p-6 sm:p-10 flex justify-center bg-[#F5F6F8]">
              <form
                onSubmit={handleDirectLoginSubmit}
                className="w-full max-w-md bg-white rounded-lg border border-[#DCE0E7] p-6 sm:p-8 shadow-xs space-y-5"
              >
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5E6775] uppercase tracking-wider">
                    <KeyRound className="w-3.5 h-3.5" />
                    Silverstar CMS
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#13161C]">
                    Sign in as Web Admin
                  </h2>
                  <p className="text-xs text-[#4A5260] leading-relaxed">
                    Authenticate with your authorized Silverstar administrator credentials to enter{' '}
                    <span className="font-mono">#/admin</span>.
                  </p>
                </div>

                {authError && (
                  <div className="rounded border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="web-admin-email"
                      className="block text-xs font-semibold text-[#13161C]"
                    >
                      Administrator Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#8E97A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="web-admin-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={AUTHORIZED_ADMIN_EMAIL}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded border border-[#C8CFD9] bg-white text-sm text-[#13161C] placeholder:text-[#8E97A6] focus:outline-none focus:border-[#13161C] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="web-admin-password"
                      className="block text-xs font-semibold text-[#13161C]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#8E97A6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="web-admin-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full pl-9 pr-10 py-2.5 rounded border border-[#C8CFD9] bg-white text-sm text-[#13161C] placeholder:text-[#8E97A6] focus:outline-none focus:border-[#13161C] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5E6775] hover:text-[#13161C] transition-colors cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded charcoal-metallic-btn text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Signing In…' : 'Sign In to Administrator Dashboard'}
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* Embedded SPMS Portal Frame + Direct Web Admin Login Trigger */
          <div className="rounded-lg border border-[#DCE0E7] bg-white overflow-hidden shadow-sm">
            <div className="px-4 sm:px-6 py-3 bg-[#13161C] text-white flex items-center justify-end gap-3 text-xs">
              <button
                type="button"
                onClick={handleOpenDirectLogin}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E4E8EE] hover:text-white underline decoration-[#8E97A6] underline-offset-4 shrink-0 cursor-pointer"
              >
                <span>Blocked in frame? Open SPMS in new tab</span>
                <KeyRound className="w-3 h-3" />
              </button>
            </div>

            <div className="relative w-full min-h-[640px] h-[72vh] bg-[#F5F6F8]">
              {!frameLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center pointer-events-none">
                  <div className="w-6 h-6 border-2 border-[#13161C] border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-[#4A5260]">Loading SPMS Portal…</p>
                </div>
              )}
              <iframe
                src={spmsPortalLoginUrl}
                title="Silverstar SPMS Portal"
                onLoad={() => setFrameLoaded(true)}
                className="relative z-10 w-full h-full border-0 bg-white"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
