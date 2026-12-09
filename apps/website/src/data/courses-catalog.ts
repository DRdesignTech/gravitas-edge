import { getCourseSearchUrl } from '@/lib/brand';

export type CourseCategory =
  | 'Leadership & Strategy'
  | 'AI, Data & Engineering'
  | 'Finance, FinTech & Risk'
  | 'Product & Operations'
  | 'Cloud & Cybersecurity'
  | 'Growth, Sales & People';

export type CourseLevel = 'Early Career' | 'Management' | 'Leadership' | 'Executive';

export type CourseFormat = 'Certificate' | 'Specialization' | 'Executive Program';

export type CourseProvider = 'Coursera' | 'edX' | 'Microsoft Learn';

export interface CourseSectionMeta {
  slug: string;
  category: CourseCategory;
  eyebrow: string;
  subtitle: string;
  exploreUrl: string;
}

export interface CatalogCourse {
  id: string;
  title: string;
  category: CourseCategory;
  provider: CourseProvider;
  partner: string;
  level: CourseLevel;
  format: CourseFormat;
  duration: string;
  description: string;
  skills: string[];
  image: string;
  courseUrl: string;
  featured?: boolean;
}

export const COURSE_SECTIONS: CourseSectionMeta[] = [
  {
    slug: 'leadership-strategy',
    category: 'Leadership & Strategy',
    eyebrow: 'Track 01 · Boardroom & General Management',
    subtitle:
      'Competitive positioning, executive governance, C-suite negotiation, and enterprise transformation.',
    exploreUrl: getCourseSearchUrl('Executive Strategy and Leadership'),
  },
  {
    slug: 'ai-data-engineering',
    category: 'AI, Data & Engineering',
    eyebrow: 'Track 02 · Artificial Intelligence & Software',
    subtitle:
      'Generative AI adoption, machine learning foundations, distributed systems, and data analytics.',
    exploreUrl: getCourseSearchUrl('Artificial Intelligence and Machine Learning'),
  },
  {
    slug: 'finance-fintech-risk',
    category: 'Finance, FinTech & Risk',
    eyebrow: 'Track 03 · Capital Markets & Regulatory Strategy',
    subtitle:
      'Private equity valuation, institutional finance, FinTech governance, and corporate valuation.',
    exploreUrl: getCourseSearchUrl('Corporate Finance and FinTech'),
  },
  {
    slug: 'product-operations',
    category: 'Product & Operations',
    eyebrow: 'Track 04 · Global Supply Chain & Delivery',
    subtitle:
      'Product discovery, Lean Six Sigma, international logistics corridors, and program leadership.',
    exploreUrl: getCourseSearchUrl('Product Management and Global Operations'),
  },
  {
    slug: 'cloud-cybersecurity',
    category: 'Cloud & Cybersecurity',
    eyebrow: 'Track 05 · Cloud Architecture & Zero Trust',
    subtitle:
      'Multi-region AWS and Azure architecture, Kubernetes orchestration, and enterprise security GRC.',
    exploreUrl: getCourseSearchUrl('Cloud Architecture and Cybersecurity'),
  },
  {
    slug: 'growth-sales-people',
    category: 'Growth, Sales & People',
    eyebrow: 'Track 06 · Commercial Growth & Talent',
    subtitle:
      'B2B enterprise revenue pipelines, global marketing strategy, and board-level people analytics.',
    exploreUrl: getCourseSearchUrl('Enterprise Sales Marketing and People Analytics'),
  },
];

export const COURSE_CATEGORIES: CourseCategory[] = COURSE_SECTIONS.map((s) => s.category);

export const COURSE_LEVELS: CourseLevel[] = [
  'Early Career',
  'Management',
  'Leadership',
  'Executive',
];

export const COURSE_FORMATS: CourseFormat[] = [
  'Certificate',
  'Specialization',
  'Executive Program',
];

export const COURSE_PROVIDERS: CourseProvider[] = ['Coursera', 'edX', 'Microsoft Learn'];

