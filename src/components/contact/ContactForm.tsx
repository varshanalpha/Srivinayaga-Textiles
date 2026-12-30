import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Tag,
  User,
} from 'lucide-react';
import {
  ENQUIRY_TYPES,
  submitContactEnquiry,
  validateContactEnquiry,
  type ContactEnquiryPayload,
  type ContactFieldErrors,
  type EnquiryType,
} from '../../lib/contact';

const INITIAL_FORM: ContactEnquiryPayload = {
  name: '',
  phone: '',
  email: '',
  enquiryType: '',
  message: '',
  website: '',
};

export function ContactForm() {
  const prefersReducedMotion = useReducedMotion();
  const [form, setForm] = useState<ContactEnquiryPayload>(INITIAL_FORM);
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);

  const updateField = <K extends keyof ContactEnquiryPayload>(
    key: K,
    value: ContactEnquiryPayload[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (status) setStatus(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const validation = validateContactEnquiry(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setStatus(null);
      return;
    }

    setSubmitting(true);
    setErrors({});
    setStatus(null);

    const result = await submitContactEnquiry(form);
    setSubmitting(false);

    if (!result.saved) {
      setStatus({ type: 'error', message: result.message });
      return;
    }

    // Enquiry was safely saved in Supabase: clear form & errors immediately
    setForm(INITIAL_FORM);
    setErrors({});
    setStatus({
      type: result.emailSent ? 'success' : 'warning',
      message: result.message,
    });
  };

  const inputClass = (hasError: boolean) =>
    `h-[44px] w-full rounded-[10px] border bg-[#FFFDF9] pl-10 pr-3.5 font-sans text-[14px] text-[#38231C] placeholder:text-[#6f574b]/85 transition-colors duration-200 focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-[#9e2230] focus:border-[#9e2230] focus:ring-[#9e2230]/20'
        : 'border-[#c9b49a] focus:border-[#C58A22] focus:ring-[#C58A22]/25'
    }`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.78, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className="w-full min-w-0"
    >
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
        transition={
          prefersReducedMotion
            ? undefined
            : {
                duration: 4.6,
                repeat: Infinity,
                repeatType: 'loop',
                ease: 'easeInOut',
              }
        }
        className="w-full min-w-0 rounded-[20px] border-[1.25px] border-[#d9b266] bg-[#FFFBF4]/94 p-5 shadow-[0_20px_48px_rgba(100,28,37,0.09)] will-change-transform sm:p-6"
      >
      <h2 className="font-serif text-[clamp(22px,2vw,28px)] font-bold leading-tight text-[#641C25]">
        Send us a Message
      </h2>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
        {/* Invisible spam-trap honeypot field (never shown to human users) */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website ?? ''}
            onChange={(e) => updateField('website', e.target.value)}
          />
        </div>

        {/* Name & Phone side by side on tablet/desktop */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="sr-only">
              Your Name
            </label>
            <div className="relative">
              <User
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-[16px] w-[16px] -translate-y-1/2 text-[#641C25]"
                strokeWidth={1.75}
              />
              <input
                id="contact-name"
                type="text"
                maxLength={120}
                autoComplete="name"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Your Name"
                aria-invalid={Boolean(errors.name)}
                className={inputClass(Boolean(errors.name))}
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-[11.5px] text-[#8d1d29]">{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="contact-phone" className="sr-only">
              Phone Number
            </label>
            <div className="relative">
              <Phone
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-[16px] w-[16px] -translate-y-1/2 text-[#641C25]"
                strokeWidth={1.75}
              />
              <input
                id="contact-phone"
                type="tel"
                maxLength={16}
                inputMode="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="Phone Number"
                aria-invalid={Boolean(errors.phone)}
                className={inputClass(Boolean(errors.phone))}
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-[11.5px] text-[#8d1d29]">{errors.phone}</p>
            )}
          </div>
        </div>

        {/* Email Address */}
        <div>
          <label htmlFor="contact-email" className="sr-only">
            Email Address
          </label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-[16px] w-[16px] -translate-y-1/2 text-[#641C25]"
              strokeWidth={1.75}
            />
            <input
              id="contact-email"
              type="email"
              maxLength={254}
              autoComplete="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="Email Address"
              aria-invalid={Boolean(errors.email)}
              className={inputClass(Boolean(errors.email))}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-[11.5px] text-[#8d1d29]">{errors.email}</p>
          )}
        </div>

        {/* Enquiry Type Dropdown */}
        <div>
          <label htmlFor="contact-type" className="sr-only">
            Enquiry Type
          </label>
          <div className="relative">
            <Tag
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-[16px] w-[16px] -translate-y-1/2 text-[#641C25]"
              strokeWidth={1.75}
            />
            <select
              id="contact-type"
              value={form.enquiryType}
              onChange={(e) => updateField('enquiryType', e.target.value as EnquiryType | '')}
              aria-invalid={Boolean(errors.enquiryType)}
              className={`${inputClass(Boolean(errors.enquiryType))} appearance-none pr-10 ${
                form.enquiryType ? 'text-[#38231C]' : 'text-[#6f574b]/90'
              }`}
            >
              <option value="">Enquiry Type</option>
              {ENQUIRY_TYPES.map((type) => (
                <option key={type} value={type} className="text-[#38231C]">
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#641C25]"
            />
          </div>
          {errors.enquiryType && (
            <p className="mt-1 text-[11.5px] text-[#8d1d29]">{errors.enquiryType}</p>
          )}
        </div>

        {/* Message Textarea */}
        <div>
          <label htmlFor="contact-message" className="sr-only">
            Your Message
          </label>
          <div className="relative">
            <MessageCircle
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-3.5 h-[16px] w-[16px] text-[#641C25]"
              strokeWidth={1.75}
            />
            <textarea
              id="contact-message"
              rows={3}
              maxLength={3000}
              value={form.message}
              onChange={(e) => updateField('message', e.target.value)}
              placeholder="Your Message"
              aria-invalid={Boolean(errors.message)}
              className={`min-h-[92px] w-full resize-y rounded-[10px] border bg-[#FFFDF9] py-3 pl-10 pr-3.5 font-sans text-[14px] text-[#38231C] placeholder:text-[#6f574b]/85 transition-colors duration-200 focus:outline-none focus:ring-2 ${
                errors.message
                  ? 'border-[#9e2230] focus:border-[#9e2230] focus:ring-[#9e2230]/20'
                  : 'border-[#c9b49a] focus:border-[#C58A22] focus:ring-[#C58A22]/25'
              }`}
            />
          </div>
          {errors.message && (
            <p className="mt-1 text-[11.5px] text-[#8d1d29]">{errors.message}</p>
          )}
        </div>

        {/* Submission Feedback */}
        <AnimatePresence mode="wait">
          {status && (
            <motion.p
              key={status.type}
              role={status.type === 'error' ? 'alert' : 'status'}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className={`rounded-lg border px-3.5 py-2.5 text-[12.5px] leading-snug ${
                status.type === 'success'
                  ? 'border-[#3d7b52]/30 bg-[#e7f2e8] text-[#1f5432]'
                  : status.type === 'warning'
                    ? 'border-[#c58a22]/45 bg-[#fcf0d6] text-[#6d450c]'
                    : 'border-[#9e2230]/30 bg-[#f8e1e2] text-[#641C25]'
              }`}
            >
              {status.message}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Primary Rich-Brown Send Message Button */}
        <motion.button
          type="submit"
          disabled={submitting}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.99 }}
          className="group flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#d6ae65]/60 bg-gradient-to-b from-[#965814] to-[#683708] text-[15px] font-semibold tracking-[0.015em] text-[#FFF7EC] shadow-[0_10px_24px_rgba(104,55,8,0.28),inset_0_1px_0_rgba(255,232,184,0.35)] transition-all duration-300 hover:from-[#a56218] hover:to-[#7A430C] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#fae0a3]" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <span>Send Message</span>
              <Send
                aria-hidden="true"
                className="h-4 w-4 text-[#fae0a3] transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </>
          )}
        </motion.button>
      </form>
      </motion.div>
    </motion.div>
  );
}
