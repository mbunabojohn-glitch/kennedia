// Shared constants and factory helpers for a job's optional screening pool.
// Kept out of the component file so fast refresh keeps working.

export const POOL_MIN = 20
export const POOL_MAX = 25

// A blank question row. Options are always exactly four.
export const emptyQuestion = () => ({
  text: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  variants: [],
})

export const emptyScreening = () => ({
  questions: [],
  passMark: '60',
  questionsPerApplicant: '10',
})

// Development helper: 22 ready-made multiple-choice questions so the pool can
// be filled instantly while testing the form. Correct answers are spread
// across all four positions (0, 1, 2, 3) and every question text is unique.
export const sampleQuestions = () => [
  { text: 'Which of these is a valid HTTP request method?', options: ['GET', 'LOAD', 'FETCH', 'SEND'], correctIndex: 0, variants: [] },
  { text: 'Which unit is commonly used to measure image resolution?', options: ['Hertz', 'Pixel', 'Watt', 'Lumen'], correctIndex: 1, variants: [] },
  { text: 'What is the latest time by which a task must be completed called?', options: ['A milestone', 'A budget', 'A deadline', 'An invoice'], correctIndex: 2, variants: [] },
  { text: 'Which of these is a web browser?', options: ['Microsoft Word', 'Adobe Reader', 'VLC Media Player', 'Google Chrome'], correctIndex: 3, variants: [] },
  { text: 'Which of these is a programming language?', options: ['Python', 'HTTP', 'JSON', 'CSV'], correctIndex: 0, variants: [] },
  { text: 'Which file extension typically indicates an image file?', options: ['report.docx', 'photo.png', 'notes.txt', 'sheet.xlsx'], correctIndex: 1, variants: [] },
  { text: 'What does the term "GDPR" primarily deal with?', options: ['Software licensing', 'Network cabling', 'Data privacy and protection', 'Office furniture'], correctIndex: 2, variants: [] },
  { text: 'Which of these is a cloud computing provider?', options: ['Firefox', 'Sketch', 'Notepad', 'Amazon Web Services'], correctIndex: 3, variants: [] },
  { text: 'Which of these best describes "customer churn"?', options: ['Customers who stop using a product', 'Customers who leave good reviews', 'Customers who pay early', 'Customers who refer friends'], correctIndex: 0, variants: [] },
  { text: 'In a spreadsheet, what does a cell reference like A1 identify?', options: ['A named range', 'A single cell at column A, row 1', 'A chart', 'A macro'], correctIndex: 1, variants: [] },
  { text: 'Which of these is a common unit of digital storage?', options: ['Kilometer', 'Kilogram', 'Kilobyte', 'Kilowatt'], correctIndex: 2, variants: [] },
  { text: 'What is a "prototype" in product development?', options: ['A final release build', 'A marketing budget', 'A legal contract', 'An early model used for testing'], correctIndex: 3, variants: [] },
  { text: 'Which of these is a relational database system?', options: ['PostgreSQL', 'Photoshop', 'PowerPoint', 'Postman'], correctIndex: 0, variants: [] },
  { text: 'What does the acronym "SLA" commonly stand for?', options: ['Standard Load Average', 'Service Level Agreement', 'System Log Archive', 'Secure Login Access'], correctIndex: 1, variants: [] },
  { text: 'Which of these is a version control system?', options: ['Docker', 'Jenkins', 'Git', 'Nginx'], correctIndex: 2, variants: [] },
  { text: 'What is the main purpose of a firewall?', options: ['Increase screen resolution', 'Store user passwords', 'Compress images', 'Filter network traffic'], correctIndex: 3, variants: [] },
  { text: 'Which HTTP status code usually means a request succeeded?', options: ['200', '404', '500', '301'], correctIndex: 0, variants: [] },
  { text: 'Which of these best describes "scalability"?', options: ['The cost of hardware', 'The ability to handle growing amounts of work', 'The color scheme of an app', 'The number of employees'], correctIndex: 1, variants: [] },
  { text: 'Which of these is a mobile operating system?', options: ['Windows 11', 'Ubuntu', 'Android', 'macOS'], correctIndex: 2, variants: [] },
  { text: 'What is a "pull request" used for?', options: ['Deleting a database', 'Renaming a company', 'Paying an invoice', 'Proposing changes to a codebase'], correctIndex: 3, variants: [] },
  { text: 'Which type of test checks a single unit of code in isolation?', options: ['Unit test', 'Load test', 'Usability test', 'Smoke test'], correctIndex: 0, variants: [] },
  { text: 'Which metric measures how quickly a web page becomes usable?', options: ['Bounce rate', 'Load time', 'Churn rate', 'Click-through rate'], correctIndex: 1, variants: [] },
]
