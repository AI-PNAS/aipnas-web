'use client';

import type { FormEvent } from 'react';

export type RegistrationRole =
  | 'super_admin'
  | 'organization_admin'
  | 'facility_admin'
  | 'health_professional'
  | 'caregiver'
  | 'ngo_officer'
  | 'researcher'
  | 'platform_auditor'
  | 'community_health_worker';

export interface RegistrationFormValues {
  fullName: string;
  username: string;
  password: string;
  confirmPassword: string;
  email: string;
  country: string;
  preferredLanguage: string;
  phone: string;
  role: RegistrationRole;
  organizationName: string;
  organizationType: string;
  registrationNumber: string;
  headquartersAddress: string;
  contactEmail: string;
  organizationPublicId: string;
  facilityPublicId: string;
  facilityName: string;
  facilityType: string;
  professionalCategory: string;
  professionalRegistration: string;
  institution: string;
  researchPurpose: string;
  requestedDataAccess: string;
  communityName: string;
  region: string;
  zone: string;
  woreda: string;
  reason: string;
}

interface OrganizationOption {
  publicId: string;
  name: string;
  facilities: Array<{ publicId: string; name: string; facilityType: string | null }>;
}

interface CountryOption {
  name: string;
  iso2: string;
}

interface RoleRegistrationFormProps {
  role: RegistrationRole;
  values: RegistrationFormValues;
  organizations: OrganizationOption[];
  countries: CountryOption[];
  countriesLoading: boolean;
  countriesError: string | null;
  isLoading: boolean;
  optionsLoading: boolean;
  optionsError: string | null;
  inputClassName: string;
  onChange: (field: keyof RegistrationFormValues, value: string) => void;
  onSubmit: (event: FormEvent) => void;
  onBack: () => void;
}

const roleDetails: Record<RegistrationRole, { title: string; description: string }> = {
  super_admin: {
    title: 'Super Admin',
    description: 'Platform-wide privileges are provisioned only through a controlled administrative process.',
  },
  organization_admin: {
    title: 'Organization Admin',
    description: 'Submit organization information for verification. The account remains inactive until approval.',
  },
  facility_admin: {
    title: 'Facility Admin',
    description: 'Request a facility administrator account affiliated with an approved organization.',
  },
  health_professional: {
    title: 'Health Professional',
    description: 'Request access to an active facility workspace. Facility and professional details are reviewed.',
  },
  caregiver: {
    title: 'Caregiver',
    description: 'Submit a caregiver account request. Access is enabled after an authorized reviewer approves it.',
  },
  ngo_officer: {
    title: 'NGO Officer',
    description: 'Submit your NGO information for verification and approved program access.',
  },
  researcher: {
    title: 'Researcher',
    description: 'Request a research account and specify the purpose and type of data access required.',
  },
  platform_auditor: {
    title: 'Platform Auditor',
    description: 'Auditor accounts are provisioned through authorized platform administration only.',
  },
  community_health_worker: {
    title: 'Community Health Worker',
    description: 'Request community screening access linked to an approved facility.',
  },
};

const inputBase = 'mt-1.5 min-h-10 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100';