export const COURSES_CATALOG: CatalogCourse[] = [
  // 1. Leadership & Strategy
  {
    id: 'exec-strategy-governance',
    title: 'Executive Strategy & Corporate Governance',
    category: 'Leadership & Strategy',
    provider: 'Coursera',
    partner: 'Wharton / University of Pennsylvania',
    level: 'Executive',
    format: 'Executive Program',
    duration: '6 Weeks · Self-paced',
    description:
      'Master competitive positioning, board-level governance, capital allocation, and enterprise growth frameworks for senior mandates.',
    skills: ['Corporate Strategy', 'Board Governance', 'M&A Readiness'],
    image: 'https://api.openverse.org/v1/images/36f3a254-dd78-4717-b369-5d1cce12478e/thumb/',
    courseUrl: getCourseSearchUrl('Executive Strategy and Corporate Governance'),
    featured: true,
  },
  {
    id: 'strategic-negotiation-influence',
    title: 'Strategic Negotiation & Stakeholder Influence',
    category: 'Leadership & Strategy',
    provider: 'Coursera',
    partner: 'Yale University',
    level: 'Leadership',
    format: 'Specialization',
    duration: '4 Weeks · Self-paced',
    description:
      'Build principled negotiation playbooks for C-suite alignment, high-value commercial deals, and cross-border partnerships.',
    skills: ['Executive Negotiation', 'Stakeholder Influence', 'Deal Structuring'],
    image: 'https://api.openverse.org/v1/images/bb643f94-5526-45da-b97e-ccde00717948/thumb/',
    courseUrl: getCourseSearchUrl('Introduction to Negotiation Yale'),
  },
  {
    id: 'digital-disruption-strategy',
    title: 'Strategy in the Age of Digital Disruption',
    category: 'Leadership & Strategy',
    provider: 'Coursera',
    partner: 'INSEAD',
    level: 'Executive',
    format: 'Executive Program',
    duration: '5 Weeks · Self-paced',
    description:
      'Lead large-scale business model transformation, platform ecosystems, and international market expansion across global regions.',
    skills: ['Digital Transformation', 'Platform Strategy', 'Change Leadership'],
    image: 'https://api.openverse.org/v1/images/2de463a4-2056-4cc0-b8b2-2787ef545ab2/thumb/',
    courseUrl: getCourseSearchUrl('Strategy in the Age of Digital Disruption INSEAD'),
  },
  // {
  //   id: 'organizational-leadership',
  //   title: 'Organizational Leadership & High-Performance Teams',
  //   category: 'Leadership & Strategy',
  //   provider: 'Coursera',
  //   partner: 'Northwestern University',
  //   level: 'Management',
  //   format: 'Specialization',
  //   duration: '8 Weeks · Self-paced',
  //   description:
  //     'Strengthen cross-functional team leadership, decision clarity, coaching culture, and crisis communication.',
  //   skills: ['People Leadership', 'Org Design', 'Executive Communication'],
  //   image: 'https://api.openverse.org/v1/images/47c7a8d3-dbb8-445a-91c2-2703fe4bb2c7/thumb/',
  //   courseUrl: getCourseSearchUrl('Organizational Leadership Northwestern'),
  // },

  // 2. AI, Data & Engineering
  {
    id: 'generative-ai-for-everyone',
    title: 'Generative AI for Leaders & Decision Makers',
    category: 'AI, Data & Engineering',
    provider: 'Coursera',
    partner: 'DeepLearning.AI',
    level: 'Leadership',
    format: 'Certificate',
    duration: '3 Weeks · Self-paced',
    description:
      'Understand LLM capabilities, enterprise AI adoption ROI, build-vs-buy workflows, and responsible AI governance without deep coding.',
    skills: ['Generative AI', 'AI Strategy', 'Enterprise Adoption'],
    image: 'https://api.openverse.org/v1/images/af80e8ad-f82e-4e72-8580-1d3c8c974c66/thumb/',
    courseUrl: getCourseSearchUrl('Generative AI for Everyone DeepLearning.AI'),
    featured: true,
  },
  {
    id: 'machine-learning-specialization',
    title: 'Machine Learning & Applied AI Specialization',
    category: 'AI, Data & Engineering',
    provider: 'Coursera',
    partner: 'Stanford University & DeepLearning.AI',
    level: 'Management',
    format: 'Specialization',
    duration: '10 Weeks · Self-paced',
    description:
      'Hands-on foundation in supervised learning, neural networks, recommender systems, and production ML engineering workflows.',
    skills: ['Machine Learning', 'Python', 'Neural Networks'],
    image: 'https://api.openverse.org/v1/images/a4d252c0-c7ab-4400-9b78-7c4466f01c4e/thumb/',
    courseUrl: getCourseSearchUrl('Machine Learning Specialization Andrew Ng'),
  },
  {
    id: 'google-data-analytics',
    title: 'Data Analytics & Business Intelligence Certificate',
    category: 'AI, Data & Engineering',
    provider: 'Coursera',
    partner: 'Google',
    level: 'Early Career',
    format: 'Certificate',
    duration: '6 Months · Self-paced',
    description:
      'Practical training in SQL, spreadsheets, Looker/Tableau dashboards, and structured business problem solving.',
    skills: ['SQL', 'Data Visualization', 'Business Analytics'],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Infruid%27s_Self-Service_BI_Tool_Dashboard.jpg/960px-Infruid%27s_Self-Service_BI_Tool_Dashboard.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
    courseUrl: getCourseSearchUrl('Google Data Analytics Professional Certificate'),
  },
  // {
  //   id: 'ai-product-management',
  //   title: 'AI Product Management Specialization',
  //   category: 'AI, Data & Engineering',
  //   provider: 'Coursera',
  //   partner: 'Duke University',
  //   level: 'Management',
  //   format: 'Specialization',
  //   duration: '12 Weeks · Self-paced',
  //   description:
  //     'Design human-centered machine learning products, evaluate model metrics, and align data science teams with commercial KPIs.',
  //   skills: ['AI Product', 'Model Evaluation', 'Product Lifecycle'],
  //   image:
  //     'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Simple-kanban-board-.jpg/960px-Simple-kanban-board-.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  //   courseUrl: getCourseSearchUrl('AI Product Management Duke University'),
  // },
  // {
  //   id: 'software-architecture-distributed',
  //   title: 'Enterprise Software & Distributed Systems Architecture',
  //   category: 'AI, Data & Engineering',
  //   provider: 'Coursera',
  //   partner: 'University of Alberta',
  //   level: 'Leadership',
  //   format: 'Specialization',
  //   duration: '8 Weeks · Self-paced',
  //   description:
  //     'Design resilient microservices, clean architectural patterns, and high-throughput backend systems at scale.',
  //   skills: ['System Design', 'Microservices', 'Architecture Patterns'],
  //   image: 'https://api.openverse.org/v1/images/f628df35-94f6-4b47-ab47-ff71d069c220/thumb/',
  //   courseUrl: getCourseSearchUrl('Software Architecture University of Alberta'),
  // },

  // 3. Finance, FinTech & Risk
  {
    id: 'financial-markets-yale',
    title: 'Financial Markets & Institutional Capital Strategy',
    category: 'Finance, FinTech & Risk',
    provider: 'Coursera',
    partner: 'Yale University',
    level: 'Management',
    format: 'Certificate',
    duration: '7 Weeks · Self-paced',
    description:
      'Deep dive into risk management, behavioral finance, corporate banking, debt/equity instruments, and regulatory frameworks.',
    skills: ['Risk Management', 'Capital Markets', 'Corporate Finance'],
    image: 'https://api.openverse.org/v1/images/ca462ca5-2efe-4706-ab9d-9d76d485889e/thumb/',
    courseUrl: getCourseSearchUrl('Financial Markets Yale University'),
  },
  {
    id: 'pe-vc-valuation',
    title: 'Private Equity, Venture Capital & Valuation',
    category: 'Finance, FinTech & Risk',
    provider: 'Coursera',
    partner: 'Università Bocconi',
    level: 'Leadership',
    format: 'Certificate',
    duration: '5 Weeks · Self-paced',
    description:
      'Evaluate buyouts, term sheets, startup capital structures, IRR modeling, and institutional investment exits.',
    skills: ['Private Equity', 'Venture Capital', 'Financial Modeling'],
    image: 'https://api.openverse.org/v1/images/52a6fc7b-bce9-43dc-9e8b-19ff9af6b27b/thumb/',
    courseUrl: getCourseSearchUrl('Private Equity and Venture Capital Bocconi'),
    featured: true,
  },
  {
    id: 'fintech-law-compliance',
    title: 'FinTech Risk, Governance & Regulatory Compliance',
    category: 'Finance, FinTech & Risk',
    provider: 'Coursera',
    partner: 'University of Pennsylvania',
    level: 'Leadership',
    format: 'Specialization',
    duration: '6 Weeks · Self-paced',
    description:
      'Navigate global AML, open banking, digital payments, licensing, and AI compliance across EMEA, APAC, and North America.',
    skills: ['FinTech Compliance', 'Risk Governance', 'Digital Payments'],
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Mobile_payment_02.JPG/960px-Mobile_payment_02.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
    courseUrl: getCourseSearchUrl('FinTech Wharton University of Pennsylvania'),
  },
  // {
  //   id: 'corporate-finance-mitx',
  //   title: 'Corporate Finance & Quantitative Valuation Foundations',
  //   category: 'Finance, FinTech & Risk',
  //   provider: 'edX',
  //   partner: 'MITx / ColumbiaX',
  //   level: 'Early Career',
  //   format: 'Certificate',
  //   duration: '8 Weeks · Self-paced',
  //   description:
  //     'Master DCF modeling, WACC, working capital efficiency, and capital budgeting fundamentals for finance analysts.',
  //   skills: ['DCF Valuation', 'Capital Budgeting', 'Financial Statements'],
  //   image:
  //     'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Financial_Crises_Gantt_Chart.jpg/960px-Financial_Crises_Gantt_Chart.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail',
  //   courseUrl: 'https://www.edx.org/learn/corporate-finance',
  // },

  // 4. Product, Operations & Supply Chain
  {
    id: 'digital-product-management',
    title: 'Digital Product Management: Strategy to Scale',
    category: 'Product & Operations',
    provider: 'Coursera',
    partner: 'University of Virginia Darden',
    level: 'Management',
    format: 'Specialization',
    duration: '8 Weeks · Self-paced',
    description:
      'Lead modern product discovery, hypothesis-driven roadmaps, agile delivery, and cross-functional GTM execution.',
    skills: ['Product Strategy', 'Agile Delivery', 'User Discovery'],
    image: 'https://api.openverse.org/v1/images/13c4c46b-855d-42e5-b439-ea2bfe1b11b5/thumb/',
    courseUrl: getCourseSearchUrl('Digital Product Management UVA Darden'),
  },
  {
    id: 'global-supply-chain-ops',
    title: 'Global Supply Chain & Maritime Logistics Excellence',
    category: 'Product & Operations',
    provider: 'Coursera',
    partner: 'Rutgers University',
    level: 'Leadership',
    format: 'Specialization',
    duration: '10 Weeks · Self-paced',
    description:
      'Optimize procurement networks, inventory resilience, international freight corridors, and S&OP forecasting.',
    skills: ['Supply Chain', 'Procurement', 'Logistics Operations'],
    image: 'https://api.openverse.org/v1/images/c18d6e9d-a5f4-4172-ba8c-351b240ba1a9/thumb/',
    courseUrl: getCourseSearchUrl('Supply Chain Management Rutgers'),
  },
  {
    id: 'six-sigma-black-belt',
    title: 'Lean Six Sigma Black Belt & Operational Excellence',
    category: 'Product & Operations',
    provider: 'Coursera',
    partner: 'University System of Georgia',
    level: 'Management',
    format: 'Specialization',
    duration: '8 Weeks · Self-paced',
    description:
      'Apply DMAIC statistical quality control, process capability analysis, and enterprise cost-reduction methodologies.',
    skills: ['Six Sigma', 'Process Optimization', 'Operations Quality'],
    image: 'https://api.openverse.org/v1/images/76d34fd3-9147-4d0a-a80f-8681abbacd87/thumb/',
    courseUrl: getCourseSearchUrl('Six Sigma Black Belt University System of Georgia'),
  },
  // {
  //   id: 'pmp-project-management',
  //   title: 'Project Management & Portfolio Delivery (PMP Track)',
  //   category: 'Product & Operations',
  //   provider: 'Coursera',
  //   partner: 'Google / UC Irvine',
  //   level: 'Early Career',
  //   format: 'Certificate',
  //   duration: '12 Weeks · Self-paced',
  //   description:
  //     'Build structured program scheduling, budgeting, stakeholder risk plans, and hybrid Agile/Waterfall delivery habits.',
  //   skills: ['Program Delivery', 'Risk Planning', 'Agile & Scrum'],
  //   image: 'https://api.openverse.org/v1/images/6713488b-d9e5-43a9-98e3-2753b73f5f7d/thumb/',
  //   courseUrl: getCourseSearchUrl('Google Project Management Professional Certificate'),
  // },

  // 5. Cloud & Cybersecurity
  {
    id: 'aws-solutions-architect',
    title: 'AWS Cloud Solutions Architecture Track',
    category: 'Cloud & Cybersecurity',
    provider: 'Coursera',
    partner: 'Amazon Web Services (AWS)',
    level: 'Management',
    format: 'Specialization',
    duration: '6 Weeks · Self-paced',
    description:
      'Architect multi-region, fault-tolerant AWS workloads covering IAM security, networking, serverless, and cost optimization.',
    skills: ['AWS Architecture', 'Cloud Security', 'Distributed Cloud'],
    image: 'https://api.openverse.org/v1/images/a1b5e569-1d33-40a5-ab32-bb910309f574/thumb/',
    courseUrl: getCourseSearchUrl('AWS Cloud Solutions Architect'),
    featured: true,
  },
  {
    id: 'cybersecurity-enterprise-grc',
    title: 'Cybersecurity Operations, Threat Defense & GRC',
    category: 'Cloud & Cybersecurity',
    provider: 'Coursera',
    partner: 'Google',
    level: 'Early Career',
    format: 'Certificate',
    duration: '16 Weeks · Self-paced',
    description:
      'Develop hands-on proficiency in SIEM monitoring, Zero Trust networking, Linux security, incident response, and compliance audits.',
    skills: ['Cybersecurity', 'Zero Trust', 'Incident Response'],
    image: 'https://api.openverse.org/v1/images/72c28856-ef36-46b5-8fb1-70a6a32f2ced/thumb/',
    courseUrl: getCourseSearchUrl('Google Cybersecurity Professional Certificate'),
  },
  {
    id: 'azure-solutions-architect',
    title: 'Microsoft Azure Solutions Architect Expert Learning Path',
    category: 'Cloud & Cybersecurity',
    provider: 'Microsoft Learn',
    partner: 'Microsoft',
    level: 'Leadership',
    format: 'Certificate',
    duration: 'Self-paced · Official Track',
    description:
      'Design hybrid Azure governance, identity infrastructure, data storage, and business continuity architectures.',
    skills: ['Microsoft Azure', 'Cloud Governance', 'Identity & IAM'],
    image: 'https://api.openverse.org/v1/images/e0263edd-48b0-46f1-9ee5-ae12fc75c723/thumb/',
    courseUrl:
      'https://learn.microsoft.com/en-us/credentials/certifications/azure-solutions-architect/',
  },
  // {
  //   id: 'kubernetes-cloud-native',
  //   title: 'Kubernetes & Cloud-Native Platform Engineering',
  //   category: 'Cloud & Cybersecurity',
  //   provider: 'edX',
  //   partner: 'Linux Foundation',
  //   level: 'Management',
  //   format: 'Certificate',
  //   duration: '8 Weeks · Self-paced',
  //   description:
  //     'Operate production container orchestration clusters, service meshes, GitOps pipelines, and observability stacks.',
  //   skills: ['Kubernetes', 'DevOps', 'Cloud Native'],
  //   image:
  //     'https://upload.wikimedia.org/wikipedia/commons/e/e7/Graphite_%28log_monitoring_software%29.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled',
  //   courseUrl: 'https://www.edx.org/learn/kubernetes',
  // },

  // 6. Growth, Sales & People
  {
    id: 'b2b-enterprise-sales',
    title: 'B2B Enterprise Sales & Strategic Account Growth',
    category: 'Growth, Sales & People',
    provider: 'Coursera',
    partner: 'Northwestern University / HubSpot',
    level: 'Management',
    format: 'Specialization',
    duration: '6 Weeks · Self-paced',
    description:
      'Structure complex enterprise pipelines, executive buyer committees, revenue forecasting, and strategic renewals.',
    skills: ['Enterprise Sales', 'Key Accounts', 'Revenue Strategy'],
    image: 'https://api.openverse.org/v1/images/40b44ab7-2293-4ac7-968a-07ba1fcdd02c/thumb/',
    courseUrl: getCourseSearchUrl('B2B Sales Strategy'),
  },
  {
    id: 'global-marketing-brand',
    title: 'Global Marketing Strategy & Brand Leadership',
    category: 'Growth, Sales & People',
    provider: 'Coursera',
    partner: 'IE Business School',
    level: 'Leadership',
    format: 'Specialization',
    duration: '6 Weeks · Self-paced',
    description:
      'Drive multi-market demand generation, brand equity, pricing strategy, and omnichannel acquisition at scale.',
    skills: ['Brand Strategy', 'Growth Marketing', 'Market Expansion'],
    image: 'https://api.openverse.org/v1/images/4aa3593b-7cf0-41eb-a255-9e71c79d2916/thumb/',
    courseUrl: getCourseSearchUrl('Marketing Strategy IE Business School'),
  },
  {
    id: 'strategic-hr-people-analytics',
    title: 'Strategic HR Leadership & People Analytics',
    category: 'Growth, Sales & People',
    provider: 'Coursera',
    partner: 'Wharton / University of Minnesota',
    level: 'Executive',
    format: 'Specialization',
    duration: '5 Weeks · Self-paced',
    description:
      'Use workforce metrics, executive compensation design, and talent retention analytics to guide board-level HR decisions.',
    skills: ['People Analytics', 'Talent Strategy', 'Executive HR'],
    image: 'https://api.openverse.org/v1/images/5593afd5-233c-4ade-8a95-3b8bc921dfb6/thumb/',
    courseUrl: getCourseSearchUrl('Wharton People Analytics'),
  },
];
