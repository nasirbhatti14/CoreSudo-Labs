export interface ServiceOffering {
  id: string;
  number: string;
  title: string;
  shortDescription: string;
  description: string;
  included: string[];
  linkHref?: string;
  linkLabel?: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface ValuePoint {
  id: string;
  title: string;
  description: string;
}

export interface ServiceFaq {
  question: string;
  answer: string;
}

export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    id: 'web-development',
    number: '01',
    title: 'Web Development',
    shortDescription:
      'Responsive business websites, portfolios, landing pages, web apps, and dashboards.',
    description:
      'We design and build fast, responsive websites and modern web applications that look sharp on every screen size. From company sites and personal portfolios to interactive admin panels and dashboards, every build focuses on clean structure, reliability, and usability.',
    included: [
      'Responsive business websites, portfolios, and landing pages',
      'Modern web applications, admin panels, and dashboards',
      'Mobile-first layouts with fast load times',
      'Clean, maintainable frontend architecture',
    ],
  },
  {
    id: 'python-backend',
    number: '02',
    title: 'Python and Backend Development',
    shortDescription:
      'REST APIs with FastAPI or Django, databases, authentication, and automation scripts.',
    description:
      'We build dependable server-side systems using Python and modern backend frameworks to power web apps, mobile apps, and internal workflows. Our backend work covers API design, structured database modeling, user authentication, third-party integrations, and practical automation scripts.',
    included: [
      'REST APIs built with FastAPI or Django',
      'Relational and document database design',
      'Authentication, permissions, and secure endpoints',
      'Automation scripts and third-party API integrations',
    ],
  },
  {
    id: 'ai-machine-learning',
    number: '03',
    title: 'AI and Machine Learning Solutions',
    shortDescription:
      'Data analysis, prediction models, chatbots, and practical AI tool integrations.',
    description:
      'We help startups and businesses turn data and modern AI tools into practical features. Whether you need exploratory data analysis, a custom prediction model, a helpful website chatbot, or integration with existing AI APIs, we focus on solutions that solve real problems.',
    included: [
      'Data cleaning, analysis, and reporting workflows',
      'Prediction and classification machine learning models',
      'Custom chatbots and AI-powered workflow assistants',
      'Integration of AI APIs into existing web or backend tools',
    ],
  },
  {
    id: 'desktop-management',
    number: '04',
    title: 'Desktop and Management Software',
    shortDescription:
      'POS and billing systems, inventory tracking, and custom business management tools.',
    description:
      'We develop straightforward desktop and management software tailored to everyday business operations. Our systems help small businesses organize billing, track inventory and stock levels, and reduce manual paperwork without bloated software you do not need.',
    included: [
      'Point-of-sale (POS) and billing systems',
      'Inventory, supplier, and stock management tools',
      'Sales summaries, records, and printable reports',
      'Custom desktop utilities built around your workflow',
    ],
  },
  {
    id: 'custom-web-apps',
    number: '05',
    title: 'Custom Web Applications',
    shortDescription:
      'Committee and membership systems, expense trackers, and role-based web portals.',
    description:
      'When off-the-shelf templates fall short, we build custom web applications matched to how your team or community operates. We specialize in role-based platforms with clear admin and user panels for tracking records, payments, memberships, and shared workflows.',
    included: [
      'Committee, community, and membership management systems',
      'Expense trackers, record keeping, and reporting portals',
      'Role-based access with separate admin and user panels',
      'Search, filtering, and data export features',
    ],
  },
  {
    id: 'ui-ux-redesign',
    number: '06',
    title: 'UI/UX and Website Redesign',
    shortDescription:
      'Clean modern redesigns, speed and mobile improvements, and SEO-friendly structure.',
    description:
      'If your existing website feels outdated, slow, or hard to use on mobile devices, we can refresh it with a clean, modern layout. We improve visual clarity, page responsiveness, and semantic HTML structure so visitors and search engines can navigate your site smoothly.',
    included: [
      'Clean, modern interface refresh matched to your brand',
      'Mobile responsiveness and layout fixes across devices',
      'Performance cleanup and faster page rendering',
      'SEO-friendly headings, metadata, and page structure',
    ],
  },
  {
    id: 'training-internships',
    number: '07',
    title: 'Training and Internships',
    shortDescription:
      'Remote, project-based student internships with mentorship and verified certificates.',
    description:
      'Alongside client software work, CoreSudo Labs runs structured remote internship programs for students and fresh graduates. Participants gain hands-on experience through real project tasks, mentor feedback, and verified completion certificates.',
    included: [
      '6 remote tracks: Python, AI/ML, Web, Data, UI/UX, and Cybersecurity',
      'Guided project tasks instead of theory-only assignments',
      'Mentor review and structured milestones',
      'Verified certificate upon successful completion',
    ],
    linkHref: '/internships',
    linkLabel: 'Explore Internship Programs',
  },
];

export const HOW_WE_WORK_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Discuss Requirements',
    description:
      'You share your goals, target users, and key features. We ask clarifying questions so the scope is clear from the start.',
  },
  {
    step: '02',
    title: 'Plan and Design',
    description:
      'We outline the pages, data structure, timeline, and interface layout before writing production code.',
  },
  {
    step: '03',
    title: 'Develop and Test',
    description:
      'We build the application in clean milestones, share progress updates, and test across devices and workflows.',
  },
  {
    step: '04',
    title: 'Deliver and Support',
    description:
      'We deploy or hand over your project with clear documentation and stay available for post-delivery support.',
  },
];

export const WHY_CORESUDO_POINTS: ValuePoint[] = [
  {
    id: 'clean-code',
    title: 'Clean Code',
    description: 'Readable, structured, and maintainable codebases built for long-term updates.',
  },
  {
    id: 'clear-communication',
    title: 'Clear Communication',
    description: 'Straightforward updates, honest timelines, and direct discussion with the builder.',
  },
  {
    id: 'on-time-delivery',
    title: 'On-Time Delivery',
    description: 'Focused scope and milestone check-ins to keep projects moving on schedule.',
  },
  {
    id: 'post-delivery-support',
    title: 'Post-Delivery Support',
    description: 'Practical help with setup, bug fixes, and questions after launch.',
  },
];

export const SERVICES_FAQS: ServiceFaq[] = [
  {
    question: 'What services do you offer?',
    answer:
      'CoreSudo Labs offers web development, Python and backend development (FastAPI/Django), AI and machine learning solutions, desktop and management software (such as POS and inventory tools), custom role-based web applications, and UI/UX website redesigns. We also run remote internship programs for students.',
  },
  {
    question: 'How long does a project take?',
    answer:
      'Timelines depend on project scope and complexity. A straightforward business website or landing page typically takes 1 to 2 weeks, while custom web applications, APIs, desktop management tools, or AI/ML integrations generally take 3 to 6 weeks or more.',
  },
  {
    question: 'Do you work remotely with clients?',
    answer:
      'Yes. We work remotely with startups, small businesses, and individuals in Pakistan and internationally. Communication, progress previews, and handover are handled smoothly over email, WhatsApp, and online meetings.',
  },
  {
    question: 'How do I get a quote?',
    answer:
      'Visit our Contact page and share a brief description of what you want to build, any reference examples, and your preferred timeline. We will review your requirements and reply with a clear scope and free quote.',
  },
];
