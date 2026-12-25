export const PROFILE = {
  monogram: 'SG',
  name: 'Sagnik Ghosal',
  role: 'AIML & Data Engineer',
  availability: 'Open to AIML & Data Engineering Roles',
  tagline:
    'Building scalable ETL pipelines, automating enterprise data workflows, and engineering local-first RAG & Computer Vision systems.',
  summary:
    'AIML and Data Engineer with hands-on experience in ETL pipelines, workflow orchestration on Airflow & Snowflake, and applied ML/GenAI engineering. Focused on turning manual, error-prone workflows into measurable, high-accuracy systems.',
  links: {
    email: 'sghosal2903@gmail.com',
    phone: '+91 79802 64129',
    phoneHref: 'tel:+917980264129',
    github: 'https://github.com/AIML-Sagnik-Ghosal',
    githubHandle: 'AIML-Sagnik-Ghosal',
    linkedin: 'https://www.linkedin.com/in/sagnik-ghosal-b1823b330',
    linkedinHandle: 'linkedin.com/in/sagnik-ghosal-b1823b330',
    leetcode: 'https://leetcode.com/u/sghosal2903/',
    leetcodeHandle: 'leetcode.com/u/sghosal2903',
    codechef: 'https://www.codechef.com/users/sagnik_3rd',
    codechefHandle: 'codechef.com/users/sagnik_3rd',
  },
};

export const HERO_KPIS = [
  {
    value: '200K+',
    subValue: '(2 Lakh+)',
    label: 'Lineages Automated',
    detail: '98% Accuracy · 1–2 hrs vs 70–80 hrs',
    accent: 'emerald',
  },
  {
    value: '75%',
    label: 'Manual Effort Reduced',
    detail: '4 Production Airflow DAGs on Astronomer',
    accent: 'cyan',
  },
  {
    value: '<30s',
    label: 'CPU Local RAG',
    detail: '<2GB RAM · 0 API Cost · 100+ Chunks',
    accent: 'emerald',
  },
  {
    value: 'ICIIP 2025',
    label: 'Published Author',
    detail: 'GATE DA AIR 2892 · GATE CS AIR 8211',
    accent: 'cyan',
  },
];

export const EXPERIENCES = [
  {
    id: 'cognizant-pat',
    company: 'Cognizant',
    role: 'Programmer Analyst Trainee · AIA MDM DQG (Banking Vertical)',
    period: 'Jul 2025 – May 2026',
    type: 'Full-Time',
    highlights: [
      {
        title: 'Alation Lineage Validation & Upload Automation',
        bullets: [
          'Built Python automation to validate BDS-provided lineages, detect outliers, and convert valid lineages into Alation-accepted formats.',
          'Extracted Alation metadata from Snowflake and automated uploads and QA checks via the Alation API while coordinating anomaly resolution across teams.',
          'Scaled to 30+ templates and 2 Lakh+ (200K+) lineages in 1–2 hours (down from 70–80 hours manually) with 98% accuracy.',
        ],
      },
      {
        title: 'SAS Platform Task Automation using Airflow (Astronomer)',
        bullets: [
          'Converted manual QA workflows into Master-Slave Apache Airflow DAGs scheduled in Astronomer for SAS job verification.',
          'Automated data extraction across Tableau (Playwright web automation), SharePoint (API automation), and SAS Platform (Custom Connector) with automated screenshot/data email alerts.',
          'Automated and scheduled 4 production workflows, cutting manual effort by 75%.',
        ],
      },
    ],
    tools: [
      'Python',
      'Pandas',
      'SQL',
      'Snowflake',
      'Alation',
      'Apache Airflow',
      'Astronomer',
      'Playwright',
      'Win32',
      'GitLab',
      'Excel',
    ],
  },
  {
    id: 'cognizant-intern',
    company: 'Cognizant',
    role: 'Internship Trainee · Talend Data Management',
    period: 'Apr 2025 – Jun 2025',
    type: 'Internship',
    highlights: [
      {
        bullets: [
          'Completed structured training on Talend Data Management and applied ETL patterns as an ETL developer on a hospitality management data warehouse project.',
        ],
      },
    ],
    tools: ['Python', 'SQL', 'Talend', 'ETL', 'Data Warehouse'],
  },
  {
    id: 'infosys-springboard',
    company: 'Infosys Springboard',
    role: 'UpSkill Vision Project Intern · Scrum Master & Backend Developer',
    period: 'Feb 2025 – Mar 2025',
    type: 'Internship',
    repoUrl: 'https://github.com/AIML-Sagnik-Ghosal/Upskill_Vision',
    highlights: [
      {
        bullets: [
          'Engineered a dynamic learning platform with multifactor authentication (MFA), user/admin dashboards, and performance analytics.',
          'Served as Scrum Master and backend developer delivering course creation, course updates, and admin dashboard modules.',
        ],
      },
    ],
    tools: ['Python', 'Flask', 'SQLite', 'HTML', 'CSS', 'JavaScript', 'Pytest'],
  },
  {
    id: 'aicte-techsaksham',
    company: 'AICTE Internship · TechSaksham',
    role: 'Data Engineer Intern',
    period: 'Dec 2024 – Jan 2025',
    type: 'Internship',
    repoUrl: 'https://github.com/AIML-Sagnik-Ghosal/TechSaksham',
    highlights: [
      {
        bullets: [
          'Analyzed 5,000+ retail data points to uncover shopping trends via exploratory data analysis and visual storytelling, delivering actionable client insights.',
        ],
      },
    ],
    tools: ['Python', 'NumPy', 'Pandas', 'Matplotlib', 'Power BI'],
  },
];

