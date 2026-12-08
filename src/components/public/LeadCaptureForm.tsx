import { useEffect, useState } from 'react';
import { ArrowRight, Check, Mail, MapPin, MessageSquare, Phone, Sparkles, User } from 'lucide-react';
import { useToast } from '@/components/ui/ToastProvider';
import { useAuth } from '@/context/AuthContext';
import { submitLead } from '@/services/real-estate-service';
import { NAGPUR_LOCATIONS, type BrokerProfile, type BrochureData, type Property } from '@/types/real-estate';

type LeadCaptureFormProps = {
  profile: BrokerProfile | null;
  presetProperty: Property | null;
  compact?: boolean;
  onSubmitted?: () => void;
  onBrochureGenerated: (data: BrochureData) => void;
};

const fieldCls =
  'w-full rounded-xl border border-hairline bg-canvas pl-10 pr-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100';

export function LeadCaptureForm({
  profile,
  presetProperty,
  compact = false,
  onSubmitted,
  onBrochureGenerated,
}: LeadCaptureFormProps) {
  const { demoMode } = useAuth();
  const { notify } = useToast();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (presetProperty) {
      setMessage(`I would like to schedule a walkthrough for ${presetProperty.title} in ${presetProperty.location}.`);
      setLocation(presetProperty.location);
    }
  }, [presetProperty]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const digits = phone.replace(/\D/g, '');
    const cleanEmail = email.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (digits.length < 10 || digits.length > 13) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!location) {
      setError('Please select a preferred Nagpur locality.');
      return;
    }

    setSubmitting(true);
    const res = await submitLead(
      {
        name: cleanName,
        phone: phone.trim(),
        email: cleanEmail || null,
        message: message.trim() || `Interested in properties in ${location}`,
        property_id: presetProperty?.id ?? null,
      },
      demoMode,
      presetProperty?.title,
    );
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Could not submit inquiry. Please try again.');
      notify({ variant: 'error', title: 'Submission failed', description: res.error });
      return;
    }

    setSuccess(true);
    notify({
      variant: 'success',
      title: 'Callback scheduled',
      description: 'Your personalized Nagpur brochure is ready.',
    });

    onBrochureGenerated({
      name: cleanName,
      phone: phone.trim(),
      email: cleanEmail,
      location,
    });

    setName('');
    setPhone('');
    setEmail('');
    if (!presetProperty) {
      setLocation('');
      setMessage('');
    }
    window.setTimeout(() => setSuccess(false), 3500);
    onSubmitted?.();
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center animate-scale-in">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <Check className="h-7 w-7" />
        </div>
        <h3 className="font-serif text-2xl font-bold text-ink">Inquiry Received</h3>
        <p className="mt-1 max-w-xs text-sm text-muted">
          {profile?.company_name ?? 'Our advisory desk'} will reach out shortly
          {profile?.phone_number ? ` from ${profile.phone_number}` : ''}.
        </p>
      </div>
    );
  }

  const locationOptions = Array.from(
    new Set([...NAGPUR_LOCATIONS, ...(presetProperty ? [presetProperty.location] : [])]),
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
      {!compact && (
        <div>
          <h3 className="font-serif text-2xl font-bold text-ink">Request a Callback &amp; Brochure</h3>
          <p className="mt-0.5 text-xs text-muted">Instant downloadable dossier matched to your chosen Nagpur area.</p>
        </div>
      )}

      <div className={compact ? 'grid gap-3.5' : 'grid gap-3.5 sm:grid-cols-2'}>
        <InputWithIcon icon={<User className="h-4 w-4" />}>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            aria-label="Full name"
            className={fieldCls}
          />
        </InputWithIcon>

        <InputWithIcon icon={<Phone className="h-4 w-4" />}>
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (+91…)"
            aria-label="Phone number"
            className={fieldCls}
          />
        </InputWithIcon>
      </div>

      <InputWithIcon icon={<Mail className="h-4 w-4" />}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address (optional)"
          aria-label="Email address"
          className={fieldCls}
        />
      </InputWithIcon>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-ink">
          Preferred Nagpur Locality <span className="text-red-500">*</span>
        </label>
        <InputWithIcon icon={<MapPin className="h-4 w-4" />}>
          <select
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            aria-label="Preferred Nagpur Locality"
            className={fieldCls}
          >
            <option value="" disabled>
              Select neighborhood…
            </option>
            {locationOptions.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </InputWithIcon>
      </div>

      <InputWithIcon icon={<MessageSquare className="h-4 w-4" />}>
        <textarea
          rows={compact ? 2 : 3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Preferred budget, timeline, or visit dates (optional)"
          aria-label="Message"
          className={fieldCls}
        />
      </InputWithIcon>

      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-[0.98] disabled:opacity-60"
      >
        {submitting ? (
          'Preparing Dossier…'
        ) : (
          <>
            <Sparkles className="h-4 w-4" /> Submit &amp; Generate Brochure <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}

function InputWithIcon({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-3.5 text-muted">{icon}</span>
      {children}
    </div>
  );
}
