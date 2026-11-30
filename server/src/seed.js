import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1', '1.0.0.1']);

import 'dotenv/config';
import mongoose from 'mongoose';
import { screeningSchema } from './middleware/validate.js';
import Job from './models/Job.js';
import User from './models/User.js';
import { screeningPools } from './seedScreening.js';

// Screening settings applied to every seeded job.
const SCREENING_PASS_MARK = 60;
const SCREENING_QUESTIONS_PER_APPLICANT = 10;

// Employer accounts the listings are attributed to. Re-running the seed
// deletes and recreates these accounts.
const employers = [
  { name: 'Amara Okafor', email: 'amara.okafor@northwind.example' },
  { name: 'Liam Tremblay', email: 'liam.tremblay@maplehealth.example' },
  { name: 'Sofia Nguyen', email: 'sofia.nguyen@aurorafinancial.example' },
  { name: 'Noah Bennett', email: 'noah.bennett@lakesidemfg.example' },
  { name: 'Priya Sharma', email: 'priya.sharma@brightpath.example' },
];

const jobListings = [
  {
    title: 'Senior Frontend Developer',
    company: 'Northwind Digital',
    location: 'Toronto, ON',
    jobType: 'full-time',
    category: 'Technology',
    salaryMin: 95000,
    salaryMax: 130000,
    description:
      'Build accessible, high-performance web experiences for our flagship recruiting platform using React and TypeScript.',
    requirements: [
      '5+ years of frontend development experience',
      'Strong React, TypeScript and Tailwind CSS skills',
      'Experience with automated testing and CI pipelines',
    ],
  },
  {
    title: 'Backend Engineer (Node.js)',
    company: 'Northwind Digital',
    location: 'Vancouver, BC',
    jobType: 'full-time',
    category: 'Technology',
    salaryMin: 90000,
    salaryMax: 125000,
    description:
      'Design and maintain the REST APIs and data models that power millions of job searches every month.',
    requirements: [
      'Experience with Node.js, Express and MongoDB',
      'Solid understanding of REST API design',
      'Familiarity with Docker and cloud deployment',
    ],
  },
  {
    title: 'Cloud DevOps Engineer',
    company: 'Northern Cloud Systems',
    location: 'Calgary, AB',
    jobType: 'contract',
    category: 'Technology',
    salaryMin: 110000,
    salaryMax: 140000,
    description:
      'Automate our AWS infrastructure and improve deployment reliability for a growing engineering team.',
    requirements: [
      'Hands-on AWS experience (ECS, RDS, CloudWatch)',
      'Strong Terraform and GitHub Actions knowledge',
      'Experience running production Kubernetes workloads',
    ],
  },
  {
    title: 'Data Analyst (Remote)',
    company: 'Maple Metrics',
    location: 'Remote (Canada)',
    jobType: 'remote',
    category: 'Technology',
    salaryMin: 72000,
    salaryMax: 95000,
    description:
      'Turn product and hiring data into dashboards that guide decision-making across the business.',
    requirements: [
      'Strong SQL and Python skills',
      'Experience with a BI tool such as Looker or Power BI',
      'Ability to communicate insights to non-technical stakeholders',
    ],
  },
  {
    title: 'Software Engineering Intern',
    company: 'Northwind Digital',
    location: 'Toronto, ON',
    jobType: 'internship',
    category: 'Technology',
    salaryMin: 42000,
    salaryMax: 52000,
    description:
      'A 12-month paid internship working alongside our platform team on real customer-facing features.',
    requirements: [
      'Currently enrolled in a computer science or engineering program',
      'Familiarity with JavaScript or Python',
      'Curiosity and a willingness to learn',
    ],
  },
  {
    title: 'Registered Nurse',
    company: 'Maple Health Group',
    location: 'Vancouver, BC',
    jobType: 'full-time',
    category: 'Healthcare',
    salaryMin: 78000,
    salaryMax: 98000,
    description:
      'Provide compassionate patient care on a collaborative medical-surgical unit with a strong mentorship culture.',
    requirements: [
      'Current RN registration with BCCNM',
      'BLS certification',
      'Minimum 1 year of acute care experience',
    ],
  },
  {
    title: 'Licensed Practical Nurse',
    company: 'Atlantic Care Homes',
    location: 'Halifax, NS',
    jobType: 'part-time',
    category: 'Healthcare',
    salaryMin: 52000,
    salaryMax: 64000,
    description:
      'Support residents in a long-term care setting with medication administration and daily living assistance.',
    requirements: [
      'Active LPN licence in Nova Scotia',
      'Experience in long-term or geriatric care',
      'Strong documentation and communication skills',
    ],
  },
  {
    title: 'Medical Laboratory Technologist',
    company: 'Toronto General Diagnostics',
    location: 'Toronto, ON',
    jobType: 'full-time',
    category: 'Healthcare',
    salaryMin: 68000,
    salaryMax: 85000,
    description:
      'Perform and validate routine and specialized laboratory testing in a high-volume clinical lab.',
    requirements: [
      'CMLTO registration as a Medical Laboratory Technologist',
      'Experience with haematology and chemistry analysers',
      'Commitment to quality control and safety standards',
    ],
  },
  {
    title: 'Physiotherapist',
    company: 'Rocky Mountain Rehab',
    location: 'Edmonton, AB',
    jobType: 'full-time',
    category: 'Healthcare',
    salaryMin: 75000,
    salaryMax: 92000,
    description:
      'Assess and treat patients recovering from sports injuries and post-surgical rehabilitation.',
    requirements: [
      'MSc in Physical Therapy and registration with Physiotherapy Alberta',
      'Experience in orthopaedic or sports rehabilitation',
      'Excellent patient education skills',
    ],
  },
  {
    title: 'Telehealth Nurse (Contract)',
    company: 'Maple Health Group',
    location: 'Remote (Canada)',
    jobType: 'contract',
    category: 'Healthcare',
    salaryMin: 70000,
    salaryMax: 88000,
    description:
      'Deliver virtual triage and care advice to patients across multiple provinces on a 12-month contract.',
    requirements: [
      'Registered Nurse with provincial licensure',
      'Experience with virtual care platforms',
      'Comfortable working independently',
    ],
  },
  {
    title: 'Financial Analyst',
    company: 'Aurora Financial',
    location: 'Calgary, AB',
    jobType: 'full-time',
    category: 'Finance',
    salaryMin: 78000,
    salaryMax: 98000,
    description:
      'Own monthly reporting, variance analysis and forecasting for our commercial lending division.',
    requirements: [
      'CPA designation or in progress',
      'Advanced Excel and financial modelling skills',
      '3+ years in financial analysis or accounting',
    ],
  },
  {
    title: 'Senior Accountant',
    company: 'Bay Street Accounting',
    location: 'Toronto, ON',
    jobType: 'full-time',
    category: 'Finance',
    salaryMin: 85000,
    salaryMax: 105000,
    description:
      'Manage full-cycle accounting for a portfolio of small business clients and mentor junior staff.',
    requirements: [
      'CPA designation',
      'Experience with QuickBooks or Sage',
      'Strong client relationship management',
    ],
  },
  {
    title: 'Investment Banking Analyst',
    company: 'Dominion Capital Partners',
    location: 'Toronto, ON',
    jobType: 'full-time',
    category: 'Finance',
    salaryMin: 105000,
    salaryMax: 135000,
    description:
      'Support M&A and capital markets transactions with financial modelling and due diligence work.',
    requirements: [
      '1-3 years of investment banking or corporate finance experience',
      'Exceptional financial modelling and valuation skills',
      'Bachelor degree in finance, economics or commerce',
    ],
  },
  {
    title: 'Payroll Specialist',
    company: 'Prairie Payroll Services',
    location: 'Saskatoon, SK',
    jobType: 'contract',
    category: 'Finance',
    salaryMin: 62000,
    salaryMax: 78000,
    description:
      'Run bi-weekly payroll for multiple client companies across Saskatchewan and Alberta.',
    requirements: [
      'PCP certification or equivalent experience',
      'Knowledge of provincial employment standards',
      'High attention to detail with confidential data',
    ],
  },
  {
    title: 'Bookkeeper',
    company: 'Coastline Bookkeeping',
    location: 'Victoria, BC',
    jobType: 'part-time',
    category: 'Finance',
    salaryMin: 48000,
    salaryMax: 58000,
    description:
      'Maintain day-to-day bookkeeping, reconciliations and GST filings for local small businesses.',
    requirements: [
      '2+ years of bookkeeping experience',
      'Proficiency with cloud accounting software',
      'Availability for 20-25 hours per week',
    ],
  },
  {
    title: 'Mechanical Engineer',
    company: 'Lakeside Manufacturing',
    location: 'Mississauga, ON',
    jobType: 'full-time',
    category: 'Engineering',
    salaryMin: 88000,
    salaryMax: 112000,
    description:
      'Design and improve production equipment for a high-volume automotive components facility.',
    requirements: [
      'P.Eng designation or eligibility',
      'Experience with SolidWorks or AutoCAD',
      'Background in manufacturing or automation',
    ],
  },
  {
    title: 'Civil Engineer (Infrastructure)',
    company: 'Northern Infrastructure Group',
    location: 'Calgary, AB',
    jobType: 'full-time',
    category: 'Engineering',
    salaryMin: 92000,
    salaryMax: 118000,
    description:
      'Lead design work on municipal road, water and drainage infrastructure projects.',
    requirements: [
      'Bachelor degree in civil engineering',
      '3+ years of infrastructure design experience',
      'Familiarity with municipal design standards',
    ],
  },
  {
    title: 'Electrical Engineer',
    company: 'HydroGrid Energy',
    location: 'Montreal, QC',
    jobType: 'full-time',
    category: 'Engineering',
    salaryMin: 95000,
    salaryMax: 120000,
    description:
      'Support the design and commissioning of substation and transmission projects across Quebec.',
    requirements: [
      'Bachelor degree in electrical engineering',
      'Experience with power systems or utilities',
      'Bilingual French and English is an asset',
    ],
  },
  {
    title: 'Quality Assurance Engineer',
    company: 'Lakeside Manufacturing',
    location: 'Mississauga, ON',
    jobType: 'contract',
    category: 'Engineering',
    salaryMin: 80000,
    salaryMax: 98000,
    description:
      'Drive continuous improvement and quality standards for an 18-month plant modernization program.',
    requirements: [
      'Experience with ISO 9001 quality systems',
      'Lean or Six Sigma certification an asset',
      'Strong root cause analysis skills',
    ],
  },
  {
    title: 'Engineering Intern',
    company: 'HydroGrid Energy',
    location: 'Montreal, QC',
    jobType: 'internship',
    category: 'Engineering',
    salaryMin: 46000,
    salaryMax: 56000,
    description:
      'Join our grid modernization team for a hands-on 8-month internship supporting field engineers.',
    requirements: [
      'Enrolled in an engineering program',
      'Interest in renewable energy and grid technology',
      'Strong analytical and communication skills',
    ],
  },
  {
    title: 'Digital Marketing Specialist',
    company: 'BrightPath Education',
    location: 'Ottawa, ON',
    jobType: 'full-time',
    category: 'Marketing',
    salaryMin: 62000,
    salaryMax: 80000,
    description:
      'Plan and run paid and organic campaigns that drive enrolment for our online learning programs.',
    requirements: [
      '3+ years of digital marketing experience',
      'Hands-on Google Ads and Meta Ads experience',
      'Strong copywriting and analytics skills',
    ],
  },
  {
    title: 'Content Marketing Manager (Remote)',
    company: 'Maple Media Co.',
    location: 'Remote (Canada)',
    jobType: 'remote',
    category: 'Marketing',
    salaryMin: 78000,
    salaryMax: 96000,
    description:
      'Own the editorial calendar and lead a small team of writers producing B2B content.',
    requirements: [
      '5+ years in content marketing or editorial roles',
      'Experience managing writers and freelancers',
      'SEO and content strategy expertise',
    ],
  },
  {
    title: 'SEO Analyst',
    company: 'Northern Growth Agency',
    location: 'Toronto, ON',
    jobType: 'full-time',
    category: 'Marketing',
    salaryMin: 58000,
    salaryMax: 74000,
    description:
      'Audit, monitor and improve organic search performance for a roster of Canadian clients.',
    requirements: [
      'Experience with Ahrefs, SEMrush or Screaming Frog',
      'Understanding of technical SEO fundamentals',
      'Comfortable presenting to clients',
    ],
  },
  {
    title: 'High School Mathematics Teacher',
    company: 'Prairie Public Schools',
    location: 'Regina, SK',
    jobType: 'full-time',
    category: 'Education',
    salaryMin: 68000,
    salaryMax: 88000,
    description:
      'Teach grades 9-12 mathematics in a supportive public school with excellent professional development.',
    requirements: [
      'Saskatchewan teaching certificate',
      'Bachelor of Education with a mathematics teachable',
      'Classroom management experience',
    ],
  },
  {
    title: 'Early Childhood Educator',
    company: 'Little Pines Childcare',
    location: 'Halifax, NS',
    jobType: 'part-time',
    category: 'Education',
    salaryMin: 48000,
    salaryMax: 60000,
    description:
      'Create a warm, play-based learning environment for children aged 2 to 4.',
    requirements: [
      'ECE diploma or Level 2 certification',
      'Current first aid and CPR',
      'Previous experience in licensed childcare',
    ],
  },
  {
    title: 'Academic Advisor',
    company: 'BrightPath Education',
    location: 'Ottawa, ON',
    jobType: 'contract',
    category: 'Education',
    salaryMin: 58000,
    salaryMax: 72000,
    description:
      'Guide prospective students through program selection and enrolment on a one-year contract.',
    requirements: [
      'Experience in student services or admissions',
      'Excellent interpersonal and listening skills',
      'Bilingualism is an asset',
    ],
  },
  {
    title: 'Sales Representative',
    company: 'Summit Retail Co.',
    location: 'Montreal, QC',
    jobType: 'full-time',
    category: 'Sales',
    salaryMin: 55000,
    salaryMax: 75000,
    description:
      'Grow our commercial accounts across Quebec through relationship selling and territory planning.',
    requirements: [
      '2+ years of B2B sales experience',
      'Valid driver licence',
      'Bilingual French and English',
    ],
  },
  {
    title: 'Account Executive (SaaS, Remote)',
    company: 'Northern Cloud Systems',
    location: 'Remote (Canada)',
    jobType: 'remote',
    category: 'Sales',
    salaryMin: 85000,
    salaryMax: 120000,
    description:
      'Own the full sales cycle for mid-market SaaS deals with a generous commission structure.',
    requirements: [
      '3+ years of closing experience in SaaS',
      'Track record of exceeding quota',
      'Experience with CRM tools such as Salesforce',
    ],
  },
  {
    title: 'Hospitality Manager',
    company: 'Fairmont Lakeside Resort',
    location: 'Banff, AB',
    jobType: 'full-time',
    category: 'Hospitality',
    salaryMin: 62000,
    salaryMax: 78000,
    description:
      'Lead front-of-house operations for a four-star mountain resort with a focus on guest experience.',
    requirements: [
      '3+ years of hospitality leadership experience',
      'Budget and scheduling management skills',
      'Hospitality diploma is an asset',
    ],
  },
  {
    title: 'Front Desk Agent',
    company: 'Fairmont Lakeside Resort',
    location: 'Banff, AB',
    jobType: 'part-time',
    category: 'Hospitality',
    salaryMin: 42000,
    salaryMax: 52000,
    description:
      'Be the first point of contact for guests, handling check-in, reservations and local recommendations.',
    requirements: [
      'Previous customer service experience',
      'Availability for evenings and weekends',
      'Friendly, professional demeanour',
    ],
  },
];