export const PROJECT_CATEGORIES = [
  'All',
  'AI & GenAI',
  'Computer Vision',
  'Web & Automation',
];

export const PROJECTS = [
  {
    number: '01',
    title: 'Resume Tailor AI',
    subtitle: 'End-to-End Local RAG System for ATS Resumes',
    category: 'AI & GenAI',
    featured: true,
    description:
      'Parses multipage PDF/DOCX resumes while preserving layout and hyperlinks, extracts atomic job description requirements, scores chunk relevance with semantic search + LLM judge, and renders single-page ATS-compliant DOCX resumes.',
    metric: '<30s on CPU · <2GB RAM · 0 API Cost · 100+ Chunks',
    tech: ['Python', 'LangChain', 'ChromaDB', 'Qwen2.5', 'python-docx', 'Streamlit'],
    links: {
      github: 'https://github.com/AIML-Sagnik-Ghosal/Resume-Tailor-AI',
    },
  },
  {
    number: '02',
    title: 'Motion Mirror / TPS_App',
    subtitle: 'Facial Animation & Thin-Plate Spline Motion Transfer',
    category: 'Computer Vision',
    featured: false,
    description:
      'Evaluated FOMM, Thin-Plate Spline (TPS), and Delaunay Triangulation for motion extraction and facial animation from driving videos onto source images, paired with a Flask TPS web app and ICIIP 2025 research publication.',
    metric: 'ICIIP 2025 Published Paper · FOMM vs TPS vs Delaunay',
    tech: ['Python', 'PyTorch', 'Flask', 'ResNet', 'NumPy', 'FaceMesh'],
    links: {
      github: 'https://github.com/AIML-Sagnik-Ghosal/TPS_App',
      paper: 'https://lnkd.in/gA72itG6',
    },
  },
  {
    number: '03',
    title: 'AI vs. ML Chess Bot',
    subtitle: 'NeuralNetVsNegaMax-Webapp · Search vs. Deep Learning',
    category: 'AI & GenAI',
    featured: false,
    description:
      'Live Flask chess arena pitting classical NegaMax search (Alpha-Beta pruning & quiescence) against a Keras MLP evaluating 773-bit board vectors, benchmarking speed and Stockfish-evaluated move accuracy.',
    metric: 'NegaMax: 67% Accurate, 78% Slower than Neural Net',
    tech: ['Python', 'TensorFlow', 'Keras', 'Flask', 'python-chess', 'Stockfish'],
    links: {
      github: 'https://github.com/AIML-Sagnik-Ghosal/NeuralNetVsNegaMax-Webapp',
      demo: 'https://neuralnetvsnegamax-webapp.onrender.com/',
    },
  },
  {
    number: '04',
    title: 'KBC Quiz App',
    subtitle: 'Interactive 16-Level Trivia Web Application',
    category: 'Web & Automation',
    featured: false,
    description:
      'End-to-end Flask quiz game inspired by Kaun Banega Crorepati featuring real-time Trivia API questions, 16 prize tiers, live countdown timer, and 4 lifelines (50:50, Flip, Expert Advice, 2x).',
    metric: '16 Question Levels · 4 Lifelines · Live Render Demo',
    tech: ['Python', 'Flask', 'Trivia API', 'HTML', 'CSS', 'JavaScript'],
    links: {
      github: 'https://github.com/AIML-Sagnik-Ghosal/KBC_GAME',
      demo: 'https://kbc-game-uxm6.onrender.com/',
      template: 'https://aiml-sagnik-ghosal.github.io/KBC_GAME_Interface/',
    },
  },
  {
    number: '05',
    title: 'YouTube Query Automation',
    subtitle: 'Automated Video & Playlist Dataset Extractor',
    category: 'Web & Automation',
    featured: false,
    description:
      'Selenium automation utility that searches YouTube by query topic and exports dual structured CSV datasets containing video lengths, views, upload dates, channel links, and playlist totals/averages.',
    metric: 'Dual Structured CSV Datasets · Automated Scraping',
    tech: ['Python', 'Selenium', 'Pandas', 'CSV'],
    links: {
      github: 'https://github.com/AIML-Sagnik-Ghosal/YouTube_Query_Automation',
    },
  },
];

