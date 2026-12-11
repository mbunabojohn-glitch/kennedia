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
// deletes and recreates these accounts. The names and companies below are
// fictional.
const employers = [
  { name: 'Amara Okafor', email: 'amara.okafor@lumenlabs.example' },
  { name: 'Chidi Balogun', email: 'chidi.balogun@cobaltcloud.example' },
  { name: 'Aisha Bello', email: 'aisha.bello@cedarstone.example' },
  { name: 'Tunde Adeyemi', email: 'tunde.adeyemi@riverinepetric.example' },
  { name: 'Ngozi Eze', email: 'ngozi.eze@peoplefirst.example' },
];

// 30 fictional listings spread across Nigerian cities and Remote, covering
// every category.
const jobListings = [
  {
    title: 'Senior Frontend Developer',
    company: 'Lumen Digital Labs',
    location: 'Lagos',
    jobType: 'full-time',
    category: 'Technology',
    salaryMin: 900000,
    salaryMax: 1500000,
    salaryPeriod: 'month',
    description:
      'Build accessible, high-performance web experiences for our flagship job platform using React and TypeScript.',
    requirements: [
      '5+ years of frontend development experience',
      'Strong React, TypeScript and Tailwind CSS skills',
      'Experience with automated testing and CI pipelines',
    ],
  },
  {
    title: 'Backend Engineer (Node.js)',
    company: 'Cobalt Cloud Systems',
    location: 'Abuja',
    jobType: 'full-time',
    category: 'Technology',
    salaryMin: 800000,
    salaryMax: 1200000,
    salaryPeriod: 'month',
    description:
      'Design and maintain the REST APIs and data models that power millions of job searches every month.',
    requirements: [
      'Experience with Node.js, Express and MongoDB',
      'Solid understanding of REST API design',
      'Familiarity with Docker and cloud deployment',
    ],
  },
  {
    title: 'Data Analyst (Remote)',
    company: 'Greenline Data Solutions',
    location: 'Remote',
    jobType: 'remote',
    category: 'Technology',
    salaryMin: 450000,
    salaryMax: 700000,
    salaryPeriod: 'month',
    description:
      'Turn product and hiring data into dashboards that guide decision-making across the business.',
    requirements: [
      'Strong SQL and Python skills',
      'Experience with a BI tool such as Power BI or Looker',
      'Ability to communicate insights to non-technical stakeholders',
    ],
  },
  {
    title: 'Registered Nurse',
    company: 'Wellspring Health Centre',
    location: 'Port Harcourt',
    jobType: 'full-time',
    category: 'Healthcare',
    salaryMin: 250000,
    salaryMax: 400000,
    salaryPeriod: 'month',
    description:
      'Provide compassionate patient care on a collaborative medical-surgical unit with a strong mentorship culture.',
    requirements: [
      'Current RN licence with the Nursing and Midwifery Council of Nigeria (NMCN)',
      'BLS certification',
      'Minimum 1 year of acute care experience',
    ],
  },
  {
    title: 'Medical Laboratory Scientist',
    company: 'Anchor Medical Group',
    location: 'Ibadan',
    jobType: 'full-time',
    category: 'Healthcare',
    salaryMin: 300000,
    salaryMax: 450000,
    salaryPeriod: 'month',
    description:
      'Perform and validate routine and specialised laboratory testing in a high-volume clinical lab.',
    requirements: [
      'Registration with the Medical Laboratory Science Council of Nigeria (MLSCN)',
      'Experience with haematology and chemistry analysers',
      'Commitment to quality control and safety standards',
    ],
  },
  {
    title: 'Physiotherapist',
    company: 'Harmony Specialist Clinic',
    location: 'Enugu',
    jobType: 'part-time',
    category: 'Healthcare',
    salaryMin: 200000,
    salaryMax: 320000,
    salaryPeriod: 'month',
    description:
      'Assess and treat patients recovering from sports injuries and post-surgical rehabilitation.',
    requirements: [
      'Registration with the Medical Rehabilitation Therapists Board of Nigeria',
      'Experience in orthopaedic or sports rehabilitation',
      'Excellent patient education skills',
    ],
  },
  {
    title: 'Financial Analyst',
    company: 'Cedar & Stone Capital',
    location: 'Lagos',
    jobType: 'full-time',
    category: 'Finance',
    salaryMin: 500000,
    salaryMax: 800000,
    salaryPeriod: 'month',
    description:
      'Own monthly reporting, variance analysis and forecasting for our commercial lending division.',
    requirements: [
      'ICAN or ACCA qualification, or in progress',
      'Advanced Excel and financial modelling skills',
      '3+ years in financial analysis or accounting',
    ],
  },
  {
    title: 'Senior Accountant',
    company: 'Harbourlight Finance',
    location: 'Abuja',
    jobType: 'full-time',
    category: 'Finance',
    salaryMin: 450000,
    salaryMax: 700000,
    salaryPeriod: 'month',
    description:
      'Manage full-cycle accounting for a portfolio of small business clients and mentor junior staff.',
    requirements: [
      'ICAN qualification',
      'Experience with QuickBooks or Sage',
      'Strong client relationship management',
    ],
  },
  {
    title: 'Payroll Specialist',
    company: 'Ledgerline Accounting',
    location: 'Kaduna',
    jobType: 'contract',
    category: 'Finance',
    salaryMin: 350000,
    salaryMax: 550000,
    salaryPeriod: 'month',
    description:
      'Run monthly payroll and statutory deductions for multiple client companies across the northern region.',
    requirements: [
      'Knowledge of Nigerian PAYE, pension and NHF deductions',
      'Experience with payroll software',
      'High attention to detail with confidential data',
    ],
  },
  {
    title: 'Mechanical Engineer',
    company: 'Granite Peak Engineering',
    location: 'Warri',
    jobType: 'full-time',
    category: 'Engineering',
    salaryMin: 550000,
    salaryMax: 850000,
    salaryPeriod: 'month',
    description:
      'Design and improve production equipment for a high-volume fabrication facility.',
    requirements: [
      'COREN registration',
      'Experience with SolidWorks or AutoCAD',
      'Background in manufacturing or automation',
    ],
  },
  {
    title: 'Civil Engineer (Infrastructure)',
    company: 'Ironbridge Engineering',
    location: 'Abuja',
    jobType: 'full-time',
    category: 'Engineering',
    salaryMin: 9000000,
    salaryMax: 14400000,
    salaryPeriod: 'year',
    description:
      'Lead design work on municipal road, water and drainage infrastructure projects.',
    requirements: [
      'Bachelor degree in civil engineering',
      '3+ years of infrastructure design experience',
      'Familiarity with Nigerian road and drainage design standards',
    ],
  },
  {
    title: 'Electrical Engineer',
    company: 'Redstone Engineering',
    location: 'Benin City',
    jobType: 'full-time',
    category: 'Engineering',
    salaryMin: 580000,
    salaryMax: 900000,
    salaryPeriod: 'month',
    description:
      'Support the design and commissioning of substation and transmission projects across the region.',
    requirements: [
      'Bachelor degree in electrical engineering',
      'Experience with power systems or utilities',
      'COREN registration is an asset',
    ],
  },
  {
    title: 'Digital Marketing Specialist',
    company: 'Zedi Media',
    location: 'Lagos',
    jobType: 'full-time',
    category: 'Marketing',
    salaryMin: 400000,
    salaryMax: 650000,
    salaryPeriod: 'month',
    description:
      'Plan and run paid and organic campaigns that drive enrolments for our partner schools.',
    requirements: [
      '3+ years of digital marketing experience',
      'Hands-on Google Ads and Meta Ads experience',
      'Strong copywriting and analytics skills',
    ],
  },
  {
    title: 'Content Marketing Manager (Remote)',
    company: 'Sparkline Marketing',
    location: 'Remote',
    jobType: 'remote',
    category: 'Marketing',
    salaryMin: 500000,
    salaryMax: 800000,
    salaryPeriod: 'month',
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
    company: 'Harbour Growth Agency',
    location: 'Ibadan',
    jobType: 'full-time',
    category: 'Marketing',
    salaryMin: 350000,
    salaryMax: 550000,
    salaryPeriod: 'month',
    description:
      'Audit, monitor and improve organic search performance for a roster of Nigerian clients.',
    requirements: [
      'Experience with Ahrefs, SEMrush or Screaming Frog',
      'Understanding of technical SEO fundamentals',
      'Comfortable presenting to clients',
    ],
  },
  {
    title: 'Mathematics Teacher',
    company: 'Ascend Learning Centre',
    location: 'Kano',
    jobType: 'full-time',
    category: 'Education',
    salaryMin: 250000,
    salaryMax: 400000,
    salaryPeriod: 'month',
    description:
      'Teach secondary school mathematics in a supportive school with excellent professional development.',
    requirements: [
      'TRCN registered teacher',
      'Bachelor of Education with a mathematics teachable',
      'Classroom management experience',
    ],
  },
  {
    title: 'Early Childhood Educator',
    company: 'Crescent Academy',
    location: 'Enugu',
    jobType: 'part-time',
    category: 'Education',
    salaryMin: 180000,
    salaryMax: 280000,
    salaryPeriod: 'month',
    description:
      'Create a warm, play-based learning environment for children aged 2 to 4.',
    requirements: [
      'NCE or B.Ed in Early Childhood Education',
      'Current first aid and CPR',
      'Previous experience in a licensed childcare setting',
    ],
  },
  {
    title: 'Academic Advisor',
    company: 'Horizon Tutorials',
    location: 'Abuja',
    jobType: 'contract',
    category: 'Education',
    salaryMin: 300000,
    salaryMax: 450000,
    salaryPeriod: 'month',
    description:
      'Guide prospective students through programme selection and enrolment on a one-year contract.',
    requirements: [
      'Experience in student services or admissions',
      'Excellent interpersonal and listening skills',
      'Strong written and verbal communication',
    ],
  },
  {
    title: 'Sales Representative',
    company: 'Tradewind Sales Group',
    location: 'Port Harcourt',
    jobType: 'full-time',
    category: 'Sales',
    salaryMin: 300000,
    salaryMax: 500000,
    salaryPeriod: 'month',
    description:
      'Grow our commercial accounts across the south-south through relationship selling and territory planning.',
    requirements: [
      '2+ years of B2B sales experience',
      'Valid driver licence',
      'Strong negotiation and presentation skills',
    ],
  },
  {
    title: 'Account Executive (Remote)',
    company: 'Marketline Distribution',
    location: 'Remote',
    jobType: 'remote',
    category: 'Sales',
    salaryMin: 7200000,
    salaryMax: 12000000,
    salaryPeriod: 'year',
    description:
      'Own the full sales cycle for mid-market deals with a generous commission structure.',
    requirements: [
      '3+ years of closing experience in software or services',
      'Track record of exceeding quota',
      'Experience with CRM tools such as HubSpot or Salesforce',
    ],
  },
  {
    title: 'Regional Sales Manager',
    company: 'Northgate Retail Co.',
    location: 'Kano',
    jobType: 'full-time',
    category: 'Sales',
    salaryMin: 600000,
    salaryMax: 950000,
    salaryPeriod: 'month',
    description:
      'Lead a team of field sales officers and grow revenue across the northern region.',
    requirements: [
      '5+ years of sales experience with team leadership',
      'Strong coaching and performance management skills',
      'Willingness to travel within the region',
    ],
  },
  {
    title: 'Hospitality Manager',
    company: 'Palm Ridge Hotel',
    location: 'Lagos',
    jobType: 'full-time',
    category: 'Hospitality',
    salaryMin: 400000,
    salaryMax: 650000,
    salaryPeriod: 'month',
    description:
      'Lead front-of-house operations for a four-star city hotel with a focus on guest experience.',
    requirements: [
      '3+ years of hospitality leadership experience',
      'Budget and scheduling management skills',
      'Hospitality diploma is an asset',
    ],
  },
  {
    title: 'Front Desk Agent',
    company: 'Emerald Court Hotel',
    location: 'Abuja',
    jobType: 'part-time',
    category: 'Hospitality',
    salaryMin: 150000,
    salaryMax: 250000,
    salaryPeriod: 'month',
    description:
      'Be the first point of contact for guests, handling check-in, reservations and local recommendations.',
    requirements: [
      'Previous customer service experience',
      'Availability for evenings and weekends',
      'Friendly, professional manner',
    ],
  },
  {
    title: 'Guest Relations Officer',
    company: 'Blue Lagoon Resorts',
    location: 'Port Harcourt',
    jobType: 'full-time',
    category: 'Hospitality',
    salaryMin: 250000,
    salaryMax: 400000,
    salaryPeriod: 'month',
    description:
      'Look after VIP guests from arrival to departure, resolving requests quickly and courteously.',
    requirements: [
      'Experience in a hotel or resort front office',
      'Excellent spoken English and customer care skills',
      'Ability to stay calm under pressure',
    ],
  },
  {
    title: 'Wellsite Engineer',
    company: 'Riverine Petroleum Services',
    location: 'Port Harcourt',
    jobType: 'full-time',
    category: 'Oil & Gas',
    salaryMin: 12000000,
    salaryMax: 20000000,
    salaryPeriod: 'year',
    description:
      'Plan and supervise well operations on land and swamp locations, working closely with drilling crews.',
    requirements: [
      'Bachelor degree in petroleum or drilling engineering',
      '5+ years of wellsite or drilling engineering experience',
      'Strong HSE awareness and well control certification',
    ],
  },
  {
    title: 'HSE Officer',
    company: 'Bonny Basin Energy',
    location: 'Warri',
    jobType: 'full-time',
    category: 'Oil & Gas',
    salaryMin: 600000,
    salaryMax: 1000000,
    salaryPeriod: 'month',
    description:
      'Champion health, safety and environment standards across field operations and contractor teams.',
    requirements: [
      'NEBOSH or equivalent safety qualification',
      'Experience in oil and gas field operations',
      'Confident running toolbox talks and incident investigations',
    ],
  },
  {
    title: 'Petroleum Engineering Intern',
    company: 'Coastal Oilfield Services',
    location: 'Port Harcourt',
    jobType: 'internship',
    category: 'Oil & Gas',
    salaryMin: 150000,
    salaryMax: 250000,
    salaryPeriod: 'month',
    description:
      'A paid internship supporting reservoir and production engineers with data analysis and reporting.',
    requirements: [
      'Currently studying petroleum or chemical engineering',
      'Comfortable with spreadsheets and technical data',
      'Eagerness to learn in a field environment',
    ],
  },
  {
    title: 'HR Officer',
    company: 'PeopleFirst Consulting',
    location: 'Lagos',
    jobType: 'full-time',
    category: 'HR',
    salaryMin: 300000,
    salaryMax: 500000,
    salaryPeriod: 'month',
    description:
      'Support recruitment, onboarding and employee records for a growing client portfolio.',
    requirements: [
      '2+ years of HR generalist experience',
      'Familiarity with Nigerian labour law and HR practice',
      'Strong organisation and confidentiality',
    ],
  },
  {
    title: 'Recruitment Consultant',
    company: 'GreenOak People Advisory',
    location: 'Abuja',
    jobType: 'full-time',
    category: 'HR',
    salaryMin: 350000,
    salaryMax: 550000,
    salaryPeriod: 'month',
    description:
      'Source, screen and shortlist candidates for client vacancies across several sectors.',
    requirements: [
      'Experience in recruitment or talent acquisition',
      'Excellent interviewing and communication skills',
      'Ability to manage several roles at once',
    ],
  },
  {
    title: 'Training and Development Officer',
    company: 'WorkWise HR Solutions',
    location: 'Ibadan',
    jobType: 'contract',
    category: 'HR',
    salaryMin: 320000,
    salaryMax: 500000,
    salaryPeriod: 'month',
    description:
      'Design and deliver learning programmes that close skills gaps for our client workforce.',
    requirements: [
      'CIPM membership or equivalent HR training background',
      'Experience running training needs analysis',
      'Confident facilitating group sessions',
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
    isSeed: true,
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
