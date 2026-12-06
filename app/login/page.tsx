'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api-client';
import RoleRegistrationForm, { type RegistrationFormValues, type RegistrationRole } from '@/app/components/RoleRegistrationForm';

type Portal = 'caregiver' | 'staff';
type LoginRole =
  | 'health_professional'
  | 'community_health_worker'
  | 'facility_admin'
  | 'organization_admin'
  | 'super_admin'
  | 'ngo_officer'
  | 'researcher'
  | 'platform_auditor';
type AuthView = 'login' | 'register' | 'change-password';
interface OrganizationOption {
  publicId: string;
  name: string;
  facilities: Array<{ publicId: string; name: string; facilityType: string | null }>;
}
interface CountryOption {
  name: string;
  iso2: string;
  iso3: string;
}

const staffRoles: Array<{ value: LoginRole; label: string }> = [
  { value: 'health_professional', label: 'Health Professional' },
  { value: 'community_health_worker', label: 'Community Health Worker' },
  { value: 'facility_admin', label: 'Facility Administrator' },
  { value: 'organization_admin', label: 'Organization Administrator' },
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'ngo_officer', label: 'NGO Officer' },
  { value: 'researcher', label: 'Researcher' },
  { value: 'platform_auditor', label: 'Platform Auditor' },
];

