export interface TrackFaq {
  question: string;
  answer: string;
}

export interface InternshipTrackDetail {
  slug: string;
  number: string;
  title: string;
  shortDescription: string;
  metaTitle: string;
  metaDescription: string;
  duration: string;
  focusAreas: string[];
  overview: string;
  whatYouLearn: string[];
  tools: string[];
  realProject: {
    title: string;
    description: string;
    deliverables: string[];
  };
  whoCanApply: string;
  faqs: TrackFaq[];
  relatedTrackSlugs: string[];
  relatedBlogSlugs: string[];
}

export const INTERNSHIP_TRACKS: InternshipTrackDetail[] = [
  {
    slug: 'python-development',
    number: '01',
    title: 'Python Development',
    shortDescription:
      'Build backend fundamentals, automate practical workflows, design REST APIs, and contribute to real project deliverables using clean Python practices.',
    metaTitle: 'Python Development Internship | CoreSudo Labs',
    metaDescription:
      'Join our remote 4-6 week Python Development internship. Learn APIs, automation, SQL, and Git on real projects with mentorship and a verified certificate.',
    duration: '4–6 Weeks',
    focusAreas: ['Backend basics', 'Automation scripts', 'REST APIs', 'Real project work'],
    overview:
      'The Python Development internship gives students and fresh graduates hands-on practice building reliable scripts, database-backed utilities, and REST APIs. Instead of watching passive tutorials, you follow weekly engineering tasks, receive code review feedback, and finish with work you can explain confidently on GitHub and in interviews.',
    whatYouLearn: [
      'Writing modular, readable Python using functions, classes, and virtual environments',
      'Handling files, JSON/CSV data, validation, and structured error handling',
      'Designing and testing RESTful API endpoints with FastAPI or Flask',
      'Connecting Python applications to SQLite or PostgreSQL databases',
      'Automating repetitive tasks with practical command-line scripts',
      'Using Git and GitHub pull-request habits with clear README documentation',
    ],
    tools: ['Python 3.11+', 'VS Code', 'FastAPI / Flask', 'SQLite', 'PostgreSQL basics', 'Git & GitHub', 'Postman'],
    realProject: {
      title: 'Task & Inventory REST API Service',
      description:
        'You will design and build a database-backed REST API for managing records (such as student enrollments, tasks, or inventory items) complete with input validation, search/filtering endpoints, automated test requests, and clean documentation.',
      deliverables: [
        'Structured Python codebase committed cleanly to GitHub',
        'Working CRUD API endpoints connected to a relational database',
        'API testing collection and setup instructions in a README',
      ],
    },
    whoCanApply:
      'University students, self-taught learners, and fresh graduates who know basic Python syntax (variables, loops, functions) and want structured remote experience.',
    faqs: [
      {
        question: 'Is the Python Development internship completely remote?',
        answer:
          'Yes. All weekly tasks, reviews, and project submissions are conducted remotely so students can participate from any city.',
      },
      {
        question: 'Do I need prior backend framework experience?',
        answer:
          'No prior FastAPI or Django experience is required. Basic comfort with core Python syntax is enough to start, and framework fundamentals are covered during the track.',
      },
      {
        question: 'Will I receive a certificate after completing the Python track?',
        answer:
          'Yes. Interns who successfully complete the assigned tasks and project review earn a certificate with a unique verification ID. A small certificate processing fee applies only after completion.',
      },
      {
        question: 'How many hours per week should I dedicate?',
        answer:
          'Plan for roughly 8 to 15 hours per week depending on your starting level and schedule.',
      },
    ],
    relatedTrackSlugs: ['ai-machine-learning', 'data-analysis'],
    relatedBlogSlugs: [
      'python-developer-roadmap-for-beginners',
      'how-to-get-a-remote-internship-as-a-student',
    ],
  },
  {
    slug: 'ai-machine-learning',
    number: '02',
    title: 'AI / Machine Learning',
    shortDescription:
      'Work through the full ML workflow from raw data cleaning and feature preparation to model building, evaluation, and hands-on ML projects.',
    metaTitle: 'AI & Machine Learning Internship | CoreSudo Labs',
    metaDescription:
      'Remote 4-6 week AI & Machine Learning internship covering pandas, scikit-learn, model evaluation, and real ML projects with mentorship and a verified certificate.',
    duration: '4–6 Weeks',
    focusAreas: ['Data cleaning', 'Model building', 'Evaluation metrics', 'ML projects'],
    overview:
      'Our AI / Machine Learning internship takes you through the practical lifecycle of applied machine learning—cleaning imperfect datasets, exploring patterns visually, training and comparing classical ML models, and presenting results honestly. You will also wrap a working model so users can interact with predictions.',
    whatYouLearn: [
      'Preparing real datasets with pandas and NumPy (missing values, outliers, encoding)',
      'Exploratory data analysis and chart storytelling with Matplotlib and Seaborn',
      'Splitting data properly to prevent leakage and overfitting',
      'Training regression and classification models using scikit-learn',
      'Choosing and interpreting evaluation metrics (RMSE, MAE, accuracy, precision, recall, F1)',
      'Packaging a trained model into a simple Streamlit or FastAPI demo',
    ],
    tools: ['Python', 'Jupyter / Google Colab', 'pandas', 'NumPy', 'scikit-learn', 'Matplotlib / Seaborn', 'Streamlit or FastAPI'],
    realProject: {
      title: 'End-to-End Predictive Model & Demo App',
      description:
        'You will select or receive a real-world dataset (such as housing/used-car pricing, spam classification, or student performance prediction), clean and analyze it, benchmark multiple models, document your reasoning, and deploy an interactive prediction interface.',
      deliverables: [
        'Clean, well-commented notebook showing EDA, preprocessing, and model comparisons',
        'Saved model pipeline with honest evaluation metrics report',
        'Simple web demo or API endpoint for live predictions',
      ],
    },
    whoCanApply:
      'Students and fresh graduates with basic Python familiarity and an interest in data, analytics, or applied AI. Advanced math is not required on day one.',
    faqs: [
      {
        question: 'Do I need a GPU or expensive laptop for this track?',
        answer:
          'No. Classical machine learning runs comfortably on standard laptops, and free cloud environments like Google Colab work great for notebooks.',
      },
      {
        question: 'How much math do I need before applying?',
        answer:
          'Basic high-school statistics and algebra are enough to start. You will strengthen intuition as you interpret real model results.',
      },
      {
        question: 'Is there any fee to join the AI/ML internship?',
        answer:
          'The educational program itself is remote and free to join if selected. A small certificate processing fee applies only after successful completion.',
      },
      {
        question: 'Can I showcase the ML project in my portfolio?',
        answer:
          'Yes. You retain ownership of your learning project and are encouraged to publish it on GitHub and LinkedIn with proper documentation.',
      },
    ],
    relatedTrackSlugs: ['data-analysis', 'python-development'],
    relatedBlogSlugs: [
      'ai-machine-learning-roadmap-for-beginners',
      'python-developer-roadmap-for-beginners',
    ],
  },
  {
    slug: 'web-development',
    number: '03',
    title: 'Web Development',
    shortDescription:
      'Create responsive, accessible interfaces using HTML, CSS, JavaScript, and React while connecting frontends smoothly with backend services.',
    metaTitle: 'Web Development Internship | CoreSudo Labs',
    metaDescription:
      'Remote 4-6 week Web Development internship covering HTML, CSS, JavaScript, React, responsive design, and API integration with a verified certificate.',
    duration: '4–6 Weeks',
    focusAreas: ['HTML, CSS & JS', 'React fundamentals', 'Responsive layouts', 'Backend integration'],
    overview:
      'The Web Development internship helps aspiring frontend and full-stack developers move from isolated snippets to complete, responsive web applications. You will build semantic layouts, structure interactive React components, integrate real API data, and ship a fast, mobile-friendly project.',
    whatYouLearn: [
      'Semantic HTML structure, accessibility fundamentals, and modern CSS layouts (Flexbox/Grid)',
      'Core JavaScript concepts including async/await, fetch, and DOM handling',
      'Building reusable, stateful components and forms with React and TypeScript basics',
      'Designing responsive interfaces that work cleanly on mobile and desktop screens',
      'Connecting frontend views to REST APIs with loading and error states',
      'Deploying projects cleanly with GitHub and modern static hosting',
    ],
    tools: ['HTML5 & CSS3', 'JavaScript (ES6+)', 'React', 'Tailwind CSS', 'Git & GitHub', 'Browser DevTools', 'Netlify / Vite'],
    realProject: {
      title: 'Responsive Web Application With API Integration',
      description:
        'You will design and build a multi-section or multi-page web application (such as a business site, student portal, or API-powered dashboard) featuring responsive navigation, accessible forms with validation, clean styling, and live deployment.',
      deliverables: [
        'Mobile-responsive frontend repository with clean component structure',
        'Working forms, client-side validation, and API integration',
        'Live deployed link ready to share on resumes and LinkedIn',
      ],
    },
    whoCanApply:
      'Students and fresh graduates comfortable with basic HTML and CSS who want practical React, responsive UI, and deployment experience.',
    faqs: [
      {
        question: 'Can beginners apply to the Web Development track?',
        answer:
          'Yes, as long as you understand basic HTML and CSS tags. You will practice JavaScript, React, and responsive design progressively through guided milestones.',
      },
      {
        question: 'Will I learn both mobile and desktop layouts?',
        answer:
          'Yes. Every task is reviewed on mobile and desktop viewports to build strong responsive design habits.',
      },
      {
        question: 'Is this internship paid or educational?',
        answer:
          'It is a remote, unpaid educational internship focused on hands-on projects and mentorship. A small certificate processing fee applies only after successful completion.',
      },
      {
        question: 'How is completion evaluated?',
        answer:
          'Completion is based on finishing assigned weekly tasks, incorporating mentor feedback, and submitting your final live project.',
      },
    ],
    relatedTrackSlugs: ['ui-ux-design', 'python-development'],
    relatedBlogSlugs: [
      'how-to-get-a-remote-internship-as-a-student',
      'python-developer-roadmap-for-beginners',
    ],
  },
  {
    slug: 'data-analysis',
    number: '04',
    title: 'Data Analysis',
    shortDescription:
      'Turn structured datasets into clear insights using Excel, Python with pandas, exploratory analysis, and well-organized reporting dashboards.',
    metaTitle: 'Data Analysis Internship | CoreSudo Labs',
    metaDescription:
      'Remote 4-6 week Data Analysis internship covering Excel, Python pandas, data cleaning, visualization, and reporting dashboards with a verified certificate.',
    duration: '4–6 Weeks',
    focusAreas: ['Excel workflows', 'Python (pandas)', 'Data visualization', 'Interactive dashboards'],
    overview:
      'In the Data Analysis internship, you practice the day-to-day workflow of turning raw spreadsheets and CSV exports into clear, honest business insights. You will clean messy records, ask sharp analytical questions, visualize findings clearly, and write concise executive summaries.',
    whatYouLearn: [
      'Spreadsheet cleaning, lookup formulas, pivot tables, and summary charts in Excel',
      'Data manipulation, grouping, and filtering with Python and pandas',
      'Spotting missing values, outliers, duplicates, and inconsistent formatting',
      'Designing clear, accurate visualizations without misleading scales',
      'Building structured dashboards and presenting actionable findings',
      'Documenting methodology and assumptions clearly for non-technical readers',
    ],
    tools: ['Microsoft Excel / Google Sheets', 'Python', 'pandas', 'Matplotlib', 'Jupyter Notebook', 'Git & GitHub'],
    realProject: {
      title: 'Sales & Operations Analytics Dashboard',
      description:
        'Using a structured multi-column dataset (such as retail sales, customer orders, or survey results), you will perform thorough cleaning, compute key metrics, build visual charts or a dashboard, and write a concise report explaining trends and recommendations.',
      deliverables: [
        'Cleaned dataset and reproducible analysis notebook or spreadsheet',
        'Visual dashboard summarizing core KPIs and trends',
        'One-page insight summary written in plain English',
      ],
    },
    whoCanApply:
      'Students, business/CS majors, and fresh graduates who enjoy working with spreadsheets or data and want portfolio-ready analysis projects.',
    faqs: [
      {
        question: 'Do I need to know Python before starting Data Analysis?',
        answer:
          'Basic spreadsheet familiarity is enough to apply. Introductory Python and pandas concepts are introduced step by step alongside Excel workflows.',
      },
      {
        question: 'What kind of datasets will I analyze?',
        answer:
          'Tasks use realistic tabular datasets covering areas such as sales, inventory, operations, or education metrics.',
      },
      {
        question: 'Is there any upfront cost for this internship?',
        answer:
          'No upfront fee is required to participate. If you complete the track and want an official certificate with a unique verification ID, a small processing fee applies after completion.',
      },
      {
        question: 'How does this track differ from AI / Machine Learning?',
        answer:
          'Data Analysis focuses on cleaning data, calculating metrics, dashboards, and clear reporting, whereas AI/ML focuses more heavily on training and evaluating predictive models.',
      },
    ],
    relatedTrackSlugs: ['ai-machine-learning', 'python-development'],
    relatedBlogSlugs: [
      'ai-machine-learning-roadmap-for-beginners',
      'how-to-get-a-remote-internship-as-a-student',
    ],
  },
  {
    slug: 'ui-ux-design',
    number: '05',
    title: 'UI/UX Design',
    shortDescription:
      'Learn practical product design workflows in Figma—from user flows and low-fidelity wireframes to interactive prototypes ready for handoff.',
    metaTitle: 'UI/UX Design Internship | CoreSudo Labs',
    metaDescription:
      'Remote 4-6 week UI/UX Design internship covering Figma, user flows, wireframing, prototyping, and developer handoff with a verified certificate.',
    duration: '4–6 Weeks',
    focusAreas: ['Figma essentials', 'User wireframes', 'Interactive prototyping', 'Design handoff'],
    overview:
      'The UI/UX Design internship focuses on practical product thinking and clear interface craft. You will turn real feature briefs into user flows, wireframes, responsive high-fidelity layouts, and clickable Figma prototypes ready for developers to implement cleanly.',
    whatYouLearn: [
      'Structuring user journeys, task flows, and clear information hierarchy',
      'Creating low-fidelity wireframes to test layout ideas before visual polish',
      'Using Figma auto-layout, components, typography scales, and color systems',
      'Designing accessible contrast, spacing, and mobile-first responsive screens',
      'Building clickable prototypes and presenting concise design rationale',
      'Preparing tidy Figma files with specs for smooth developer handoff',
    ],
    tools: ['Figma', 'FigJam', 'WCAG Contrast Tools', 'Responsive Grid Systems'],
    realProject: {
      title: 'End-to-End Web or Mobile App Case Study',
      description:
        'You will design a realistic product flow (such as a learning platform, service booking experience, or SaaS dashboard) from problem statement and wireframes through high-fidelity responsive screens, an interactive prototype, and a short portfolio case study.',
      deliverables: [
        'Organized Figma project file with reusable styles and components',
        'Interactive clickable prototype covering key user flows',
        'Structured case study explaining decisions and iterations',
      ],
    },
    whoCanApply:
      'Students and fresh graduates interested in product design, frontend aesthetics, or user experience who want practical Figma case studies.',
    faqs: [
      {
        question: 'Do I need a paid Figma plan to participate?',
        answer:
          'No. Figma’s free plan covers everything you need for the wireframes, components, and interactive prototypes in this track.',
      },
      {
        question: 'Do I need to know how to code for UI/UX Design?',
        answer:
          'No coding is required, though you will learn practical habits that make your designs easy for web developers to build accurately.',
      },
      {
        question: 'Is the certificate verifiable online?',
        answer:
          'Yes. After completing the required design deliverables, you can earn a certificate carrying a unique ID. A small processing fee applies only after completion.',
      },
      {
        question: 'Will I receive feedback on my screens?',
        answer:
          'Yes. Mentors review layout clarity, accessibility, spacing, and usability so you can iterate like a real product team.',
      },
    ],
    relatedTrackSlugs: ['web-development', 'cybersecurity-basics'],
    relatedBlogSlugs: [
      'how-to-get-a-remote-internship-as-a-student',
      'python-developer-roadmap-for-beginners',
    ],
  },
  {
    slug: 'cybersecurity-basics',
    number: '06',
    title: 'Cybersecurity Basics',
    shortDescription:
      'Develop a grounded understanding of core security fundamentals, common vulnerabilities, and safe defense techniques through hands-on practice.',
    metaTitle: 'Cybersecurity Basics Internship | CoreSudo Labs',
    metaDescription:
      'Remote 4-6 week Cybersecurity Basics internship covering core security fundamentals, web safety, threat awareness, and ethical hands-on practice.',
    duration: '4–6 Weeks',
    focusAreas: ['Security fundamentals', 'Threat awareness', 'Web safety basics', 'Hands-on practice'],
    overview:
      'The Cybersecurity Basics internship builds a solid, ethical foundation in defensive security. You will explore how everyday web applications fail, practice analyzing common misconfigurations in safe environments, and learn how to document risks clearly for developers and teams.',
    whatYouLearn: [
      'Core principles of confidentiality, integrity, availability, and least privilege',
      'Recognizing common web risks (injection, XSS, broken auth, insecure defaults)',
      'Basic networking concepts, HTTP/HTTPS, headers, and safe authentication patterns',
      'Practicing responsibly in authorized, isolated learning labs only',
      'Writing clear, constructive vulnerability notes with practical remediation steps',
      'Building everyday security hygiene for personal and team repositories',
    ],
    tools: ['Linux command-line basics', 'Browser DevTools', 'OWASP documentation', 'Git & Markdown reporting'],
    realProject: {
      title: 'Web Security Checklist & Assessment Report',
      description:
        'Using an authorized practice web app or sample architecture brief, you will evaluate security basics—authentication handling, headers, input validation, and data exposure—and produce a structured defensive audit report with practical fixes.',
      deliverables: [
        'Completed security hygiene checklist mapped to core OWASP concepts',
        'Risk-prioritized findings report with clear remediation guidance',
        'Executive summary readable by both engineers and founders',
      ],
    },
    whoCanApply:
      'CS, IT, and Software Engineering students or fresh graduates interested in defensive security, safe web engineering, and ethical practice.',
    faqs: [
      {
        question: 'Is all practice strictly ethical and legal?',
        answer:
          'Yes. Every exercise focuses on defensive security and authorized practice environments only. Unauthorized testing against external sites is strictly prohibited.',
      },
      {
        question: 'Do I need prior hacking or Linux mastery?',
        answer:
          'No. Basic computer literacy and curiosity about how websites and networks operate are enough to begin.',
      },
      {
        question: 'Is this internship remote and educational?',
        answer:
          'Yes. It is an unpaid, remote educational program focused on hands-on fundamentals and mentor feedback. A small certificate processing fee applies only after completion.',
      },
      {
        question: 'Will this prepare me to write safer software?',
        answer:
          'Yes. Understanding common vulnerabilities helps both future security analysts and web/backend developers build safer applications.',
      },
    ],
    relatedTrackSlugs: ['python-development', 'web-development'],
    relatedBlogSlugs: [
      'how-to-get-a-remote-internship-as-a-student',
      'python-developer-roadmap-for-beginners',
    ],
  },
];

