import React, { useState, useEffect, useRef } from 'react';
import {
  Terminal,
  Brain,
  Globe,
  BarChart3,
  PenTool,
  ShieldCheck,
  Clock,
  ArrowRight,
  FolderGit2,
  Users,
  Award,
  Briefcase,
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
import {
  submitInternshipApplication,
  MAX_STORED_CV_BYTES,
} from '../lib/submissions';

interface InternshipTrack {
  id: string;
  number: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  duration: string;
  focusAreas: string[];
}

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

const INTERNSHIP_TRACKS: InternshipTrack[] = [
  {
    id: 'python-dev',
    number: '01',
    icon: Terminal,
    title: 'Python Development',
    description:
      'Build backend fundamentals, automate practical workflows, design REST APIs, and contribute to real project deliverables using clean Python practices.',
    duration: '4–6 Weeks',
    focusAreas: ['Backend basics', 'Automation scripts', 'REST APIs', 'Real project work'],
  },
  {
    id: 'ai-ml',
    number: '02',
    icon: Brain,
    title: 'AI / Machine Learning',
    description:
      'Work through the full ML workflow from raw data cleaning and feature preparation to model building, evaluation, and hands-on ML projects.',
    duration: '4–6 Weeks',
    focusAreas: ['Data cleaning', 'Model building', 'Evaluation metrics', 'ML projects'],
  },
  {
    id: 'web-dev',
    number: '03',
    icon: Globe,
    title: 'Web Development',
    description:
      'Create responsive, accessible interfaces using HTML, CSS, JavaScript, and React while connecting frontends smoothly with backend services.',
    duration: '4–6 Weeks',
    focusAreas: ['HTML, CSS & JS', 'React fundamentals', 'Responsive layouts', 'Backend integration'],
  },
  {
    id: 'data-analysis',
    number: '04',
    icon: BarChart3,
    title: 'Data Analysis',
    description:
      'Turn structured datasets into clear insights using Excel, Python with pandas, exploratory analysis, and well-organized reporting dashboards.',
    duration: '4–6 Weeks',
    focusAreas: ['Excel workflows', 'Python (pandas)', 'Data visualization', 'Interactive dashboards'],
  },
  {
    id: 'ui-ux',
    number: '05',
    icon: PenTool,
    title: 'UI/UX Design',
    description:
      'Learn practical product design workflows in Figma—from user flows and low-fidelity wireframes to interactive prototypes ready for handoff.',
    duration: '4–6 Weeks',
    focusAreas: ['Figma essentials', 'User wireframes', 'Interactive prototyping', 'Design handoff'],
  },
  {
    id: 'cybersecurity',
    number: '06',
    icon: ShieldCheck,
    title: 'Cybersecurity Basics',
    description:
      'Develop a grounded understanding of core security fundamentals, common vulnerabilities, and safe defense techniques through hands-on practice.',
    duration: '4–6 Weeks',
    focusAreas: ['Security fundamentals', 'Threat awareness', 'Web safety basics', 'Hands-on practice'],
  },
];

const BENEFITS = [
  {
    icon: FolderGit2,
    title: 'Real Projects',
    description: 'Work on practical, reviewable tasks modeled on real engineering and design workflows.',
  },
  {
    icon: Users,
    title: 'Mentor Guidance',
    description: 'Receive constructive feedback, code or design reviews, and clear direction throughout.',
  },
  {
    icon: Award,
    title: 'Verified Certificate',
    description: 'Earn a completion certificate issued with a unique verification ID after finishing tasks.',
  },
  {
    icon: Briefcase,
    title: 'Portfolio Experience',
    description: 'Finish with concrete projects and documentation ready to showcase to future employers.',
  },
];

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Apply',
    description: 'Submit the quick application form with your preferred track.',
  },
  {
    step: '02',
    title: 'Selection',
    description: 'We review applications and confirm shortlisted candidates.',
  },
  {
    step: '03',
    title: '4–6 Week Program',
    description: 'Join remotely and follow guided weekly milestones.',
  },
  {
    step: '04',
    title: 'Complete Tasks',
    description: 'Build assigned project tasks and incorporate mentor feedback.',
  },
  {
    step: '05',
    title: 'Get Certificate',
    description: 'Receive your verified certificate with a unique ID.',
  },
];

const INITIAL_FORM: ApplicationFormData = {
  fullName: '',
  email: '',
  phone: '',
  university: '',
  track: INTERNSHIP_TRACKS[0].title,
  message: '',
};