const roleExperiences = [
  { role: 'super_admin', initials: 'SA', title: 'Super Admin', description: 'Global control', access: 'Restricted provisioning' },
  { role: 'organization_admin', initials: 'OA', title: 'Organization Admin', description: 'Organization management', access: 'Approval required' },
  { role: 'facility_admin', initials: 'FA', title: 'Facility Admin', description: 'Facility operations', access: 'Organization approval' },
  { role: 'health_professional', initials: 'HP', title: 'Health Professional', description: 'Clinical workspace', access: 'Facility approval' },
  { role: 'caregiver', initials: 'CG', title: 'Caregiver', description: 'My children', access: 'Review required' },
  { role: 'ngo_officer', initials: 'NO', title: 'NGO Officer', description: 'Community programs', access: 'Organization approval' },
  { role: 'researcher', initials: 'RS', title: 'Researcher', description: 'Research analytics', access: 'Access approval' },
  { role: 'platform_auditor', initials: 'PA', title: 'Platform Auditor', description: 'Security oversight', access: 'Restricted provisioning' },
  { role: 'community_health_worker', initials: 'CHW', title: 'Community Health Worker', description: 'Community screening', access: 'Facility approval' },
] as const;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [portal, setPortal] = useState<Portal>(
    searchParams.get('portal') === 'staff' && searchParams.get('mode') !== 'register' ? 'staff' : 'caregiver',
  );
  const [view, setView] = useState<AuthView>(
    searchParams.get('mode') === 'register' ? 'register' : 'login',
  );
  const [staffRole, setStaffRole] = useState<LoginRole>('health_professional');
  const [selectedExperience, setSelectedExperience] = useState<RegistrationRole>('caregiver');
  const [registrationStep, setRegistrationStep] = useState<'roles' | 'form' | 'submitted'>('roles');
  const [approvedOrganizations, setApprovedOrganizations] = useState<OrganizationOption[]>([]);
  const [organizationOptionsLoaded, setOrganizationOptionsLoaded] = useState(false);
  const [organizationOptionsError, setOrganizationOptionsError] = useState<string | null>(null);
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [countryOptionsLoaded, setCountryOptionsLoaded] = useState(false);
  const [countryOptionsError, setCountryOptionsError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState<'en' | 'am'>('en');
  const [portalsOpen, setPortalsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [temporaryCredentials, setTemporaryCredentials] = useState<{ username: string; password: string } | null>(null);
  const [pendingUsername, setPendingUsername] = useState<string | null>(null);
  const [pendingCurrentPassword, setPendingCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState<RegistrationFormValues>({
    fullName: '',
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    country: '',
    preferredLanguage: '',
    phone: '',
    role: 'caregiver' as RegistrationRole,
    organizationName: '',
    organizationType: '',
    registrationNumber: '',
    headquartersAddress: '',
    contactEmail: '',
    organizationPublicId: '',
    facilityPublicId: '',
    facilityName: '',
    facilityType: '',
    professionalCategory: '',
    professionalRegistration: '',
    institution: '',
    researchPurpose: '',
    requestedDataAccess: '',
    communityName: '',
    region: '',
    zone: '',
    woreda: '',
    reason: '',
  });

  useEffect(() => {
    if (view !== 'register' || registrationStep !== 'form' || !['facility_admin', 'health_professional', 'community_health_worker'].includes(selectedExperience)) return;
    let active = true;
    void apiRequest<{ success: boolean; organizations?: OrganizationOption[] }>('/api/organizations/options')
      .then((result) => {
        if (!active) return;
        if (!result.ok || !result.data?.success) throw new Error(result.message || 'Approved facilities are unavailable.');
        setApprovedOrganizations(result.data.organizations || []);
      })
      .catch((error: unknown) => {
        if (active) setOrganizationOptionsError(error instanceof Error ? error.message : 'Approved facilities are unavailable.');
      })
      .finally(() => {
        if (active) setOrganizationOptionsLoaded(true);
      });
    return () => { active = false; };
  }, [registrationStep, selectedExperience, view]);

  useEffect(() => {
    if (view !== 'register' || registrationStep !== 'form' || selectedExperience !== 'caregiver') return;
    let active = true;
    void apiRequest<{ success: boolean; countries?: CountryOption[] }>('/api/geography/countries')
      .then((result) => {
        if (!active) return;
        if (!result.ok || !result.data?.success || !result.data.countries?.length) {
          throw new Error(result.message || 'The country list is unavailable. Please try again later.');
        }
        setCountries(result.data.countries);
      })
      .catch((countryError: unknown) => {
        if (active) {
          setCountryOptionsError(countryError instanceof Error ? countryError.message : 'The country list is unavailable. Please try again later.');
        }
      })
      .finally(() => {
        if (active) setCountryOptionsLoaded(true);
      });
    return () => { active = false; };
  }, [registrationStep, selectedExperience, view]);

  const isAmharic = language === 'am';
  const organizationOptionsLoading = registrationStep === 'form'
    && ['facility_admin', 'health_professional', 'community_health_worker'].includes(selectedExperience)
    && !organizationOptionsLoaded;
  const countryOptionsLoading = registrationStep === 'form'
    && selectedExperience === 'caregiver'
    && !countryOptionsLoaded;
  const text = isAmharic
    ? {
        home: 'መነሻ',
        about: 'ስለ እኛ',
        contact: 'ያግኙን',
        portals: 'የመግቢያ በሮች',
        caregiver: 'የቤተሰብ መግቢያ',
        staff: 'የጤና ባለሙያዎችና ሰራተኞች',
        signIn: 'ይግቡ',
        createAccount: 'መለያ ይፍጠሩ',
        username: 'የተጠቃሚ ስም',
        password: 'የይለፍ ቃል',
        caregiverDescription: 'የልጆችዎን የአመጋገብ መገለጫ፣ የምርመራ ታሪክ፣ የእድገት ሂደትና ክትትል ይመልከቱ።',
        staffDescription: 'የተፈቀደልዎትን የጤና፣ የተቋም፣ የድርጅትና የፕሮግራም የስራ ቦታ ይጠቀሙ።',
        rememberMe: 'አስታውሰኝ',
        forgotPassword: 'የይለፍ ቃል ረሱ?',
        signInCaregiver: 'ወደ ቤተሰብ ፖርታል ይግቡ',
        signInStaff: 'ወደ ሰራተኞች ፖርታል ይግቡ',
        newCaregiver: 'አዲስ ተጠቃሚ? መለያ ይፍጠሩ',
        createCaregiver: 'የቤተሰብ መለያ ይፍጠሩ',
      }
    : {
        home: 'Home',
        about: 'About Us',
        contact: 'Contact Us',
        portals: 'Access Portals',
        caregiver: 'Caregiver Access',
        staff: 'Healthcare & Staff',
        signIn: 'Sign In',
        createAccount: 'Create Account',
        username: 'Username',
        password: 'Password',
        caregiverDescription: 'Access your children’s nutrition profiles, screening history, growth progress, and follow-up information.',
        staffDescription: 'Access your authorized clinical, facility, organization, and program workspace.',
        rememberMe: 'Remember me',
        forgotPassword: 'Forgot password?',
        signInCaregiver: 'Sign In to Caregiver Portal',
        signInStaff: 'Sign In to Staff Portal',
        newCaregiver: 'New Caregiver? Create Account',
        createCaregiver: 'Create Caregiver Account',
      };

  const switchPortal = (nextPortal: Portal) => {
    setPortal(nextPortal);
    setView('login');
    setError(null);
    setSuccess(null);
    setOrganizationOptionsLoaded(false);
    setOrganizationOptionsError(null);
    setTemporaryCredentials(null);
    setPendingUsername(null);
    const params = new URLSearchParams(searchParams.toString());
    params.set('portal', nextPortal);
    params.delete('mode');
    router.replace(`/login?${params.toString()}`);
  };

  const startRegistration = () => {
    setPortal('caregiver');
    setView('register');
    setSelectedExperience('caregiver');
    setRegistrationStep('roles');
    setError(null);
    setSuccess(null);
    const params = new URLSearchParams(searchParams.toString());
    params.set('portal', 'caregiver');
    params.set('mode', 'register');
    router.replace(`/login?${params.toString()}`);
  };

  const selectRegistrationRole = (role: RegistrationRole) => {
    setSelectedExperience(role);
    setRegistrationStep('form');
    setError(null);
    setSuccess(null);
    setOrganizationOptionsLoaded(false);
    setOrganizationOptionsError(null);
    setCountryOptionsLoaded(false);
    setCountryOptionsError(null);
    setRegisterForm((current) => ({ ...current, role }));
    if (role === 'caregiver') {
      setPortal('caregiver');
    } else {
      setPortal('staff');
      const loginRole = staffRoles.find((staffRoleOption) => staffRoleOption.value === role);
      if (loginRole) setStaffRole(loginRole.value);
    }
  };

  const updateRegistrationField = (field: keyof RegistrationFormValues, value: string) => {
    setRegisterForm((current) => ({ ...current, [field]: value }));
  };

  const returnToRoleSelection = () => {
    setRegistrationStep('roles');
    setError(null);
    setSuccess(null);
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      const expectedRole = portal === 'caregiver' ? 'caregiver' : staffRole;
      const result = await apiRequest<{
        success: boolean;
        message?: string;
        mustChangePassword?: boolean;
        username?: string;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          ...loginForm,
          expectedRole,
          rememberMe,
        }),
      });

      if (!result.ok) throw new Error(result.message || 'Unable to sign in.');
      if (result.data?.mustChangePassword) {
        setPendingUsername(result.data.username || loginForm.username);
        setPendingCurrentPassword(loginForm.password);
        setView('change-password');
        setSuccess('For your security, choose a new password before continuing.');
        return;
      }

      setTemporaryCredentials(null);
      setSuccess('Signed in successfully. Opening your authorized workspace...');
      window.setTimeout(() => router.push('/dashboard'), 400);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Unable to sign in. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (selectedExperience !== 'caregiver') {
      setError('Select the caregiver pathway to create a self-service account.');
      return;
    }
    if (registerForm.password !== registerForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await apiRequest<{
        success: boolean;
        message?: string;
        registration?: { id: string; status: string };
        errors?: Array<{ field?: string | number; message?: string }>;
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName: registerForm.fullName,
          username: registerForm.username,
          password: registerForm.password,
          email: registerForm.email,
          phone: registerForm.phone,
          country: registerForm.country,
          preferredLanguage: registerForm.preferredLanguage,
        }),
      });

      if (!result.ok) {
        const validationMessages = result.data?.errors
          ?.map((entry) => entry.message ? `${entry.field ? `${String(entry.field)}: ` : ''}${entry.message}` : undefined)
          .filter((message): message is string => Boolean(message))
          .join(' ');
        throw new Error(validationMessages || result.message || 'Unable to create account.');
      }

      if (result.data?.registration?.status !== 'pending') {
        throw new Error('The registration status could not be confirmed. Please contact support before submitting again.');
      }

      setTemporaryCredentials(null);
      setRegisterForm((current) => ({ ...current, password: '' }));
      setPortal('caregiver');
      setRegistrationStep('submitted');
      setSuccess(result.message || 'Registration submitted — Pending Review.');
    } catch (registerError) {
      setError(registerError instanceof Error ? registerError.message : 'Unable to create account.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleApplication = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (selectedExperience === 'super_admin' || selectedExperience === 'platform_auditor' || selectedExperience === 'caregiver') {
      setError('This role does not use public role-application registration.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await apiRequest<{
        success: boolean;
        message?: string;
        registration?: { id: string; status: string };
        errors?: Array<{ message?: string }>;
      }>('/api/organizations/registrations', {
        method: 'POST',
        body: JSON.stringify({
          ...registerForm,
          role: selectedExperience,
        }),
      });

      if (!result.ok) {
        const validationMessages = result.data?.errors
          ?.map((entry) => entry.message)
          .filter((message): message is string => Boolean(message))
          .join(' ');
        throw new Error(validationMessages || result.message || 'Unable to submit the role application.');
      }

      setRegistrationStep('submitted');
      setRegisterForm((current) => ({ ...current, password: '' }));
      setSuccess(result.message || 'Registration submitted and awaiting approval.');
    } catch (applicationError) {
      setError(applicationError instanceof Error ? applicationError.message : 'Unable to submit the role application.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await apiRequest<{ success: boolean; message?: string }>('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          username: pendingUsername,
          currentPassword: pendingCurrentPassword,
          newPassword,
          rememberMe,
        }),
      });
      if (!result.ok) throw new Error(result.message || 'Unable to update password.');
      setTemporaryCredentials(null);
      setSuccess('Password updated. Opening your authorized workspace...');
      window.setTimeout(() => router.push('/dashboard'), 400);
    } catch (passwordError) {
      setError(passwordError instanceof Error ? passwordError.message : 'Unable to update password.');
    } finally {
      setIsLoading(false);
    }
  };

  const pageTheme = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f3f8fb] text-slate-900';
  const panelTheme = darkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white';
  const inputTheme = darkMode
    ? 'border-slate-700 bg-slate-950 text-white placeholder:text-slate-500'
    : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400';

  return (
    <main className={`min-h-screen transition-colors ${pageTheme}`}>
      <header className={`sticky top-0 z-30 border-b shadow-sm ${darkMode ? 'border-slate-800 bg-slate-900/95' : 'border-slate-200 bg-white/95'} backdrop-blur`}>
        <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="AI-PNAS home">
            <Image src="/logo/ai-pnas-logo.png" alt="" width={1254} height={1254} priority className="h-9 w-9 rounded-lg object-contain" />
            <span className={`text-base font-black tracking-tight ${darkMode ? 'text-white' : 'text-slate-950'}`}>AI-PNAS</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-semibold md:flex" aria-label="Main navigation">
            <Link href="/" className="hover:text-teal-700">{text.home}</Link>
            <Link href="/about" className="hover:text-teal-700">{text.about}</Link>
            <Link href="/contact" className="hover:text-teal-700">{text.contact}</Link>
            <div className="relative">
              <button
                type="button"
                onClick={() => setPortalsOpen((open) => !open)}
                aria-expanded={portalsOpen}
                className="rounded-lg px-2 py-2 hover:bg-slate-100 hover:text-teal-800"
              >
                {text.portals} <span aria-hidden="true">⌄</span>
              </button>
              {portalsOpen && (
                <div className={`absolute right-0 top-11 w-56 rounded-xl border p-2 shadow-xl ${panelTheme}`}>
                  <button type="button" onClick={() => { switchPortal('caregiver'); setPortalsOpen(false); }} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-teal-50 hover:text-teal-900">{text.caregiver}</button>
                  <button type="button" onClick={() => { switchPortal('staff'); setPortalsOpen(false); }} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-teal-50 hover:text-teal-900">{text.staff}</button>
                </div>
              )}
            </div>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => setDarkMode((value) => !value)} className={`rounded-lg border px-2.5 py-2 text-xs font-semibold ${darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>
              {darkMode ? '☀ Light' : '◐ Dark'}
            </button>
            <label className="sr-only" htmlFor="login-language">Language</label>
            <select id="login-language" value={language} onChange={(event) => setLanguage(event.target.value as 'en' | 'am')} className={`max-w-24 rounded-lg border px-2 py-2 text-xs font-semibold ${inputTheme}`}>
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
            </select>
          </div>
          <nav className={`flex w-full items-center justify-center gap-5 border-t py-2 text-xs font-semibold md:hidden ${darkMode ? 'border-slate-800' : 'border-slate-100'}`} aria-label="Mobile navigation">
            <Link href="/" className="hover:text-teal-700">{text.home}</Link>
            <Link href="/about" className="hover:text-teal-700">{text.about}</Link>
            <Link href="/contact" className="hover:text-teal-700">{text.contact}</Link>
            <button type="button" onClick={() => setPortalsOpen((open) => !open)} aria-expanded={portalsOpen} className="hover:text-teal-700">{text.portals}</button>
          </nav>
          {portalsOpen && (
            <div className={`absolute right-4 top-[4.25rem] z-40 w-56 rounded-xl border p-2 shadow-xl md:hidden ${panelTheme}`}>
              <button type="button" onClick={() => { switchPortal('caregiver'); setPortalsOpen(false); }} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-teal-50 hover:text-teal-900">{text.caregiver}</button>
              <button type="button" onClick={() => { switchPortal('staff'); setPortalsOpen(false); }} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-teal-50 hover:text-teal-900">{text.staff}</button>
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl flex-col items-center justify-center px-4 py-8 sm:px-6">
        <section className="mb-5 text-center" aria-label="AI-PNAS">
          <Image src="/logo/ai-pnas-logo.png" alt="AI-PNAS logo" width={1254} height={1254} priority className="mx-auto h-16 w-16 rounded-2xl object-contain shadow-sm" />
          <h1 className={`mt-2 text-2xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-slate-950'}`}>AI-PNAS</h1>
          <p className={`mt-1 text-[10px] font-bold tracking-[0.16em] sm:text-xs ${darkMode ? 'text-teal-300' : 'text-teal-800'}`}>
            CHILD NUTRITION SCREENING &amp; MONITORING PLATFORM
          </p>
        </section>

        <section className={`w-full max-w-xl overflow-hidden rounded-2xl border shadow-xl shadow-slate-900/5 ${panelTheme}`}>
          <div className={`grid grid-cols-2 border-b p-1.5 ${darkMode ? 'border-slate-800 bg-slate-950' : 'border-slate-100 bg-slate-50'}`} role="tablist" aria-label="Sign-in portal">
            <button
              type="button"
              id="caregiver-tab"
              role="tab"
              aria-controls="login-panel"
              aria-selected={portal === 'caregiver'}
              onClick={() => switchPortal('caregiver')}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold transition ${portal === 'caregiver' ? 'bg-white text-teal-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><circle cx="9" cy="8" r="3" /><path d="M3.5 19v-1.2A4.8 4.8 0 0 1 8.3 13h1.4a4.8 4.8 0 0 1 4.8 4.8V19M16 5.5a3 3 0 0 1 0 5.8M17 13.2a4.4 4.4 0 0 1 3.5 4.3V19" /></svg>{text.caregiver}
            </button>
            <button
              type="button"
              id="staff-tab"
              role="tab"
              aria-controls="login-panel"
              aria-selected={portal === 'staff'}
              onClick={() => switchPortal('staff')}
              className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold transition ${portal === 'staff' ? 'bg-white text-teal-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4"><path d="M8 3v5a4 4 0 0 0 8 0V3M8 5H5m11 0h3M12 12v2.5a4.5 4.5 0 0 0 9 0v-1" /><circle cx="21" cy="11" r="1.5" /><path d="M12 3v2" /></svg>{text.staff}
            </button>
          </div>

          <div id="login-panel" role="tabpanel" aria-labelledby={portal === 'caregiver' ? 'caregiver-tab' : 'staff-tab'} className="p-5 sm:p-7">
            <div className="mb-5">
              <h2 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>
                {view === 'change-password'
                  ? 'Set a new password'
                  : view === 'register'
                    ? registrationStep === 'roles'
                      ? 'Choose your registration pathway'
                      : roleExperiences.find((role) => role.role === selectedExperience)?.title + ' Registration'
                    : portal === 'caregiver'
                      ? text.caregiver
                      : 'Healthcare & Staff'}
              </h2>
              <p className={`mt-1 text-sm leading-5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                {view === 'change-password'
                  ? 'Choose a new password to activate your account securely.'
                  : view === 'register'
                    ? registrationStep === 'roles'
                      ? 'Choose the role that best matches your account request.'
                      : registrationStep === 'submitted'
                        ? 'Your registration request has been received.'
                        : roleExperiences.find((role) => role.role === selectedExperience)?.description
                    : portal === 'caregiver'
                      ? text.caregiverDescription
                      : text.staffDescription}
              </p>
            </div>

            {error && <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">{error}</p>}
            {success && <p className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800" role="status">{success}</p>}

            {temporaryCredentials && (
              <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950" role="status">
                <p className="font-bold">Save your temporary sign-in details</p>
                <p className="mt-1">Username: <code className="select-all">{temporaryCredentials.username}</code></p>
                <p className="mt-1">Temporary password: <code className="select-all">{temporaryCredentials.password}</code></p>
              </div>
            )}

            {view === 'register' && registrationStep === 'roles' && (
              <section className="mb-5" aria-labelledby="role-experiences-title">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 id="role-experiences-title" className="text-sm font-bold">One platform. Nine account pathways.</h3>
                    <p className={`mt-0.5 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>Select an account pathway. Access is assigned securely.</p>
                  </div>
                </div>
                <div className="-mx-1 mt-3 flex snap-x gap-2 overflow-x-auto px-1 pb-2" role="group" aria-label="Role-based experiences">
                  {roleExperiences.map((role) => {
                    return (
                      <button
                        key={role.role}
                        type="button"
                        onClick={() => selectRegistrationRole(role.role)}
                        aria-label={`Register as ${role.title}`}
                        className={`w-36 shrink-0 snap-start rounded-xl border p-2.5 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-500 ${
                          darkMode ? 'border-slate-700 hover:border-teal-500' : 'border-slate-200 hover:border-teal-500'
                        }`}
                      >
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-[10px] font-black text-teal-800">{role.initials}</span>
                        <span className="mt-2 block text-xs font-bold">{role.title}</span>
                        <span className={`mt-0.5 block text-[11px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{role.description}</span>
                        <span className={`mt-1.5 block text-[9px] font-bold uppercase tracking-wide ${role.role === 'caregiver' ? 'text-emerald-700' : 'text-amber-700'}`}>{role.access}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {view === 'change-password' ? (
              <form onSubmit={handlePasswordChange} className="space-y-3.5">
                <label className="block text-xs font-bold">
                  New password
                  <input type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className={`mt-1.5 min-h-11 w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 ${inputTheme}`} />
                </label>
                <label className="block text-xs font-bold">
                  Confirm new password
                  <input type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={confirmNewPassword} onChange={(event) => setConfirmNewPassword(event.target.value)} className={`mt-1.5 min-h-11 w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 ${inputTheme}`} />
                </label>
                <button type="submit" disabled={isLoading} className="flex min-h-11 w-full items-center justify-center rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-900 disabled:opacity-60">
                  {isLoading ? 'Updating password…' : 'Set new password'}
                </button>
              </form>
            ) : view === 'register' ? (
              registrationStep === 'submitted' ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
                    <p className="font-bold">Registration submitted — Pending Review</p>
                    <p>Your account will be created and activated after an authorized reviewer approves this request.</p>
                  </div>
                  <button type="button" onClick={returnToRoleSelection} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:border-teal-300 hover:bg-teal-50">
                    Back to Role Selection
                  </button>
                </div>
              ) : registrationStep === 'form' ? (
                <RoleRegistrationForm
                  role={selectedExperience}
                  values={registerForm}
                  organizations={approvedOrganizations}
                  countries={countries}
                  countriesLoading={countryOptionsLoading}
                  countriesError={countryOptionsError}
                  isLoading={isLoading}
                  optionsLoading={organizationOptionsLoading}
                  optionsError={organizationOptionsError}
                  inputClassName={inputTheme}
                  onChange={updateRegistrationField}
                  onSubmit={selectedExperience === 'caregiver' ? handleRegister : handleRoleApplication}
                  onBack={returnToRoleSelection}
                />
              ) : null
            ) : (
              <form onSubmit={handleLogin} className="space-y-3.5">
                {portal === 'staff' && (
                  <label className="block text-xs font-bold">
                    Staff role
                    <select value={staffRole} onChange={(event) => setStaffRole(event.target.value as LoginRole)} className={`mt-1.5 min-h-11 w-full rounded-lg border px-3 py-2.5 text-sm ${inputTheme}`}>
                      {staffRoles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
                    </select>
                  </label>
                )}
                <label className="block text-xs font-bold">
                  {text.username}
                  <input type="text" required maxLength={254} autoComplete="username" value={loginForm.username} onChange={(event) => setLoginForm((current) => ({ ...current, username: event.target.value }))} placeholder="Enter your AI-PNAS username" className={`mt-1.5 min-h-11 w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100 ${inputTheme}`} />
                </label>
                <label className="block text-xs font-bold">
                  {text.password}
                  <span className={`mt-1.5 flex min-h-11 items-center rounded-lg border px-3 focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-100 ${inputTheme}`}>
                    <input type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={loginForm.password} onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))} placeholder="Enter your password" className="w-full bg-transparent text-sm outline-none" />
                    <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="ml-2 shrink-0 text-xs font-bold text-teal-800 hover:underline" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </span>
                </label>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} className="h-4 w-4 accent-teal-700" />
                    {text.rememberMe}
                  </label>
                  <Link href="/contact" className="font-semibold text-teal-800 hover:underline">{text.forgotPassword}</Link>
                </div>
                <button type="submit" disabled={isLoading} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60">
                  {isLoading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}
                  {isLoading ? (isAmharic ? 'በመግባት ላይ…' : 'Signing in…') : portal === 'caregiver' ? text.signInCaregiver : text.signInStaff}
                </button>
                {portal === 'caregiver' ? (
                  <button type="button" onClick={startRegistration} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:border-teal-300 hover:bg-teal-50">
                    {text.newCaregiver}
                  </button>
                ) : (
                  <Link href="/organizations/register" className="block w-full py-1 text-center text-sm font-semibold text-teal-800 hover:underline">
                    Request an Organization Account
                  </Link>
                )}
              </form>
            )}
          </div>
        </section>

        <p className={`mt-4 max-w-xl text-center text-xs leading-5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          AI-PNAS supports screening and professional review. Clinical decisions require qualified health professionals.
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#f3f8fb]" />}>
      <LoginForm />
    </Suspense>
  );
}
