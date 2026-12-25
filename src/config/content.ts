/**
 * All portfolio copy, links, projects, certifications, experience, and intro snippets.
 * Zero placeholders, zero phone number, zero invented facts.
 */

export type CertFilter = 'All' | 'AWS' | 'Oracle' | 'SAP' | 'Cisco' | 'NPTEL';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  period: string;
  summary: string;
  tags: string[];
  accent: 'saffron' | 'ember' | 'leaf' | 'ivory';
  snippet: string[];
}

export interface SkillGroup {
  number: string;
  category: string;
  items: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  filterKey: Exclude<CertFilter, 'All'>;
  date: string;
  url: string;
  accent: 'saffron' | 'ember' | 'leaf';
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  summary: string;
}

export const SITE_CONTENT = {
  name: 'Achintya Dwivedi',
  firstName: 'ACHINTYA',
  lastName: 'DWIVEDI',
  subtitle: 'Software Engineering and Cloud Tech',
  hometown: 'Prayagraj, UP',
  cgpa: 8.99,
  cgpaLabel: '8.99',
  graduationYear: '2027',
  degreeLine: 'B.Tech CSE (Cloud Computing), SRMIST Kattankulathur, 2023-2027.',

  nav: [
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Projects', href: '#projects' },
    { label: 'Contact', href: '#contact' },
  ],

  hero: {
    topLeft: 'From Prayagraj, UP',
    topRight: 'CGPA 8.99 · Class of 2027',
    ctaLabel: 'Contact me',
    ctaHref: '#contact',
    photoAlt: 'Portrait of Achintya Dwivedi',
    photoSrc: '/achintya-cutout.png',
  },

  marqueeTech: [
    'AWS',
    'Oracle Cloud',
    'C++',
    'Python',
    'React',
    'Next.js',
    'TypeScript',
    'FastAPI',
    'PostgreSQL',
    'Supabase',
    'PySpark',
    'XGBoost',
    'Docker',
    'CI/CD',
  ],

  scrollTilesTop: [
    { label: 'C++ BINARY SEARCH', code: 'int mid = l + (r - l) / 2;\nif (a[mid] == x) return mid;', accent: 'saffron' as const },
    { label: 'AWS & ORACLE CLOUD', code: 'aws s3 ls\noci compute instance list', accent: 'leaf' as const },
    { label: 'FASTAPI ROUTE', code: '@app.post("/predict")\nasync def predict(x: Data):', accent: 'ivory' as const },
    { label: 'REACT & NEXT.JS', code: 'const [ok, setOk] =\n  useState<boolean>(true)', accent: 'ember' as const },
    { label: 'PYSPARK PIPELINE', code: 'df = spark.read\n  .format("image").load(p)', accent: 'leaf' as const },
  ],

  scrollTilesBottom: [
    { label: 'NEUROTWIN', code: 'cognitive readiness\n& burnout indicators', accent: 'saffron' as const },
    { label: 'FEEDIFY', code: '14 Indian cities\nR² 0.849 · 50,033 donors', accent: 'ember' as const },
    { label: 'ORAL CANCER ML', code: '750 medical images\nPySpark · XGBoost', accent: 'ivory' as const },
    { label: 'LIBRADESK', code: 'normalised MySQL schema\ntriggers & procedures', accent: 'leaf' as const },
    { label: 'CLOUD STACK', code: 'AWS · OCI · Docker\nLinux · Vercel · CI/CD', accent: 'saffron' as const },
  ],

  about: {
    heading: 'ABOUT ME',
    statement:
      'I engineer for the cloud, think like a product owner and let the data argue. Certified across AWS and Oracle Cloud, with an 8.99 CGPA and a habit of turning ideas into working systems.',
    degreeLine: 'B.Tech CSE (Cloud Computing), SRMIST Kattankulathur, 2023-2027.',
    floatingTokens: ['{ }', '</>', '0', '1', 'cloud'],
    stats: [
      { value: 'Prayagraj, UP', label: 'Hometown', type: 'text' as const },
      { value: '8.99', label: 'CGPA out of 10', type: 'cgpa' as const },
      { value: '2027', label: 'Graduating', type: 'text' as const },
    ],
  },

  skills: {
    heading: 'SKILLS',
    intro: 'Cloud infrastructure, full-stack engineering, data/AI pipelines, and product execution.',
    groups: [
      {
        number: '01',
        category: 'Cloud',
        items: ['AWS', 'OCI', 'Docker', 'Linux', 'Vercel', 'CI/CD'],
      },
      {
        number: '02',
        category: 'Development',
        items: [
          'Python',
          'C++',
          'Java',
          'C',
          'JavaScript',
          'TypeScript',
          'React',
          'Next.js',
          'FastAPI',
          'Flask',
          'Node.js',
          'Spring Boot',
          'Tailwind CSS',
        ],
      },
      {
        number: '03',
        category: 'Data and AI',
        items: [
          'SQL',
          'PostgreSQL',
          'MySQL',
          'Supabase',
          'PySpark',
          'Hadoop',
          'Scikit-learn',
          'XGBoost',
          'TensorFlow',
          'Pandas',
          'NumPy',
          'Power BI',
          'Tableau',
        ],
      },
      {
        number: '04',
        category: 'Product',
        items: [
          'Roadmapping',
          'Backlog Management',
          'Prioritisation',
          'User Stories',
          'Agile',
        ],
      },
    ] satisfies SkillGroup[],
  },

  projects: {
    heading: 'PROJECTS',
    subheading: 'Four builds across cloud, data, distributed ML, and database engineering.',
    items: [
      {
        id: 'neurotwin',
        index: '01',
        title: 'NeuroTwin',
        period: 'Jan-Apr 2026',
        summary:
          'Predictive student productivity platform using a Digital Twin model of cognitive readiness, lifestyle patterns and burnout indicators.',
        tags: ['Next.js', 'TypeScript', 'Python', 'Supabase', 'PostgreSQL', 'REST APIs'],
        accent: 'saffron',
        snippet: [
          '// digital twin readiness state',
          'export interface TwinSnapshot {',
          '  cognitiveReadiness: number;',
          '  burnoutIndicator: number;',
          '}',
        ],
      },
      {
        id: 'feedify',
        index: '02',
        title: 'Feedify',
        period: 'Jan-May 2026',
        summary:
          'AI-driven food redistribution across 14 Indian cities. 50,033 donor records, 500 NGO profiles, surplus forecasting at R² 0.849, and 17.3% lower Gini inequality than random allocation in 200 simulated events.',
        tags: ['Python', 'Gradient Boosting', 'Random Forest', 'K-Means', 'PostgreSQL', 'GeoJSON'],
        accent: 'ember',
        snippet: [
          '// 14 cities · 50,033 donors · 500 NGOs',
          'forecast_r2 = 0.849',
          'gini_reduction = 0.173  # 200 simulated events',
          'allocate_surplus(donors, ngos, clusters)',
        ],
      },
      {
        id: 'oral-cancer',
        index: '03',
        title: 'Early Detection of Oral Cancer',
        period: 'Sep-Oct 2025',
        summary:
          'Distributed pipeline on 750 medical images, comparing Random Forest, SVM, Logistic Regression and XGBoost.',
        tags: ['PySpark', 'Python', 'Scikit-learn'],
        accent: 'ivory',
        snippet: [
          '// 750 medical images · distributed compare',
          'models = ["RF", "SVM", "LogReg", "XGBoost"]',
          'results = evaluate_spark(features, models)',
        ],
      },
      {
        id: 'libradesk',
        index: '04',
        title: 'LibraDesk',
        period: 'Jan-Apr 2025',
        summary:
          'Library operations system on a normalised database with triggers and stored procedures.',
        tags: ['MySQL', 'Python'],
        accent: 'leaf',
        snippet: [
          '// normalised schema with trigger',
          'CREATE TRIGGER after_loan_insert',
          'AFTER INSERT ON loans FOR EACH ROW',
          'UPDATE books SET available = available - 1;',
        ],
      },
    ] satisfies ProjectItem[],
  },

  certifications: {
    heading: 'CERTIFICATIONS',
    subheading: 'Click or press Enter on any card to tear it open and verify the credential.',
    filters: ['All', 'AWS', 'Oracle', 'SAP', 'Cisco', 'NPTEL'] as CertFilter[],
    items: [
      {
        id: 'aws-saa',
        title: 'AWS Solutions Architect - Associate',
        issuer: 'Amazon Web Services',
        filterKey: 'AWS',
        date: 'Apr 2026',
        url: 'https://www.credly.com/badges/50002b13-d2da-4fde-b7c6-1b80d7e80d41',
        accent: 'saffron',
      },
      {
        id: 'aws-dva',
        title: 'AWS Developer - Associate',
        issuer: 'Amazon Web Services',
        filterKey: 'AWS',
        date: 'May 2026',
        url: 'https://www.credly.com/badges/f13713ba-7fc8-4fb2-bdf4-3de8a148ffc6',
        accent: 'ember',
      },
      {
        id: 'aws-aip',
        title: 'AWS AI Practitioner',
        issuer: 'Amazon Web Services',
        filterKey: 'AWS',
        date: 'May 2026',
        url: 'https://www.credly.com/badges/62112645-0f87-426b-9a22-524522b79904',
        accent: 'saffron',
      },
      {
        id: 'aws-ccp',
        title: 'AWS Cloud Practitioner',
        issuer: 'Amazon Web Services',
        filterKey: 'AWS',
        date: 'Apr 2026',
        url: 'https://www.credly.com/badges/759012c6-426c-44cb-ac6a-1f64aa660f2a',
        accent: 'leaf',
      },
      {
        id: 'sap-genai',
        title: 'SAP Certified Generative AI Developer',
        issuer: 'SAP',
        filterKey: 'SAP',
        date: 'Mar 2026',
        url: 'https://www.credly.com/badges/169842f9-4b5e-429d-81b1-abff7c343834',
        accent: 'ember',
      },
      {
        id: 'oracle-oci',
        title: 'Oracle Cloud Infrastructure 2025 Foundations Associate',
        issuer: 'Oracle',
        filterKey: 'Oracle',
        date: 'Mar 2026',
        url: 'https://catalog-education.oracle.com/ords/certview/sharebadge?id=E028802888CB67528D20277607F949E68304F1C0E8E86F4FB0EB357A512C2E97',
        accent: 'leaf',
      },
      {
        id: 'cisco-net',
        title: 'Cisco Networking Basics',
        issuer: 'Cisco',
        filterKey: 'Cisco',
        date: 'Nov 2025',
        url: 'https://www.credly.com/badges/f9852840-0ce1-44f6-ad9d-cef6530e2c97',
        accent: 'saffron',
      },
      {
        id: 'nptel-ml',
        title: 'NPTEL Introduction to Machine Learning',
        issuer: 'NPTEL',
        filterKey: 'NPTEL',
        date: 'Sep 2025',
        url: 'https://archive.nptel.ac.in/content/noc/NOC25/SEM2/Ecertificates/106/noc25-cs149/Course/NPTEL25CS149S13330511009178031.pdf',
        accent: 'ember',
      },
      {
        id: 'nptel-cloud',
        title: 'NPTEL Cloud Computing, Elite',
        issuer: 'NPTEL',
        filterKey: 'NPTEL',
        date: 'Apr 2025',
        url: 'https://archive.nptel.ac.in/content/noc/NOC25/SEM1/Ecertificates/106/noc25-cs11/Course/NPTEL25CS11S74330701904228038.pdf',
        accent: 'leaf',
      },
      {
        id: 'nptel-dbms',
        title: 'NPTEL Database Management System',
        issuer: 'NPTEL',
        filterKey: 'NPTEL',
        date: 'Apr 2025',
        url: 'https://archive.nptel.ac.in/content/noc/NOC25/SEM1/Ecertificates/106/noc25-cs18/Course/NPTEL25CS18S54331077101230966.pdf',
        accent: 'saffron',
      },
    ] satisfies CertificationItem[],
  },

  experience: {
    heading: 'EXPERIENCE',
    items: [
      {
        role: 'Software Engineering Trainee',
        organization: 'Samsung Innovation Campus',
        period: 'Jun 2026',
        summary:
          'Three-member Agile capstone team: turned requirements into tasks, debugged, reviewed code, integrated with Git and presented the solution.',
      },
      {
        role: 'Volunteer, Community Connect',
        organization: 'Dr. Shekhar Hospital',
        period: 'Jun-Jul 2025',
        summary:
          'Helped patients and families with registration and navigation, coordinated with staff and supported record keeping.',
      },
    ] satisfies ExperienceItem[],
  },

  contact: {
    heading: "LET'S GET IN TOUCH",
    subcopy: 'Open to software engineering and cloud tech opportunities.',
    email: 'achintyadwivedi09@gmail.com',
    emailHref: 'mailto:achintyadwivedi09@gmail.com',
    linkedinLabel: 'linkedin.com/in/dwivediachintya',
    linkedinUrl: 'https://www.linkedin.com/in/dwivediachintya/',
    githubLabel: 'github.com/achintyadwivedi09',
    githubUrl: 'https://github.com/achintyadwivedi09',
    footerNote: 'Achintya Dwivedi · Prayagraj, UP · SRMIST Kattankulathur · 2023-2027',
  },
} as const;