export const Internships: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<ApplicationFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<ApplicationFormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState<ApplicationFormData | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submittedCvName, setSubmittedCvName] = useState<string>('');
  const [submittedRefId, setSubmittedRefId] = useState<string>('');
  const [cvStoredInCloud, setCvStoredInCloud] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedDetails, setCopiedDetails] = useState(false);

  const firstInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const phoneRaw = '923059555630';
  const phoneDisplay = '03059555630';
  const primaryEmail = 'coresudolabs@gmail.com';

  const openModalWithTrack = (trackTitle: string) => {
    setFormData({ ...INITIAL_FORM, track: trackTitle });
    setCvFile(null);
    setSubmittedCvName('');
    setSubmittedRefId('');
    setCvStoredInCloud(false);
    setSubmitError(null);
    setIsDragging(false);
    setCopiedDetails(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setErrors({});
    setTouched({});
    setIsSuccess(false);
    setSubmittedData(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = setTimeout(() => {
      firstInputRef.current?.focus();
    }, 50);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(focusTimer);
    };
  }, [isModalOpen]);

  const validateCvFile = (file: File | null): string | undefined => {
    if (!file) {
      return 'Please upload your CV (PDF, DOC, or DOCX).';
    }
    const lowerName = file.name.toLowerCase();
    const hasValidExtension = ALLOWED_CV_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!hasValidExtension) {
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
    if (cvError) {
      errs.cvFile = cvError;
    }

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
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setErrors((prev) => ({ ...prev, cvFile: cvError }));
      return;
    }
    setCvFile(file);
    setErrors((prev) => ({ ...prev, cvFile: undefined }));
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    handleCvSelect(file);
  };

  const handleRemoveCv = () => {
    setCvFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setTouched((prev) => ({ ...prev, cvFile: true }));
    setErrors((prev) => ({ ...prev, cvFile: 'Please upload your CV (PDF, DOC, or DOCX).' }));
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0] ?? null;
    handleCvSelect(droppedFile);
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

    if (Object.keys(validationErrors).length > 0 || !cvFile) {
      return;
    }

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
      setSubmittedRefId(result.id.slice(0, 8).toUpperCase());
      setCvStoredInCloud(result.cvStoredInCloud);
      setIsSuccess(true);
      setFormData(INITIAL_FORM);
      setCvFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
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

  const buildApplicationText = (
    data: ApplicationFormData,
    cvName: string,
    storedInCloud = cvStoredInCloud
  ) =>
    `Hello CoreSudo Labs! I am applying for the ${data.track} Internship.\n\n` +
    (submittedRefId ? `Reference ID: ${submittedRefId}\n` : '') +
    `Full Name: ${data.fullName}\n` +
    `Email: ${data.email}\n` +
    `Phone / WhatsApp: ${data.phone}\n` +
    `University: ${data.university}\n` +
    `Internship Track: ${data.track}\n` +
    `CV File: ${cvName || 'Not specified'} (${
      storedInCloud ? 'saved with application' : 'will attach in chat'
    })\n\n` +
    `Short Message:\n${data.message}`;

  const buildEmailHref = (data: ApplicationFormData, cvName: string) => {
    const subject = encodeURIComponent(
      `Internship Application: ${data.track} - ${data.fullName}`
    );
    const body = encodeURIComponent(
      `${buildApplicationText(data, cvName)}\n\n---\nSent via CoreSudo Labs Internship Application Form`
    );
    return `mailto:${primaryEmail}?subject=${subject}&body=${body}`;
  };

  const buildWhatsAppHref = (data: ApplicationFormData, cvName: string) => {
    const text = encodeURIComponent(buildApplicationText(data, cvName));
    return `https://wa.me/${phoneRaw}?text=${text}`;
  };

  const handleCopyDetails = (data: ApplicationFormData, cvName: string) => {
    const text = buildApplicationText(data, cvName);
    navigator.clipboard.writeText(text).then(() => {
      setCopiedDetails(true);
      setTimeout(() => setCopiedDetails(false), 2000);
    });
  };

  return (
    <section
      id="internships"
      className="py-24 md:py-32 bg-[#F7F5F0] border-t border-[#DDD8CC]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 md:mb-20 text-left">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0F4C4C] uppercase mb-3">
            <span>Career Development</span>
            <span aria-hidden="true" className="text-[#7A9A8B]">·</span>
            <span>Remote Tracks</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display text-balance">
            Internship Programs
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
            Learn by working on real projects with mentorship and earn a verified certificate.
          </p>
        </div>

        {/* 6 Internship Track Cards (3 per row on desktop, 2 on tablet, 1 on mobile) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {INTERNSHIP_TRACKS.map((track) => {
            const IconComponent = track.icon;
            return (
              <article
                key={track.id}
                className="group relative bg-[#EFEBE3] rounded-2xl p-7 sm:p-8 border border-[#DDD8CC] transition-all duration-200 hover:-translate-y-1 hover:border-[#7A9A8B] hover:shadow-sm flex flex-col justify-between"
              >
                <div>
                  {/* Icon + Editorial Number */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-13 h-13 rounded-xl bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C] group-hover:bg-[#0F4C4C] group-hover:text-[#F7F5F0] transition-colors duration-200 shadow-xs">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <span className="font-mono tabular-nums text-sm font-bold text-[#7A9A8B] tracking-wider">
                      {track.number}
                    </span>
                  </div>

                  {/* Track Title */}
                  <h3 className="text-xl sm:text-2xl font-bold text-[#1C1C1C] mb-3 group-hover:text-[#0F4C4C] transition-colors font-display">
                    {track.title}
                  </h3>

                  {/* Short Description */}
                  <p className="text-[#4A4A4A] leading-relaxed text-sm mb-5 font-normal">
                    {track.description}
                  </p>

                  {/* Unboxed Focus Metadata */}
                  <p className="text-xs text-[#4A4A4A] leading-relaxed pb-5 border-b border-[#DDD8CC]">
                    {track.focusAreas.join(' · ')}
                  </p>
                </div>

                {/* Duration & Apply Button */}
                <div className="pt-5 flex items-center justify-between gap-4">
                  <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#4A4A4A] tabular-nums whitespace-nowrap shrink-0">
                    <Clock className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                    <span>{track.duration}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openModalWithTrack(track.title)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-4 h-4 text-[#7A9A8B] transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* What You Get - 4 Highlights Row */}
        <div className="mt-16 bg-[#EFEBE3] rounded-3xl p-8 sm:p-10 lg:p-12 border border-[#DDD8CC] text-left">
          <div className="mb-8">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0F4C4C] uppercase mb-2">
              <span>Program Outcomes</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
              What You Get
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-6 border-t border-[#DDD8CC]">
            {BENEFITS.map((item) => {
              const IconComponent = item.icon;
              return (
                <div key={item.title} className="space-y-2.5">
                  <div className="w-10 h-10 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C]">
                    <IconComponent className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h4 className="text-base font-bold text-[#1C1C1C] font-display">
                    {item.title}
                  </h4>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* How It Works - 5 Step List */}
        <div className="mt-16 text-left">
          <div className="mb-10">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0F4C4C] uppercase mb-2">
              <span>Application Journey</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
              How It Works
            </h3>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8">
            {PROCESS_STEPS.map((item) => (
              <li
                key={item.step}
                className="pt-5 border-t border-[#DDD8CC] flex flex-col gap-2"
              >
                <span className="font-mono tabular-nums text-xs font-bold text-[#0F4C4C] tracking-wider">
                  Step {item.step}
                </span>
                <h4 className="text-lg font-bold text-[#1C1C1C] font-display">
                  {item.title}
                </h4>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>

          {/* Eligibility & Fee Note */}
          <div className="mt-10 pt-6 border-t border-[#DDD8CC] flex items-start gap-3 text-sm text-[#4A4A4A]">
            <Info className="w-4 h-4 text-[#0F4C4C] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              Internships are remote and open to students and fresh graduates. A small certificate processing fee applies after successful completion.
            </p>
          </div>
        </div>
      </div>

      {/* Application Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1C1C]/60 backdrop-blur-xs"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="internship-modal-title"
        >
          <div
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#F7F5F0] rounded-3xl border border-[#DDD8CC] shadow-xl p-6 sm:p-8 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#DDD8CC]">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#0F4C4C] uppercase mb-1">
                  Internship Application
                </p>
                <h3
                  id="internship-modal-title"
                  className="text-2xl font-bold text-[#1C1C1C] font-display"
                >
                  Apply for CoreSudo Labs
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close application form"
                className="p-2 rounded-lg text-[#4A4A4A] hover:text-[#1C1C1C] hover:bg-[#EFEBE3] transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="pt-6">
              {isSuccess && submittedData ? (
                <div className="py-4 text-center space-y-5">
                  <div className="w-14 h-14 rounded-full bg-[#0F4C4C]/10 text-[#0F4C4C] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-xl sm:text-2xl font-bold text-[#1C1C1C] font-display">
                      Application Submitted!
                    </h4>
                    <p className="text-sm text-[#4A4A4A] max-w-md mx-auto leading-relaxed">
                      Thank you, <strong className="text-[#1C1C1C] font-semibold">{submittedData.fullName}</strong>. Your <strong className="text-[#0F4C4C] font-semibold">{submittedData.track}</strong> application has been saved in the CoreSudo Labs database. You can also send a quick copy on WhatsApp ({phoneDisplay}) for faster follow-up.
                    </p>
                  </div>

                  {/* Summary Preview */}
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

                  {/* CV Storage Status Notice */}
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
                      href={buildWhatsAppHref(submittedData, submittedCvName)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#25D366] hover:bg-[#20bd5a] shadow-xs transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Send on WhatsApp ({phoneDisplay})</span>
                    </a>
                    <a
                      href={buildEmailHref(submittedData, submittedCvName)}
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
                      onClick={closeModal}
                      className="text-xs font-semibold text-[#0F4C4C] hover:text-[#0A3737] transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="intern-fullName"
                      className="block text-sm font-semibold text-[#1C1C1C] mb-1.5"
                    >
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
                      aria-invalid={Boolean(touched.fullName && errors.fullName)}
                      aria-describedby={
                        touched.fullName && errors.fullName ? 'intern-fullName-error' : undefined
                      }
                      className={`w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border text-[#1C1C1C] placeholder:text-[#4A4A4A]/50 text-sm transition-colors ${
                        touched.fullName && errors.fullName
                          ? 'border-red-500 focus:border-red-500'
                          : 'border-[#DDD8CC] focus:border-[#0F4C4C]'
                      }`}
                    />
                    {touched.fullName && errors.fullName && (
                      <p
                        id="intern-fullName-error"
                        className="mt-1 text-xs text-red-600 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.fullName}</span>
                      </p>
                    )}
                  </div>

                  {/* Email & Phone Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="intern-email"
                        className="block text-sm font-semibold text-[#1C1C1C] mb-1.5"
                      >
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
                        aria-invalid={Boolean(touched.email && errors.email)}
                        aria-describedby={
                          touched.email && errors.email ? 'intern-email-error' : undefined
                        }
                        className={`w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border text-[#1C1C1C] placeholder:text-[#4A4A4A]/50 text-sm transition-colors ${
                          touched.email && errors.email
                            ? 'border-red-500 focus:border-red-500'
                            : 'border-[#DDD8CC] focus:border-[#0F4C4C]'
                        }`}
                      />
                      {touched.email && errors.email && (
                        <p
                          id="intern-email-error"
                          className="mt-1 text-xs text-red-600 flex items-center gap-1"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="intern-phone"
                        className="block text-sm font-semibold text-[#1C1C1C] mb-1.5"
                      >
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
                        aria-invalid={Boolean(touched.phone && errors.phone)}
                        aria-describedby={
                          touched.phone && errors.phone ? 'intern-phone-error' : undefined
                        }
                        className={`w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border text-[#1C1C1C] placeholder:text-[#4A4A4A]/50 text-sm transition-colors ${
                          touched.phone && errors.phone
                            ? 'border-red-500 focus:border-red-500'
                            : 'border-[#DDD8CC] focus:border-[#0F4C4C]'
                        }`}
                      />
                      {touched.phone && errors.phone && (
                        <p
                          id="intern-phone-error"
                          className="mt-1 text-xs text-red-600 flex items-center gap-1"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* University */}
                  <div>
                    <label
                      htmlFor="intern-university"
                      className="block text-sm font-semibold text-[#1C1C1C] mb-1.5"
                    >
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
                      aria-invalid={Boolean(touched.university && errors.university)}
                      aria-describedby={
                        touched.university && errors.university
                          ? 'intern-university-error'
                          : undefined
                      }
                      className={`w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border text-[#1C1C1C] placeholder:text-[#4A4A4A]/50 text-sm transition-colors ${
                        touched.university && errors.university
                          ? 'border-red-500 focus:border-red-500'
                          : 'border-[#DDD8CC] focus:border-[#0F4C4C]'
                      }`}
                    />
                    {touched.university && errors.university && (
                      <p
                        id="intern-university-error"
                        className="mt-1 text-xs text-red-600 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.university}</span>
                      </p>
                    )}
                  </div>

                  {/* Internship Track Dropdown */}
                  <div>
                    <label
                      htmlFor="intern-track"
                      className="block text-sm font-semibold text-[#1C1C1C] mb-1.5"
                    >
                      Internship Track <span className="text-[#0F4C4C]">*</span>
                    </label>
                    <select
                      id="intern-track"
                      name="track"
                      value={formData.track}
                      onChange={handleChange}
                      onBlur={() => handleBlur('track')}
                      aria-invalid={Boolean(touched.track && errors.track)}
                      aria-describedby={
                        touched.track && errors.track ? 'intern-track-error' : undefined
                      }
                      className={`w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border text-[#1C1C1C] text-sm transition-colors ${
                        touched.track && errors.track
                          ? 'border-red-500 focus:border-red-500'
                          : 'border-[#DDD8CC] focus:border-[#0F4C4C]'
                      }`}
                    >
                      {INTERNSHIP_TRACKS.map((track) => (
                        <option key={track.id} value={track.title}>
                          {track.title} ({track.duration})
                        </option>
                      ))}
                    </select>
                    {touched.track && errors.track && (
                      <p
                        id="intern-track-error"
                        className="mt-1 text-xs text-red-600 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.track}</span>
                      </p>
                    )}
                  </div>

                  {/* Upload CV */}
                  <div>
                    <label
                      htmlFor="intern-cv"
                      className="block text-sm font-semibold text-[#1C1C1C] mb-1.5"
                    >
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
                      aria-invalid={Boolean(touched.cvFile && errors.cvFile)}
                      aria-describedby={
                        touched.cvFile && errors.cvFile
                          ? 'intern-cv-error'
                          : 'intern-cv-help'
                      }
                    />

                    {cvFile ? (
                      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#EFEBE3] border border-[#0F4C4C]/40">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C] shrink-0">
                            <FileText className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#1C1C1C] truncate">
                              {cvFile.name}
                            </p>
                            <p className="text-xs text-[#4A4A4A] tabular-nums">
                              {formatFileSize(cvFile.size)}
                            </p>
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
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${
                          isDragging
                            ? 'border-[#0F4C4C] bg-[#0F4C4C]/5'
                            : touched.cvFile && errors.cvFile
                            ? 'border-red-500 bg-[#EFEBE3]'
                            : 'border-[#DDD8CC] bg-[#EFEBE3] hover:border-[#7A9A8B]'
                        }`}
                      >
                        <Upload
                          className="w-5 h-5 text-[#0F4C4C] mx-auto mb-2"
                          aria-hidden="true"
                        />
                        <label
                          htmlFor="intern-cv"
                          className="text-sm font-semibold text-[#0F4C4C] hover:text-[#0A3737] underline underline-offset-2 cursor-pointer"
                        >
                          Click to upload your CV
                        </label>
                        <span className="text-sm text-[#4A4A4A]"> or drag and drop</span>
                        <p className="text-xs text-[#4A4A4A] mt-1">
                          PDF, DOC, or DOCX (max 5 MB)
                        </p>
                      </div>
                    )}

                    <p id="intern-cv-help" className="mt-1.5 text-xs text-[#4A4A4A]">
                      Files up to {Math.round(MAX_STORED_CV_BYTES / 1024)} KB are saved directly with your application. Larger files (up to 5 MB) should also be attached in WhatsApp or Email after submitting.
                    </p>

                    {touched.cvFile && errors.cvFile && (
                      <p
                        id="intern-cv-error"
                        className="mt-1 text-xs text-red-600 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.cvFile}</span>
                      </p>
                    )}
                  </div>

                  {/* Short Message */}
                  <div>
                    <label
                      htmlFor="intern-message"
                      className="block text-sm font-semibold text-[#1C1C1C] mb-1.5"
                    >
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
                      aria-invalid={Boolean(touched.message && errors.message)}
                      aria-describedby={
                        touched.message && errors.message ? 'intern-message-error' : undefined
                      }
                      className={`w-full px-4 py-3 rounded-xl bg-[#EFEBE3] border text-[#1C1C1C] placeholder:text-[#4A4A4A]/50 text-sm transition-colors resize-y min-h-[100px] ${
                        touched.message && errors.message
                          ? 'border-red-500 focus:border-red-500'
                          : 'border-[#DDD8CC] focus:border-[#0F4C4C]'
                      }`}
                    />
                    {touched.message && errors.message && (
                      <p
                        id="intern-message-error"
                        className="mt-1 text-xs text-red-600 flex items-center gap-1"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>

                  {/* Submission Error */}
                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="pt-2 space-y-2.5">
                    <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
                      <button
                        type="button"
                        onClick={closeModal}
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
      )}
    </section>
  );
};
