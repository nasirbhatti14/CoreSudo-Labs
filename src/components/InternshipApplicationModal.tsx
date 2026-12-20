import React, { useState, useEffect, useRef } from 'react';
import {
  Info,
  X,
  CheckCircle2,
  AlertCircle,
  Send,
  Mail,
  MessageSquare,
  Upload,
  FileText,
  Trash2,
  Copy,
  Check,
} from 'lucide-react';
import { INTERNSHIP_TRACKS } from '../data/internshipTracks';
import {
  submitInternshipApplication,
  MAX_STORED_CV_BYTES,
} from '../lib/submissions';

interface ApplicationFormData {
  fullName: string;
  email: string;
  phone: string;
  university: string;
  track: string;
  message: string;
}

interface ApplicationFormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  university?: string;
  track?: string;
  cvFile?: string;
  message?: string;
}

const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_CV_EXTENSIONS = ['.pdf', '.doc', '.docx'];

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const INITIAL_FORM: ApplicationFormData = {
  fullName: '',
  email: '',
  phone: '',
  university: '',
  track: INTERNSHIP_TRACKS[0].title,
  message: '',
};

interface InternshipApplicationModalProps {
  isOpen: boolean;
  initialTrack: string;
  onClose: () => void;
}

export const InternshipApplicationModal: React.FC<InternshipApplicationModalProps> = ({
  isOpen,
  initialTrack,
  onClose,
}) => {
  const [formData, setFormData] = useState<ApplicationFormData>({
    ...INITIAL_FORM,
    track: initialTrack || INTERNSHIP_TRACKS[0].title,
  });
  const [errors, setErrors] = useState<ApplicationFormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState<ApplicationFormData | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submittedCvName, setSubmittedCvName] = useState('');
  const [submittedRefId, setSubmittedRefId] = useState('');
  const [cvStoredInCloud, setCvStoredInCloud] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedDetails, setCopiedDetails] = useState(false);

  const firstInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const phoneRaw = '923059555630';
  const phoneDisplay = '03059555630';
  const primaryEmail = 'coresudolabs@gmail.com';

  useEffect(() => {
    if (!isOpen) return;

    setFormData({
      ...INITIAL_FORM,
      track: initialTrack || INTERNSHIP_TRACKS[0].title,
    });
    setCvFile(null);
    setSubmittedCvName('');
    setSubmittedRefId('');
    setCvStoredInCloud(false);
    setSubmitError(null);
    setIsDragging(false);
    setCopiedDetails(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setErrors({});
    setTouched({});
    setIsSuccess(false);
    setSubmittedData(null);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = setTimeout(() => firstInputRef.current?.focus(), 50);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(focusTimer);
    };
  }, [isOpen, initialTrack, onClose]);

  if (!isOpen) return null;

  const validateCvFile = (file: File | null): string | undefined => {
    if (!file) return 'Please upload your CV (PDF, DOC, or DOCX).';
    const lowerName = file.name.toLowerCase();
    if (!ALLOWED_CV_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
      return 'Only PDF, DOC, or DOCX files are accepted.';
    }
    if (file.size > MAX_CV_SIZE_BYTES) {
      return 'CV file size must be 5 MB or smaller.';
    }
    return undefined;
  };

  const validate = (values = formData, file = cvFile): ApplicationFormErrors => {
    const errs: ApplicationFormErrors = {};

    if (!values.fullName.trim()) {
      errs.fullName = 'Please enter your full name.';
    } else if (values.fullName.trim().length < 2) {
      errs.fullName = 'Full name must be at least 2 characters.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!values.email.trim()) {
      errs.email = 'Please enter your email address.';
    } else if (!emailRegex.test(values.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }

    const digitsOnly = values.phone.replace(/\D/g, '');
    if (!values.phone.trim()) {
      errs.phone = 'Please enter your phone or WhatsApp number.';
    } else if (digitsOnly.length < 7) {
      errs.phone = 'Please enter a valid phone or WhatsApp number.';
    }

    if (!values.university.trim()) {
      errs.university = 'Please enter your university or institute name.';
    } else if (values.university.trim().length < 2) {
      errs.university = 'University name must be at least 2 characters.';
    } else if (values.university.trim().length > 160) {
      errs.university = 'University name must be 160 characters or fewer.';
    }

    if (!values.track.trim()) {
      errs.track = 'Please select an internship track.';
    }

    const cvError = validateCvFile(file);
    if (cvError) errs.cvFile = cvError;

    if (!values.message.trim()) {
      errs.message = 'Please share a short note about your background or goals.';
    } else if (values.message.trim().length < 10) {
      errs.message = 'Please write at least 10 characters.';
    } else if (values.message.trim().length > 2000) {
      errs.message = 'Message must be 2000 characters or fewer.';
    }

    return errs;
  };

  const handleCvSelect = (file: File | null) => {
    setTouched((prev) => ({ ...prev, cvFile: true }));
    const cvError = validateCvFile(file);
    if (cvError) {
      setCvFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setErrors((prev) => ({ ...prev, cvFile: cvError }));
      return;
    }
    setCvFile(file);
    setErrors((prev) => ({ ...prev, cvFile: undefined }));
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleCvSelect(e.target.files?.[0] ?? null);
  };

  const handleRemoveCv = () => {
    setCvFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setTouched((prev) => ({ ...prev, cvFile: true }));
    setErrors((prev) => ({ ...prev, cvFile: 'Please upload your CV (PDF, DOC, or DOCX).' }));
  };

  const handleBlur = (field: keyof ApplicationFormData) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const validationErrors = validate();
    setErrors((prev) => ({ ...prev, [field]: validationErrors[field] }));
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);

    if (touched[name]) {
      const validationErrors = validate(updated);
      setErrors((prev) => ({
        ...prev,
        [name]: validationErrors[name as keyof ApplicationFormErrors],
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      university: true,
      track: true,
      cvFile: true,
      message: true,
    });

    const validationErrors = validate(formData, cvFile);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0 || !cvFile) return;

    setIsSubmitting(true);
    const payload = { ...formData };
    const cvName = cvFile.name;

    try {
      const result = await submitInternshipApplication({
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        university: payload.university,
        track: payload.track,
        message: payload.message,
        cvFile,
      });

      setSubmittedData(payload);
      setSubmittedCvName(cvName);
      setSubmittedRefId(result.refId);
      setCvStoredInCloud(result.cvStoredInCloud);
      setIsSuccess(true);
      setFormData({ ...INITIAL_FORM, track: initialTrack || INTERNSHIP_TRACKS[0].title });
      setCvFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setTouched({});
      setErrors({});
    } catch (err) {
      console.error('Failed to save internship application:', err);
      setSubmitError(
        'Could not save your application right now. Please check your connection and try again, or send your details directly on WhatsApp.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const buildApplicationText = (data: ApplicationFormData, cvName: string) =>
    `Hello CoreSudo Labs! I am applying for the ${data.track} Internship.\n\n` +
    (submittedRefId ? `Reference ID: ${submittedRefId}\n` : '') +
    `Full Name: ${data.fullName}\n` +
    `Email: ${data.email}\n` +
    `Phone / WhatsApp: ${data.phone}\n` +
    `University: ${data.university}\n` +
    `Internship Track: ${data.track}\n` +
    `CV File: ${cvName || 'Not specified'} (${
      cvStoredInCloud ? 'saved with application' : 'will attach in chat'
    })\n\n` +
    `Short Message:\n${data.message}`;

  const handleCopyDetails = (data: ApplicationFormData, cvName: string) => {
    navigator.clipboard.writeText(buildApplicationText(data, cvName)).then(() => {
      setCopiedDetails(true);
      setTimeout(() => setCopiedDetails(false), 2000);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1C1C]/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="internship-modal-title"
    >
      <div
        className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#F7F5F0] rounded-3xl border border-[#DDD8CC] shadow-xl p-6 sm:p-8 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#DDD8CC]">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#0F4C4C] uppercase mb-1">
              Internship Application
            </p>
            <h2
              id="internship-modal-title"
              className="text-2xl font-bold text-[#1C1C1C] font-display"
            >
              Apply for CoreSudo Labs
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application form"
            className="p-2 rounded-lg text-[#4A4A4A] hover:text-[#1C1C1C] hover:bg-[#EFEBE3] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="pt-6">
          {isSuccess && submittedData ? (
            <div className="py-4 text-center space-y-5">
              <div className="w-14 h-14 rounded-full bg-[#0F4C4C]/10 text-[#0F4C4C] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-bold text-[#1C1C1C] font-display">
                  Application Submitted!
                </h3>
                <p className="text-sm text-[#4A4A4A] max-w-md mx-auto leading-relaxed">
                  Thank you, <strong className="text-[#1C1C1C] font-semibold">{submittedData.fullName}</strong>. Your <strong className="text-[#0F4C4C] font-semibold">{submittedData.track}</strong> application has been saved in the CoreSudo Labs database. You can also send a quick copy on WhatsApp ({phoneDisplay}) for faster follow-up.
                </p>
              </div>

              <div className="text-left bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-4 text-xs sm:text-sm space-y-1.5">
                {submittedRefId && (
                  <div className="flex justify-between gap-2 pb-1.5 border-b border-[#DDD8CC]">
                    <span className="text-[#4A4A4A]">Reference ID</span>
                    <span className="font-mono font-semibold text-[#0F4C4C] tabular-nums">
                      {submittedRefId}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-[#4A4A4A]">Track</span>
                  <span className="font-semibold text-[#1C1C1C] text-right">{submittedData.track}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#4A4A4A]">University</span>
                  <span className="font-medium text-[#1C1C1C] text-right truncate">{submittedData.university}</span>
                </div>
                {submittedCvName && (
                  <div className="flex justify-between gap-2 pt-1.5 border-t border-[#DDD8CC]">
                    <span className="text-[#4A4A4A] shrink-0">CV File</span>
                    <span className="font-medium text-[#0F4C4C] text-right truncate">{submittedCvName}</span>
                  </div>
                )}
              </div>

              <div className="flex items-start gap-2.5 text-left bg-[#F7F5F0] border border-[#DDD8CC] rounded-xl p-3.5 text-xs text-[#4A4A4A]">
                <Info className="w-4 h-4 text-[#0F4C4C] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">
                  {cvStoredInCloud ? (
                    <>
                      Your CV (<strong className="text-[#1C1C1C] font-semibold">{submittedCvName}</strong>) has been saved safely with your application. Messaging us on WhatsApp is optional.
                    </>
                  ) : (
                    <>
                      Your application details are saved, but because{' '}
                      <strong className="text-[#1C1C1C] font-semibold">
                        {submittedCvName || 'your CV file'}
                      </strong>{' '}
                      exceeds {Math.round(MAX_STORED_CV_BYTES / 1024)} KB, please attach it in WhatsApp or Email below so our team can review it.
                    </>
                  )}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <a
                  href={`https://wa.me/${phoneRaw}?text=${encodeURIComponent(
                    buildApplicationText(submittedData, submittedCvName)
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#25D366] hover:bg-[#20bd5a] shadow-xs transition-colors"
                >
                  <MessageSquare className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>Send on WhatsApp ({phoneDisplay})</span>
                </a>
                <a
                  href={`mailto:${primaryEmail}?subject=${encodeURIComponent(
                    `Internship Application: ${submittedData.track} - ${submittedData.fullName}`
                  )}&body=${encodeURIComponent(
                    `${buildApplicationText(submittedData, submittedCvName)}\n\n---\nSent via CoreSudo Labs Internship Application Form`
                  )}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Send via Email</span>
                </a>
              </div>

              <div className="pt-4 border-t border-[#DDD8CC] flex flex-wrap items-center justify-center gap-6">
                <button
                  type="button"
                  onClick={() => handleCopyDetails(submittedData, submittedCvName)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors cursor-pointer"
                >
                  {copiedDetails ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#0F4C4C]" aria-hidden="true" />
                      <span className="text-[#0F4C4C]">Details Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy details</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSuccess(false);
                    setSubmittedData(null);
                    setSubmittedCvName('');
                    setSubmittedRefId('');
                    setCvStoredInCloud(false);
                    setSubmitError(null);
                  }}
                  className="text-xs font-semibold text-[#4A4A4A] hover:text-[#0F4C4C] underline transition-colors cursor-pointer"
                >
                  Submit another application
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-semibold text-[#0F4C4C] hover:text-[#0A3737] transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="intern-fullName" className="block text-sm font-semibold text-[#1C1C1C] mb-1.5">
                  Full Name <span className="text-[#0F4C4C]">*</span>
                </label>
                <input
                  ref={firstInputRef}
                  type="text"
                  id="intern-fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  onBlur={() => handleBlur('fullName')}
                  placeholder="e.g. Ayesha Khan"
                  className={`w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border text-[#1C1C1C] placeholder:text-[#4A4A4A]/50 text-sm transition-colors ${
                    touched.fullName && errors.fullName ? 'border-red-500' : 'border-[#DDD8CC] focus:border-[#0F4C4C]'
                  }`}
                />
                {touched.fullName && errors.fullName && (
                  <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="intern-email" className="block text-sm font-semibold text-[#1C1C1C] mb-1.5">
                    Email <span className="text-[#0F4C4C]">*</span>
                  </label>
                  <input
                    type="email"
                    id="intern-email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={() => handleBlur('email')}
                    placeholder="e.g. ayesha@example.com"
                    className={`w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border text-[#1C1C1C] placeholder:text-[#4A4A4A]/50 text-sm transition-colors ${
                      touched.email && errors.email ? 'border-red-500' : 'border-[#DDD8CC] focus:border-[#0F4C4C]'
                    }`}
                  />
                  {touched.email && errors.email && (
                    <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="intern-phone" className="block text-sm font-semibold text-[#1C1C1C] mb-1.5">
                    Phone / WhatsApp <span className="text-[#0F4C4C]">*</span>
                  </label>
                  <input
                    type="tel"
                    id="intern-phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    onBlur={() => handleBlur('phone')}
                    placeholder="e.g. +92 300 1234567"
                    className={`w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border text-[#1C1C1C] placeholder:text-[#4A4A4A]/50 text-sm transition-colors ${
                      touched.phone && errors.phone ? 'border-red-500' : 'border-[#DDD8CC] focus:border-[#0F4C4C]'
                    }`}
                  />
                  {touched.phone && errors.phone && (
                    <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="intern-university" className="block text-sm font-semibold text-[#1C1C1C] mb-1.5">
                  University <span className="text-[#0F4C4C]">*</span>
                </label>
                <input
                  type="text"
                  id="intern-university"
                  name="university"
                  value={formData.university}
                  onChange={handleChange}
                  onBlur={() => handleBlur('university')}
                  placeholder="e.g. University name or institute"
                  className={`w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border text-[#1C1C1C] placeholder:text-[#4A4A4A]/50 text-sm transition-colors ${
                    touched.university && errors.university ? 'border-red-500' : 'border-[#DDD8CC] focus:border-[#0F4C4C]'
                  }`}
                />
                {touched.university && errors.university && (
                  <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.university}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="intern-track" className="block text-sm font-semibold text-[#1C1C1C] mb-1.5">
                  Internship Track <span className="text-[#0F4C4C]">*</span>
                </label>
                <select
                  id="intern-track"
                  name="track"
                  value={formData.track}
                  onChange={handleChange}
                  onBlur={() => handleBlur('track')}
                  className="w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border border-[#DDD8CC] focus:border-[#0F4C4C] text-[#1C1C1C] text-sm transition-colors"
                >
                  {INTERNSHIP_TRACKS.map((track) => (
                    <option key={track.slug} value={track.title}>
                      {track.title} ({track.duration})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="intern-cv" className="block text-sm font-semibold text-[#1C1C1C] mb-1.5">
                  Upload CV / Resume <span className="text-[#0F4C4C]">*</span>
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  id="intern-cv"
                  name="cvFile"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileInputChange}
                  className="sr-only"
                />

                {cvFile ? (
                  <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#EFEBE3] border border-[#0F4C4C]/40">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C] shrink-0">
                        <FileText className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1C1C1C] truncate">{cvFile.name}</p>
                        <p className="text-xs text-[#4A4A4A] tabular-nums">{formatFileSize(cvFile.size)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveCv}
                      aria-label="Remove uploaded CV"
                      className="p-2 rounded-lg text-[#4A4A4A] hover:text-red-600 hover:bg-[#F7F5F0] transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (!isDragging) setIsDragging(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDragging(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setIsDragging(false);
                      handleCvSelect(e.dataTransfer.files?.[0] ?? null);
                    }}
                    className={`rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${
                      isDragging
                        ? 'border-[#0F4C4C] bg-[#0F4C4C]/5'
                        : touched.cvFile && errors.cvFile
                        ? 'border-red-500 bg-[#EFEBE3]'
                        : 'border-[#DDD8CC] bg-[#EFEBE3] hover:border-[#7A9A8B]'
                    }`}
                  >
                    <Upload className="w-5 h-5 text-[#0F4C4C] mx-auto mb-2" aria-hidden="true" />
                    <label
                      htmlFor="intern-cv"
                      className="text-sm font-semibold text-[#0F4C4C] hover:text-[#0A3737] underline underline-offset-2 cursor-pointer"
                    >
                      Click to upload your CV
                    </label>
                    <span className="text-sm text-[#4A4A4A]"> or drag and drop</span>
                    <p className="text-xs text-[#4A4A4A] mt-1">PDF, DOC, or DOCX (max 5 MB)</p>
                  </div>
                )}

                <p className="mt-1.5 text-xs text-[#4A4A4A]">
                  Files up to {Math.round(MAX_STORED_CV_BYTES / 1024)} KB are saved directly with your application. Larger files (up to 5 MB) should also be attached in WhatsApp or Email after submitting.
                </p>

                {touched.cvFile && errors.cvFile && (
                  <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.cvFile}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="intern-message" className="block text-sm font-semibold text-[#1C1C1C] mb-1.5">
                  Short Message <span className="text-[#0F4C4C]">*</span>
                </label>
                <textarea
                  id="intern-message"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  onBlur={() => handleBlur('message')}
                  placeholder="Briefly share your current skills, semester/graduation status, or what you hope to build..."
                  className={`w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border text-[#1C1C1C] placeholder:text-[#4A4A4A]/50 text-sm transition-colors resize-y min-h-[100px] ${
                    touched.message && errors.message ? 'border-red-500' : 'border-[#DDD8CC] focus:border-[#0F4C4C]'
                  }`}
                />
                {touched.message && errors.message && (
                  <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="pt-2 space-y-2.5">
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl text-sm font-semibold text-[#4A4A4A] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] shadow-xs transition-colors disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-[#F7F5F0] border-t-transparent rounded-full animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Application</span>
                        <Send className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-[#4A4A4A] sm:text-right">
                  Your application is saved directly to CoreSudo Labs, with an option to also share on WhatsApp (<span className="font-mono text-[#1C1C1C]">{phoneDisplay}</span>).
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