export const INTRO_CODE_SNIPPETS = {
  fastapi: [
    '# FastAPI route',
    '@app.post("/predict")',
    'async def predict(x: Input):',
    '    res = model.run(x)',
    '    return {"score": res}',
  ],
  cpp: [
    '// C++ binary search',
    'int bsearch(vector<int>& a, int x) {',
    '  int l = 0, r = a.size() - 1;',
    '  while (l <= r) {',
    '    int m = l + (r - l) / 2;',
    '    if (a[m] == x) return m;',
    '    (a[m] < x) ? l = m + 1 : r = m - 1;',
    '  }',
    '  return -1;',
    '}',
  ],
  react: [
    '// React component',
    'export function Node() {',
    '  const [ok, set] = useState(true);',
    '  return <span>{ok}</span>;',
    '}',
  ],
  cloud: [
    '# AWS & Oracle Cloud CLI',
    'aws s3 ls s3://cloud-app',
    'oci compute instance list \\',
    '  --lifecycle-state RUNNING',
  ],
} as const;

export const INTRO_GRAPH_NODES = [
  { id: 'react', label: 'React', rx: -0.17, ry: -0.18 },
  { id: 'nextjs', label: 'Next.js', rx: 0.0, ry: -0.37 },
  { id: 'fastapi', label: 'FastAPI', rx: 0.17, ry: -0.17 },
  { id: 'cpp', label: 'C++', rx: 0.21, ry: 0.02 },
  { id: 'aws', label: 'AWS', rx: 0.15, ry: 0.22 },
  { id: 'oracle', label: 'Oracle Cloud', rx: -0.02, ry: 0.37 },
  { id: 'supabase', label: 'Supabase', rx: -0.18, ry: 0.18 },
] as const;

export const INTRO_GRAPH_EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 0],
  [0, 2],
  [2, 4],
  [6, 5],
];