export default function RoleRegistrationForm({
  role,
  values,
  organizations,
  countries,
  countriesLoading,
  countriesError,
  isLoading,
  optionsLoading,
  optionsError,
  inputClassName,
  onChange,
  onSubmit,
  onBack,
}: RoleRegistrationFormProps) {
  const restricted = role === 'super_admin' || role === 'platform_auditor';
  const selectedOrganization = organizations.find((organization) => organization.publicId === values.organizationPublicId);
  const availableFacilities = role === 'facility_admin'
    ? selectedOrganization?.facilities || []
    : organizations.flatMap((organization) => organization.facilities.map((facility) => ({
        ...facility,
        name: `${organization.name} — ${facility.name}`,
      })));
  const details = roleDetails[role];

  const input = (
    field: keyof RegistrationFormValues,
    label: string,
    options: { required?: boolean; type?: string; minLength?: number; maxLength?: number; autoComplete?: string; pattern?: string; title?: string } = {},
  ) => (
    <label key={field} className="block text-xs font-bold text-slate-700">
      {label}{options.required && <span className="text-red-600"> *</span>}
      <input
        type={options.type || 'text'}
        required={options.required}
        minLength={options.minLength}
        maxLength={options.maxLength}
        autoComplete={options.autoComplete}
        pattern={options.pattern}
        title={options.title}
        value={values[field]}
        onChange={(event) => onChange(field, event.target.value)}
        className={`${inputBase} ${inputClassName}`}
      />
    </label>
  );

  const select = (
    field: keyof RegistrationFormValues,
    label: string,
    options: Array<{ value: string; label: string }>,
    required = false,
    disabled = false,
  ) => (
    <label key={field} className="block text-xs font-bold text-slate-700">
      {label}{required && <span className="text-red-600"> *</span>}
      <select
        required={required}
        disabled={disabled}
        value={values[field]}
        onChange={(event) => onChange(field, event.target.value)}
        className={`${inputBase} ${inputClassName}`}
      >
        <option value="">Select…</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );

  const textarea = (field: keyof RegistrationFormValues, label: string, required = false) => (
    <label key={field} className="block text-xs font-bold text-slate-700 sm:col-span-2">
      {label}{required && <span className="text-red-600"> *</span>}
      <textarea
        required={required}
        minLength={required ? 10 : undefined}
        maxLength={2000}
        value={values[field]}
        onChange={(event) => onChange(field, event.target.value)}
        className={`${inputBase} min-h-20 ${inputClassName}`}
      />
    </label>
  );

  return (
    <section aria-labelledby="role-registration-title">
      <button type="button" onClick={onBack} className="mb-4 text-xs font-bold text-teal-800 hover:underline">
        ← Back to Role Selection
      </button>
      <div className="mb-4">
        <h3 id="role-registration-title" className="text-base font-bold text-slate-950">{details.title} Registration</h3>
        <p className="mt-1 text-xs leading-5 text-slate-600">{details.description}</p>
      </div>

      {restricted ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="status">
          No public registration form is available for this privileged role. Accounts are created through authorized administrative provisioning. Contact the platform administrator if you believe you need this role.
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {input('fullName', 'Full name', { required: true, minLength: 2, maxLength: 120, autoComplete: 'name' })}
            {input('username', 'Username', {
              required: true,
              minLength: 3,
              maxLength: 30,
              autoComplete: 'username',
              pattern: '[A-Za-z0-9._-]+',
              title: 'Use only letters, numbers, periods, underscores, and hyphens.',
            })}
            {input('password', 'Password (12+ characters)', { required: true, minLength: 12, maxLength: 128, type: 'password', autoComplete: 'new-password' })}
            {role === 'caregiver' && input('confirmPassword', 'Confirm password', { required: true, minLength: 12, maxLength: 128, type: 'password', autoComplete: 'new-password' })}
            {input('email', 'Email (optional)', { type: 'email', maxLength: 254, autoComplete: 'email' })}
            {input('phone', 'Phone (optional)', { type: 'tel', maxLength: 40, autoComplete: 'tel' })}
          </div>

          {(role === 'organization_admin' || role === 'ngo_officer') && (
            <div className="grid gap-3 sm:grid-cols-2">
              {input('organizationName', role === 'ngo_officer' ? 'NGO name' : 'Official organization name', { required: true, maxLength: 160 })}
              {input('organizationType', 'Organization type', { required: true, maxLength: 80 })}
              {input('country', 'Country', { required: true, maxLength: 100 })}
              {input('registrationNumber', 'Registration number (optional)', { maxLength: 100 })}
              {input('headquartersAddress', 'Headquarters address', { required: true, maxLength: 300 })}
              {input('contactEmail', 'Official organization contact email', { required: true, type: 'email', maxLength: 254 })}
              {textarea('reason', 'Reason for requesting AI-PNAS access', true)}
            </div>
          )}

          {role === 'facility_admin' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {select('organizationPublicId', 'Approved organization', organizations.map((organization) => ({ value: organization.publicId, label: organization.name })), true)}
              {input('facilityName', 'Facility name', { required: true, maxLength: 160 })}
              {input('facilityType', 'Facility type', { required: true, maxLength: 80 })}
              {input('region', 'Region', { maxLength: 120 })}
              {input('zone', 'Zone', { maxLength: 120 })}
              {input('woreda', 'Woreda', { maxLength: 120 })}
            </div>
          )}

          {role === 'health_professional' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {select('facilityPublicId', 'Assigned facility', availableFacilities.map((facility) => ({ value: facility.publicId, label: facility.name })), true)}
              {input('professionalCategory', 'Professional category', { required: true, maxLength: 100 })}
              {input('professionalRegistration', 'Professional registration number (if applicable)', { maxLength: 120 })}
            </div>
          )}

          {role === 'community_health_worker' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {select('facilityPublicId', 'Community / facility affiliation', availableFacilities.map((facility) => ({ value: facility.publicId, label: facility.name })), true)}
              {input('communityName', 'Community or screening site', { required: true, maxLength: 160 })}
              {input('country', 'Country', { required: true, maxLength: 100 })}
              {input('region', 'Region', { required: true, maxLength: 120 })}
              {input('zone', 'Zone (optional)', { maxLength: 120 })}
              {input('woreda', 'Woreda (optional)', { maxLength: 120 })}
            </div>
          )}

          {role === 'researcher' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {input('institution', 'Institution', { required: true, maxLength: 160 })}
              {textarea('researchPurpose', 'Research purpose', true)}
              {textarea('requestedDataAccess', 'Requested data and intended use', true)}
            </div>
          )}

          {role === 'caregiver' && (
            <div className="grid gap-3 sm:grid-cols-2">
              {select(
                'country',
                'Country',
                countries.map((country) => ({ value: country.name, label: country.name })),
                true,
                countriesLoading || countries.length === 0,
              )}
              {select('preferredLanguage', 'Preferred language', [
                { value: 'en', label: 'English' },
                { value: 'am', label: 'Amharic (አማርኛ)' },
              ], true)}
              {countriesLoading && <p className="text-xs text-slate-600 sm:col-span-2" role="status">Loading country list…</p>}
              {countriesError && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 sm:col-span-2" role="alert">{countriesError}</p>}
            </div>
          )}

          {['facility_admin', 'health_professional', 'community_health_worker'].includes(role) && optionsLoading && (
            <p className="text-xs text-slate-600" role="status">Loading approved organizations and facilities…</p>
          )}
          {['facility_admin', 'health_professional', 'community_health_worker'].includes(role) && optionsError && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800" role="alert">{optionsError}</p>
          )}
          {['health_professional', 'community_health_worker'].includes(role) && !optionsLoading && availableFacilities.length === 0 && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              There are no active approved facilities available. Contact your organization administrator before applying.
            </p>
          )}

          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950">
            Applications are reviewed before access is granted. Do not send sensitive medical or identity documents in this form.
          </p>
          <button
            type="submit"
            disabled={
              isLoading
              || (['health_professional', 'community_health_worker'].includes(role) && availableFacilities.length === 0)
              || (role === 'caregiver' && (countriesLoading || countries.length === 0))
            }
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}
            {isLoading ? 'Submitting…' : role === 'caregiver' ? 'Create Caregiver Account' : 'Submit for Approval'}
          </button>
        </form>
      )}
    </section>
  );
}
