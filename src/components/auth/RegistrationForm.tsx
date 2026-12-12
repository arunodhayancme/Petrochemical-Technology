import React, { useState } from 'react';
import {
  User,
  Mail,
  Briefcase,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  FirebaseUserService,
  OCCUPATION_OPTIONS,
  USER_VALIDATION,
  type LabUser,
} from '../../firebase/FirebaseUserService';

interface RegistrationFormProps {
  onSuccess: (user: LabUser) => void;
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'register' | 'returning'>('register');

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [occupationChoice, setOccupationChoice] = useState<string>('Student');
  const [customOccupation, setCustomOccupation] = useState('');

  // Returning user lookup field
  const [returningEmail, setReturningEmail] = useState('');

  // Submission states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [duplicateUser, setDuplicateUser] = useState<LabUser | null>(null);

  const effectiveOccupation =
    occupationChoice === 'Other' ? customOccupation.trim() : occupationChoice;

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    setDuplicateUser(null);

    const validationError = FirebaseUserService.validateUserInput({
      fullName,
      email,
      occupation: effectiveOccupation,
    });

    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await FirebaseUserService.registerUser({
        fullName,
        email,
        occupation: effectiveOccupation,
      });

      if (result.status === 'duplicate') {
        setDuplicateUser(result.existingUser);
        setIsSubmitting(false);
        return;
      }

      setSuccessMsg(`Registration saved. Entering Virtual Laboratory as ${result.user.fullName}...`);
      setTimeout(() => {
        onSuccess(result.user);
      }, 500);
    } catch (err) {
      const friendly =
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : FirebaseUserService.formatFriendlyFirebaseError(err);
      setErrorMsg(friendly);
      setIsSubmitting(false);
    }
  };

  const handleReturningSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    const normalized = FirebaseUserService.normalizeEmail(returningEmail);
    if (!USER_VALIDATION.EMAIL_REGEX.test(normalized)) {
      setErrorMsg('Please enter a valid Email ID.');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await FirebaseUserService.findUserByEmail(normalized);
      if (!user) {
        setErrorMsg(
          'No registered profile found for this Email ID. Please register as a new user.'
        );
        setIsSubmitting(false);
        return;
      }

      setSuccessMsg(`Welcome back, ${user.fullName}. Opening Virtual Laboratory...`);
      setTimeout(() => {
        onSuccess(user);
      }, 450);
    } catch (err) {
      setErrorMsg(FirebaseUserService.formatFriendlyFirebaseError(err));
      setIsSubmitting(false);
    }
  };

  const handleContinueAsExisting = () => {
    if (!duplicateUser) return;
    setSuccessMsg(`Continuing as ${duplicateUser.fullName}...`);
    setTimeout(() => {
      onSuccess(duplicateUser);
    }, 300);
  };

  const switchMode = (nextMode: 'register' | 'returning') => {
    setMode(nextMode);
    setErrorMsg(null);
    setSuccessMsg(null);
    setDuplicateUser(null);
  };

  return (
    <div className="space-y-5">
      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
        <button
          type="button"
          onClick={() => switchMode('register')}
          className={`py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            mode === 'register'
              ? 'bg-white text-navy-900 shadow-sm'
              : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          New Registration
        </button>
        <button
          type="button"
          onClick={() => switchMode('returning')}
          className={`py-2 px-3 text-xs font-medium rounded-md transition-colors cursor-pointer ${
            mode === 'returning'
              ? 'bg-white text-navy-900 shadow-sm'
              : 'text-slate-600 hover:text-navy-900'
          }`}
        >
          Returning User
        </button>
      </div>

      {/* Feedback Alerts */}
      {errorMsg && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2.5 text-xs text-red-900"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-start gap-2.5 text-xs text-emerald-900"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {duplicateUser && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 space-y-2.5">
          <div className="text-xs text-amber-950 leading-relaxed">
            <span className="font-semibold">Email already registered: </span>
            An existing profile for <span className="font-semibold">{duplicateUser.fullName}</span> (
            {duplicateUser.occupation}) uses <span className="font-mono">{duplicateUser.email}</span>. To protect existing profiles, it was not overwritten.
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleContinueAsExisting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
            >
              Continue as {duplicateUser.fullName}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDuplicateUser(null)}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-amber-300 bg-white text-amber-950 hover:bg-amber-100 cursor-pointer"
            >
              Use Different Email
            </button>
          </div>
        </div>
      )}

      {mode === 'register' ? (
        <form onSubmit={handleRegisterSubmit} className="space-y-4" noValidate>
          {/* Full Name */}
          <div className="space-y-1.5">
            <label htmlFor="reg-fullname" className="block text-xs font-semibold text-navy-900">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-fullname"
                type="text"
                required
                maxLength={USER_VALIDATION.FULL_NAME_MAX}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                disabled={isSubmitting}
                className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 disabled:bg-slate-50"
              />
            </div>
          </div>

          {/* Email ID */}
          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="block text-xs font-semibold text-navy-900">
              Email ID
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-email"
                type="email"
                required
                maxLength={USER_VALIDATION.EMAIL_MAX}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@institution.edu"
                disabled={isSubmitting}
                className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 disabled:bg-slate-50"
              />
            </div>
          </div>

          {/* Occupation Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="reg-occupation" className="block text-xs font-semibold text-navy-900">
              Occupation
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="reg-occupation"
                value={occupationChoice}
                onChange={(e) => setOccupationChoice(e.target.value)}
                disabled={isSubmitting}
                className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 disabled:bg-slate-50"
              >
                {OCCUPATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Custom Occupation when Other is selected */}
          {occupationChoice === 'Other' && (
            <div className="space-y-1.5">
              <label htmlFor="reg-custom-occupation" className="block text-xs font-semibold text-navy-900">
                Specify Occupation
              </label>
              <input
                id="reg-custom-occupation"
                type="text"
                required
                maxLength={USER_VALIDATION.OCCUPATION_MAX}
                value={customOccupation}
                onChange={(e) => setCustomOccupation(e.target.value)}
                placeholder="e.g., Process Engineer"
                disabled={isSubmitting}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 disabled:bg-slate-50"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || Boolean(successMsg)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg bg-navy-900 text-white hover:bg-teal-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Registering...
              </>
            ) : (
              <>
                Enter Laboratory
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleReturningSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="ret-email" className="block text-xs font-semibold text-navy-900">
              Registered Email ID
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="ret-email"
                type="email"
                required
                maxLength={USER_VALIDATION.EMAIL_MAX}
                value={returningEmail}
                onChange={(e) => setReturningEmail(e.target.value)}
                placeholder="Enter your previously registered Email ID"
                disabled={isSubmitting}
                className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600 disabled:bg-slate-50"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Looks up your saved profile in Firestore to resume your laboratory session.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || Boolean(successMsg)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Looking up profile...
              </>
            ) : (
              <>
                Continue to Laboratory
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
};