const seed = async () => {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to seed: NODE_ENV is "production"');
    process.exit(1);
  }

  const { MONGODB_URI, SEED_PASSWORD } = process.env;
  if (!MONGODB_URI) {
    console.error('MONGODB_URI is not set - cannot seed the database');
    process.exit(1);
  }
  if (!SEED_PASSWORD) {
    console.error('SEED_PASSWORD is not set - cannot create employer accounts');
    process.exit(1);
  }

  // Every category used by a listing must have a pool that passes the same
  // schema the API enforces. Fail fast with a clear error instead of storing
  // data the application would reject.
  const categories = [...new Set(jobListings.map((job) => job.category))];
  for (const category of categories) {
    const questions = screeningPools[category];
    if (!questions) {
      console.error(`No screening pool defined for category "${category}"`);
      process.exit(1);
    }

    const result = screeningSchema.safeParse({
      questions,
      passMark: SCREENING_PASS_MARK,
      questionsPerApplicant: SCREENING_QUESTIONS_PER_APPLICANT,
    });
    if (!result.success) {
      console.error(`Screening pool for "${category}" is invalid:`);
      for (const issue of result.error.issues) {
        console.error(`  - ${issue.path.join('.') || '(root)'}: ${issue.message}`);
      }
      process.exit(1);
    }
  }

  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  const employerEmails = employers.map((employer) => employer.email);

  // Clear previously seeded data only, so unrelated records are left untouched.
  const existingEmployers = await User.find({ email: { $in: employerEmails } }).select('_id');
  const existingIds = existingEmployers.map((user) => user._id);

  if (existingIds.length > 0) {
    const { deletedCount } = await Job.deleteMany({ postedBy: { $in: existingIds } });
    console.log(`Removed ${deletedCount} previously seeded job(s)`);
  }
  await User.deleteMany({ email: { $in: employerEmails } });

  const createdEmployers = [];
  for (const employer of employers) {
    createdEmployers.push(
      await User.create({ ...employer, password: SEED_PASSWORD, role: 'employer' }),
    );
  }
  console.log(`Created ${createdEmployers.length} employer account(s)`);

  const jobs = jobListings.map((listing, index) => ({
    ...listing,
    screening: {
      questions: screeningPools[listing.category],
      passMark: SCREENING_PASS_MARK,
      questionsPerApplicant: SCREENING_QUESTIONS_PER_APPLICANT,
    },
    postedBy: createdEmployers[index % createdEmployers.length]._id,
  }));

  const inserted = await Job.insertMany(jobs);
  console.log(`Inserted ${inserted.length} job listing(s)`);

  await mongoose.disconnect();
  console.log('Done');
};

seed().catch(async (error) => {
  console.error('Seeding failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
