// Static home page content. Job listings are fetched from the API.

export const heroQuickLinks = [
  { label: 'Remote', to: '/jobs?jobType=remote' },
  { label: 'Full-time', to: '/jobs?jobType=full-time' },
  { label: 'IT', to: '/jobs?category=Technology' },
  { label: 'Healthcare', to: '/jobs?category=Healthcare' },
  { label: 'Finance', to: '/jobs?category=Finance' },
]

export const howItWorksSteps = [
  {
    title: 'Create your profile',
    description:
      'Sign up in minutes and tell us the roles, locations and job types you want.',
  },
  {
    title: 'Search and apply',
    description:
      'Browse thousands of listings, save your favourites and apply with a click.',
  },
  {
    title: 'Get hired',
    description:
      'Connect with employers, line up interviews and land the role that fits.',
  },
]

export const categories = [
  { name: 'Technology', icon: 'cpu', count: 1240 },
  { name: 'Healthcare', icon: 'heart-pulse', count: 980 },
  { name: 'Finance', icon: 'banknote', count: 640 },
  { name: 'Engineering', icon: 'wrench', count: 720 },
  { name: 'Marketing', icon: 'megaphone', count: 510 },
  { name: 'Education', icon: 'graduation-cap', count: 430 },
  { name: 'Sales', icon: 'trending-up', count: 860 },
  { name: 'Hospitality', icon: 'utensils', count: 350 },
  { name: 'Oil & Gas', icon: 'flame', count: 410 },
  { name: 'HR', icon: 'users', count: 300 },
]

export const screeningPoints = [
  {
    title: 'Build a pool of 20 to 25 questions',
    description:
      'Write multiple-choice questions once and reuse the same pool for every opening.',
  },
  {
    title: 'Each applicant gets a random set',
    description:
      'Every candidate is asked a different randomised set, so answers cannot be shared.',
  },
  {
    title: 'Scores rank applicants for you',
    description:
      'Responses are scored automatically and candidates are ranked by result.',
  },
]

export const faqs = [
  {
    audience: 'Job seeker',
    question: 'Is Kennedia Jobs free for job seekers?',
    answer:
      'Yes. Creating a profile, searching jobs and applying is completely free for job seekers.',
  },
  {
    audience: 'Job seeker',
    question: 'How do I apply for a job?',
    answer:
      'Open any listing and select Apply. If the employer added screening questions you answer them first, then submit your application.',
  },
  {
    audience: 'Job seeker',
    question: 'Can I save jobs and track my applications?',
    answer:
      'Yes. Save any listing to revisit it later and follow the status of every application from your account.',
  },
  {
    audience: 'Employer',
    question: 'How much does it cost to post a job?',
    answer:
      'You can post your first role for free. Paid plans add featured placement and a larger applicant pool.',
  },
  {
    audience: 'Employer',
    question: 'What is smarter screening?',
    answer:
      'You add a pool of 20 to 25 questions, each applicant answers a randomised subset, and applicants are ranked automatically by score.',
  },
  {
    audience: 'Employer',
    question: 'How do I manage my listings?',
    answer:
      'Your employer dashboard lets you edit, close and review every job you have posted, along with its applicants.',
  },
]

export const testimonials = [
  {
    quote:
      'Posting a role took minutes and the screening questions saved us hours of first-round calls.',
    name: 'Amara O.',
    role: 'Hiring manager',
  },
  {
    quote:
      'The alerts brought roles that actually matched my skills, not just every job in the city.',
    name: 'Daniel R.',
    role: 'Job seeker',
  },
  {
    quote:
      'Applicants were ranked automatically, so we only interviewed the top few. A real time saver.',
    name: 'Priya S.',
    role: 'Recruiter',
  },
]

export const footerColumns = [
  {
    title: 'Job seekers',
    links: [
      { label: 'Browse jobs', to: '/jobs' },
      { label: 'Saved jobs', to: '/saved-jobs' },
      { label: 'Job alerts', to: '/job-alerts' },
      { label: 'Career advice', to: '/career-advice' },
    ],
  },
  {
    title: 'Employers',
    links: [
      { label: 'Post a job', to: '/employers', postJob: true },
      { label: 'Pricing', to: '/employers' },
      { label: 'Talent search', to: '/employers' },
      { label: 'Employer branding', to: '/employers' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', to: '/about' },
      { label: 'Blog', to: '/blog' },
      { label: 'Contact', to: '/help-center' },
      { label: 'Privacy policy', to: '/help-center' },
    ],
  },
]