export const INTERNSHIP_BENEFITS = [
  {
    key: 'real-projects',
    title: 'Real Projects',
    description:
      'Work on practical, reviewable tasks modeled on real engineering and design workflows.',
  },
  {
    key: 'mentor-guidance',
    title: 'Mentor Guidance',
    description:
      'Receive constructive feedback, code or design reviews, and clear direction throughout.',
  },
  {
    key: 'verified-certificate',
    title: 'Verified Certificate',
    description:
      'Earn a completion certificate issued with a unique verification ID after finishing tasks.',
  },
  {
    key: 'portfolio-experience',
    title: 'Portfolio Experience',
    description:
      'Finish with concrete projects and documentation ready to showcase to future employers.',
  },
];

export const INTERNSHIP_STEPS = [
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

export const INTERNSHIPS_HUB_FAQS: TrackFaq[] = [
  {
    question: 'Are CoreSudo Labs internships remote and open internationally?',
    answer:
      'Yes. All six tracks are fully remote and designed for students and fresh graduates who can dedicate consistent weekly hours online.',
  },
  {
    question: 'Are these internships paid or unpaid?',
    answer:
      'Our internships are educational, unpaid, project-based programs designed to help students gain real experience, mentor feedback, and portfolio work. Completing an internship does not guarantee employment.',
  },
  {
    question: 'Is there a fee for the internship or certificate?',
    answer:
      'Joining and completing the educational program has no upfront fee. A small certificate processing fee applies only after successful completion if you request an official verified certificate.',
  },
  {
    question: 'How long does each internship track last?',
    answer:
      'Every track runs for 4 to 6 weeks with guided weekly milestones and a final project review.',
  },
];

export function getInternshipTrackBySlug(slug: string): InternshipTrackDetail | undefined {
  return INTERNSHIP_TRACKS.find((track) => track.slug === slug);
}