export const MORE_GITHUB_REPOS = [
  {
    name: 'Distance_From_Camera',
    language: 'Python',
    description: 'Computer vision script estimating face distance from camera using a reference image.',
    url: 'https://github.com/AIML-Sagnik-Ghosal/Distance_From_Camera',
  },
  {
    name: 'Upskill_Vision',
    language: 'HTML / Flask',
    description: 'Course creation and learning management platform built during Infosys Springboard internship.',
    url: 'https://github.com/AIML-Sagnik-Ghosal/Upskill_Vision',
  },
  {
    name: 'TechSaksham',
    language: 'Python',
    description: 'Shopping trend analysis and visualization repository for AICTE TechSaksham internship.',
    url: 'https://github.com/AIML-Sagnik-Ghosal/TechSaksham',
  },
  {
    name: 'TutoSearch',
    language: 'HTML / CSS',
    description: 'Find Your Perfect Tutor — responsive frontend discovery interface.',
    url: 'https://github.com/AIML-Sagnik-Ghosal/TutoSearch',
  },
  {
    name: 'NeuralNetVsNegaMax',
    language: 'Python',
    description: 'Core Python experimental comparison of Neural Network vs NegaMax chess engines.',
    url: 'https://github.com/AIML-Sagnik-Ghosal/NeuralNetVsNegaMax',
  },
  {
    name: 'Wikipedia-Scraper',
    language: 'Python',
    description: 'Requests & BeautifulSoup scraper extracting structured Wikipedia article summaries.',
    url: 'https://github.com/AIML-Sagnik-Ghosal/Wikipedia-Scraper',
  },
  {
    name: 'Python-Tic-Tac-Toe',
    language: 'Python',
    description: 'Desktop Tic-Tac-Toe combining Tkinter controls with Turtle graphics gameplay.',
    url: 'https://github.com/AIML-Sagnik-Ghosal/Python-Tic-Tac-Toe',
  },
  {
    name: 'Zeotap',
    language: 'Jupyter Notebook',
    description: 'Data science & exploratory analytics assignment submission.',
    url: 'https://github.com/AIML-Sagnik-Ghosal/Zeotap',
  },
];

export const SKILL_GROUPS = [
  {
    title: 'Languages',
    accent: 'emerald',
    items: ['Python', 'MySQL', 'Java', 'C / C++'],
  },
  {
    title: 'Data & Cloud Engineering',
    accent: 'cyan',
    items: [
      'Snowflake',
      'Alation',
      'Apache Airflow',
      'Astronomer',
      'Talend',
      'Manta',
      'Power BI',
      'SQL',
      'ETL',
      'Excel',
    ],
  },
  {
    title: 'AI / ML & GenAI',
    accent: 'emerald',
    items: [
      'TensorFlow',
      'Keras',
      'PyTorch',
      'Scikit-Learn',
      'NumPy',
      'Pandas',
      'LangChain',
      'ChromaDB',
      'Qwen2.5',
      'OpenCV',
      'FaceMesh',
      'NLTK',
      'GenAI',
    ],
  },
  {
    title: 'Web, Automation & Testing',
    accent: 'cyan',
    items: [
      'React',
      'Flask',
      'Django',
      'HTML / CSS / JS',
      'Selenium',
      'Playwright',
      'Pytest',
      'Requests',
      'Postman',
      'Unit Testing',
      'Git',
      'GitLab',
    ],
  },
];

export const EDUCATION = [
  {
    degree: 'B.Tech in Artificial Intelligence & Machine Learning (AIML)',
    institution: 'STCET',
    period: '2021 – 2025',
    score: 'CGPA 8.22',
    primary: true,
  },
  {
    degree: 'Class XII (WBCHSE)',
    institution: 'BNNV',
    period: '2021',
    score: '85.83%',
    primary: false,
  },
  {
    degree: 'Class X (WBBSE)',
    institution: 'BNNV',
    period: '2019',
    score: '82.3%',
    primary: false,
  },
];

export const ACHIEVEMENTS = [
  {
    title: 'Published Paper at ICIIP 2025',
    description:
      'International Conference on Image Information Processing — "Facial Animation through Delaunay Triangulation and Affine Transformations".',
    badge: 'Research Paper',
    href: 'https://lnkd.in/gA72itG6',
    linkLabel: 'View Paper',
  },
  {
    title: 'GATE DA AIR 2892 & GATE CS AIR 8211',
    description:
      'Qualified both GATE Data Science & Artificial Intelligence and Computer Science, demonstrating strong CS and ML fundamentals.',
    badge: 'National Exam',
    href: 'https://drive.google.com/file/d/1lMjNLXQTlOex8TMXYsJMO6DeMv2n_ll8/view?usp=sharing',
    linkLabel: 'Certificate',
  },
  {
    title: 'Competitive Coding & SQL Problem Solving',
    description:
      '3-Star (1604) rating on CodeChef, 200+ coding questions and 50+ MySQL problems solved on LeetCode.',
    badge: '1604 Rating',
    href: 'https://leetcode.com/u/sghosal2903/',
    linkLabel: 'LeetCode',
  },
  {
    title: '3rd Place — "Codigo" Coding Competition',
    description:
      'Secured 3rd place with team in the college-level Codigo competitive programming contest.',
    badge: '3rd Place',
  },
];
