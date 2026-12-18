export const profile = {
  name: 'Priyanka Kethireddy',
  first: 'Priyanka',
  last: 'Kethireddy',
  title: 'Data Engineer',
  company: 'Lowcode Labs',
  location: 'Hyderabad, India',
  joined: '27 April 2026',
  linkedin: 'https://www.linkedin.com/in/priyanka-kethireddy-88127927b/',
  email: 'priyankakethireddy32@gmail.com',
  // Phone comes from build-time env vars (see .env.example) so it never lives in the repo.
  phone: (import.meta.env.VITE_CONTACT_PHONE as string | undefined)?.trim() || '',
  summary:
    'I build scalable data engineering solutions and cloud-based data pipelines that transform raw data into analytics-ready insights.',
}

export const roles = ['AWS', 'PySpark', 'Data Lake', 'Cloud Infrastructure']

export const nav = [
  { id: 'top', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'oasis', label: 'OASIS' },
  { id: 'veda', label: 'VEDA' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

export const aboutCards = [
  { k: 'role', title: 'Current role', text: 'Data Engineer at Lowcode Labs, contributing to the OASIS DATALAKE project.' },
  { k: 'cloud', title: 'AWS data engineering', text: 'Data integration and cloud-based data engineering using AWS services, PySpark and Medallion Architecture.' },
  { k: 'code', title: 'Programming foundation', text: 'Python, JavaScript, SQL and PL/SQL, with data analysis in Microsoft Excel.' },
  { k: 'edu', title: 'Computer Science education', text: 'B.Tech in Computer Science and Engineering at Anurag Engineering College, 2020–2024.' },
  { k: 'interest', title: 'What drives me', text: 'Building scalable data pipelines, cloud technologies, and turning raw data into meaningful insights.' },
]

export const journey = [
  { when: '2017–2018', title: 'Z.P.H. School', text: 'Secondary Education · CGPA 8.3' },
  { when: '2018–2020', title: 'Kavitha Junior College', text: 'Telangana State Board of Intermediate Education · 91%' },
  { when: '2020–2024', title: 'Anurag Engineering College', text: 'B.Tech, Computer Science and Engineering · CGPA 7.64' },
  { when: '2023', title: 'DevOps Internship', text: 'Adverse Technologies' },
  { when: '2024', title: 'Python Full Stack Development', text: 'SSIT Institute, Hyderabad' },
  { when: '2025', title: 'Data Analytics and Visualization Job Simulation', text: 'Accenture' },
  { when: '2026 — Present', title: 'Data Engineer, Lowcode Labs', text: 'Joined 27 April 2026', now: true },
]

export type SkillGroup = { name: string; blurb: string; accent: string; span: string; items: string[] }
export const skillGroups: SkillGroup[] = [
  { name: 'AWS Compute & Containers', blurb: 'Containers and serverless compute', accent: '#00e5ff', span: 'lg:col-span-7', items: ['AWS ECS', 'AWS ECR', 'AWS Fargate', 'AWS Lambda', 'Docker'] },
  { name: 'AWS Storage & Databases', blurb: 'Where data lives', accent: '#287bff', span: 'lg:col-span-5', items: ['Amazon S3', 'Amazon RDS', 'Amazon DynamoDB', 'SAP HANA'] },
  { name: 'AWS Data Engineering', blurb: 'ETL, cataloguing and querying', accent: '#a855f7', span: 'lg:col-span-5', items: ['AWS Glue Visual ETL', 'Amazon Athena', 'AWS Glue Crawlers', 'PySpark'] },
  { name: 'AWS Workflow & Messaging', blurb: 'Orchestration and events', accent: '#00e5ff', span: 'lg:col-span-7', items: ['AWS Step Functions', 'Amazon EventBridge', 'Amazon SNS', 'Amazon SQS'] },
  { name: 'Networking & Monitoring', blurb: 'Connectivity and observability', accent: '#287bff', span: 'lg:col-span-4', items: ['Amazon VPC', 'Amazon CloudWatch'] },
  { name: 'AI & Generative AI', blurb: 'Foundation models on AWS', accent: '#ec4899', span: 'lg:col-span-4', items: ['Amazon Bedrock'] },
  { name: 'Programming & Databases', blurb: 'Languages I write in', accent: '#7955ff', span: 'lg:col-span-4', items: ['Python', 'JavaScript', 'SQL', 'PL/SQL'] },
  { name: 'Data Analysis', blurb: 'Reporting and analysis', accent: '#00e5ff', span: 'lg:col-span-4', items: ['Microsoft Excel'] },
  { name: 'Development Tools', blurb: 'Everyday tooling and web', accent: '#a855f7', span: 'lg:col-span-8', items: ['Git', 'GitHub', 'HTML', 'CSS', 'Bootstrap'] },
  { name: 'VEDA Project Infrastructure', blurb: 'Technologies used for VEDA', accent: '#ec4899', span: 'lg:col-span-12', items: ['Route 53', 'CloudFront', 'Application Load Balancer', 'VPC', 'WAF', 'Certificate Manager', 'Docker', 'Amazon ECR', 'ECS Fargate', 'Amazon S3', 'Amazon RDS', 'CloudWatch', 'CloudTrail'] },
]

export const oasisStages = [
  { id: 'source', label: 'LIMS SOURCE', short: 'Source', color: '#4f9bff', text: 'The LIMS data source the pipeline starts from. I handle its handover as part of the data lake implementation.' },
  { id: 'bronze', label: 'BRONZE', short: 'Bronze', color: '#ff9a3c', text: 'Raw data — where incoming source data first lands in the Medallion Architecture.' },
  { id: 'silver', label: 'SILVER', short: 'Silver', color: '#9fd0ff', text: 'Cleaned and transformed data — the layer between raw and curated.' },
  { id: 'gold', label: 'GOLD', short: 'Gold', color: '#ffc94a', text: 'Curated, analytics-ready data — the end of the pipeline.' },
]

export type VedaSvc = { id: string; name: string; group: string; color: string; text: string }
export const vedaServices: VedaSvc[] = [
  { id: 'r53', name: 'Route 53', group: 'Networking', color: '#8b7bff', text: 'DNS service in the VEDA technology list.' },
  { id: 'cf', name: 'CloudFront', group: 'Networking', color: '#7a8cff', text: 'Content distribution service.' },
  { id: 'alb', name: 'Application Load Balancer', group: 'Networking', color: '#38e1ff', text: 'Application Load Balancer for distributing traffic.' },
  { id: 'vpc', name: 'VPC', group: 'Networking', color: '#4f8cff', text: 'Virtual private cloud networking.' },
  { id: 'waf', name: 'WAF', group: 'Security', color: '#ff7ab8', text: 'Web application firewall.' },
  { id: 'acm', name: 'Certificate Manager', group: 'Security', color: '#ff9ad0', text: 'AWS Certificate Manager for TLS certificates.' },
  { id: 'docker', name: 'Docker', group: 'Compute', color: '#38c6ff', text: 'Container packaging.' },
  { id: 'ecr', name: 'Amazon ECR', group: 'Compute', color: '#38e1ff', text: 'Container image registry.' },
  { id: 'ecs', name: 'ECS Fargate', group: 'Compute', color: '#38e1ff', text: 'Serverless container compute.' },
  { id: 's3', name: 'Amazon S3', group: 'Storage', color: '#34e0b0', text: 'Object storage.' },
  { id: 'rds', name: 'Amazon RDS', group: 'Storage', color: '#4f8cff', text: 'Managed relational database.' },
  { id: 'cw', name: 'CloudWatch', group: 'Monitoring', color: '#ffc24a', text: 'Monitoring.' },
  { id: 'ct', name: 'CloudTrail', group: 'Monitoring', color: '#ffc24a', text: 'Auditing of account activity.' },
]

export const vedaSteps = [
  { n: '01', title: 'Create project', text: 'Enter system details and project team information.' },
  { n: '02', title: 'AI validation plan', text: 'AI decides which documents are required based on GAMP5 rules. It supports planning and does not certify compliance.' },
  { n: '03', title: 'Select documents', text: 'Choose from the required document types to generate.' },
  { n: '04', title: 'AI generates documents', text: 'AI writes each section using the prompt, the document template and prior documents.' },
  { n: '05', title: 'Download and deploy', text: 'Generate a DOCX with an audit trail, send it for review, then approve.' },
]

export const flowStages = [
  { id: 'sources', n: '01', label: 'Source Systems', color: '#4f9bff', text: 'Where data originates — databases, applications and other systems.' },
  { id: 'ingestion', n: '02', label: 'Data Ingestion', color: '#38e1ff', text: 'Bringing data from the sources into the platform.' },
  { id: 'processing', n: '03', label: 'Data Processing', color: '#8b7bff', text: 'Transforming and preparing data so it is ready to use.' },
  { id: 'storage', n: '04', label: 'Data Storage', color: '#34e0b0', text: 'Keeping prepared data in structured, durable storage.' },
  { id: 'consumption', n: '05', label: 'Data Consumption', color: '#ffd25a', text: 'Using the data — analysis, reporting and downstream applications.' },
]

export const academic = {
  title: 'Detection of Cyberbullying on Social Media Using Machine Learning',
  description: 'Designed and developed a machine learning-based system to detect cyberbullying by classifying social media comments as harmful or safe.',
  activities: [
    'Performed data preprocessing, tokenization, and TF-IDF text feature extraction to enhance classification accuracy.',
    'Used Python, Logistic Regression, SVM, and Flask for model implementation and prediction testing.',
  ],
  tech: ['Python', 'TF-IDF', 'Logistic Regression', 'SVM', 'Flask'],
}

export const education = [
  { school: 'Anurag Engineering College', detail: 'Bachelor of Technology — Computer Science and Engineering', years: '2020–2024', score: 'CGPA 7.64' },
  { school: 'Kavitha Junior College', detail: 'Telangana State Board of Intermediate Education', years: '2018–2020', score: 'Percentage 91%' },
  { school: 'Z.P.H. School', detail: 'Secondary Education', years: '2017–2018', score: 'CGPA 8.3' },
]

export const certifications = [
  { title: 'DevOps Internship', org: 'Adverse Technologies', period: 'June 2023 – July 2023' },
  { title: 'Python Full Stack Development', org: 'SSIT Institute, Hyderabad', period: 'July 2024 – December 2024' },
  { title: 'Data Analytics and Visualization Job Simulation', org: 'Accenture', period: 'January 2025 – February 2025' },
]
