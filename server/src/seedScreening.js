// Screening question pools used by seed.js - one 22-question pool per job
// category. Every question has four options and exactly one clearly correct
// answer (correctIndex). Correct answers are spread across positions 0-3, and
// several questions per pool include one paraphrased variant of the text.
//
// The pools are validated against the API's screeningSchema when the seed runs,
// so the data is guaranteed to match what the app accepts.

// Small factory so each question stays on one readable line.
const q = (text, options, correctIndex, variants = []) => ({
  text,
  options,
  correctIndex,
  variants,
});

const technology = [
  q(
    'Which HTTP status code indicates that a resource was created successfully?',
    ['201 Created', '200 OK', '204 No Content', '301 Moved Permanently'],
    0,
    ['Which response code tells the client that a new resource has just been created?'],
  ),
  q(
    'In Git, which command creates a new branch and switches to it in one step?',
    [
      'git branch new-feature',
      'git switch -c new-feature',
      'git merge new-feature',
      'git remote add new-feature',
    ],
    1,
  ),
  q(
    'What does the SQL WHERE clause do?',
    [
      'Sorts the result set',
      'Groups rows for aggregation',
      'Filters rows that match a condition',
      'Joins two tables together',
    ],
    2,
    ['What is the job of the WHERE clause in a SQL query?'],
  ),
  q(
    'Which of these is a defining characteristic of a primary key in a relational database?',
    [
      'It may contain duplicate values',
      'It can be NULL for some rows',
      'It must be indexed but can repeat',
      'It uniquely identifies each row and cannot be NULL',
    ],
    3,
  ),
  q(
    'What does DNS primarily do?',
    [
      'Translates domain names into IP addresses',
      'Encrypts web traffic',
      'Assigns IP addresses to devices dynamically',
      'Caches web pages for faster loading',
    ],
    0,
    ['What is the main role of the Domain Name System?'],
  ),
  q(
    'In JavaScript, what does the === operator compare?',
    [
      'Only the value, after type coercion',
      'Both value and type without coercion',
      'Only the type of each operand',
      'Reference identity only',
    ],
    1,
  ),
  q(
    'What is the main purpose of a unit test?',
    [
      'To load-test the whole system',
      'To replace manual QA entirely',
      'To verify that a small, isolated piece of code behaves as expected',
      'To check the UI in a real browser',
    ],
    2,
  ),
  q(
    'Which Git command shows the commit history?',
    ['git status', 'git diff', 'git remote -v', 'git log'],
    3,
    ['Which Git command lists previous commits?'],
  ),
  q(
    'What does an HTTP 404 response mean?',
    [
      'The requested resource could not be found',
      'The server crashed unexpectedly',
      'The client is not authenticated',
      'The request timed out',
    ],
    0,
  ),
  q(
    'In a database, what is an index mainly used for?',
    [
      'Enforcing foreign key relationships only',
      'Speeding up lookups at the cost of extra storage and slower writes',
      'Encrypting the values stored in a column',
      'Storing automatic backups',
    ],
    1,
    ['Why do databases use indexes on columns?'],
  ),
  q(
    'What is a pull request typically used for?',
    [
      'Deleting a remote branch',
      'Running unit tests automatically only',
      'Proposing and reviewing changes before they are merged',
      'Installing project dependencies',
    ],
    2,
  ),
  q(
    'Which is the best first step when debugging a function that keeps failing?',
    [
      'Rewrite the function from scratch',
      'Restart the production server',
      'Disable all logging',
      'Reproduce the failure and read the error message and stack trace',
    ],
    3,
    ['What should you do first when a function keeps failing?'],
  ),
  q(
    'Which HTTP method is idempotent and typically used to fully replace a resource?',
    ['PUT', 'POST', 'PATCH', 'CONNECT'],
    0,
  ),
  q(
    'What is the purpose of a foreign key?',
    [
      'To speed up sorting',
      'To enforce a link between rows in two tables',
      'To generate unique ids automatically',
      'To store JSON documents',
    ],
    1,
  ),
  q(
    'What does JSON.parse() do in JavaScript?',
    [
      'Converts an object into a JSON string',
      'Validates a JSON schema',
      'Parses a JSON string into a JavaScript value',
      'Pretty-prints JSON for reading',
    ],
    2,
    ['What is the effect of calling JSON.parse() on a string?'],
  ),
  q(
    'Which practice best improves security for stored user passwords?',
    [
      'Storing passwords in plain text',
      'Encrypting them with a shared secret key',
      'Base64-encoding the password',
      'Hashing them with a salted, slow algorithm such as bcrypt',
    ],
    3,
  ),
  q(
    'What does npm install do?',
    [
      "Installs the project's dependencies listed in package.json",
      'Publishes the package to the registry',
      'Runs the test suite',
      'Builds the production bundle',
    ],
    0,
  ),
  q(
    'In CSS, what does the flex display value do?',
    [
      'Hides the element',
      'Lays out children along a flexible one-dimensional axis',
      'Creates a grid with rows and columns',
      'Floats the element to the left',
    ],
    1,
    ['What layout behaviour does display: flex provide?'],
  ),
  q(
    'What is the main benefit of storing configuration in environment variables?',
    [
      'They make the application run faster',
      'They encrypt secrets automatically',
      'They keep secrets and environment-specific values out of the source code',
      'They remove the need for a database',
    ],
    2,
  ),
  q(
    'Which of these best describes a race condition?',
    [
      'A syntax error in the code',
      'A slow database query',
      'A failed network request',
      'A bug that occurs when the outcome depends on the timing of concurrent operations',
    ],
    3,
  ),
  q(
    'What does an HTTP 500 status code indicate?',
    [
      'An unexpected error on the server',
      'A successful request',
      'The user is not authorised',
      'The resource moved permanently',
    ],
    0,
  ),
  q(
    'What is the purpose of a .gitignore file?',
    [
      "To document the project's licence",
      'To tell Git which files and folders to exclude from tracking',
      'To list the project contributors',
      'To configure Git hooks',
    ],
    1,
  ),
];

const healthcare = [
  q(
    'What is the normal resting heart rate range for an adult?',
    [
      '60 to 100 beats per minute',
      '20 to 40 beats per minute',
      '100 to 140 beats per minute',
      '150 to 180 beats per minute',
    ],
    0,
    ['What heart rate range is considered normal for a resting adult?'],
  ),
  q(
    'Which vital sign measures the force of blood against the artery walls?',
    ['Temperature', 'Blood pressure', 'Respiratory rate', 'Oxygen saturation'],
    1,
  ),
  q(
    'What does the abbreviation BID mean on a medication order?',
    ['Once daily', 'Three times daily', 'Twice daily', 'Every four hours'],
    2,
    ['On a prescription, what schedule does the abbreviation BID indicate?'],
  ),
  q(
    'What is the most effective single action to prevent the spread of infection in a clinical setting?',
    [
      'Wearing gloves at all times',
      'Isolating every patient',
      'Prescribing antibiotics routinely',
      'Performing hand hygiene at the right moments',
    ],
    3,
  ),
  q(
    'Where is a radial pulse normally palpated?',
    [
      'On the thumb side of the wrist',
      'Behind the knee',
      'At the side of the neck',
      'On top of the foot',
    ],
    0,
    ['Where do you feel for a radial pulse?'],
  ),
  q(
    'What does NPO mean in a patient care order?',
    ['No pain observed', 'Nothing by mouth', 'Normal post-operative', 'New patient orientation'],
    1,
  ),
  q(
    'What is the normal resting respiratory rate for an adult?',
    [
      '4 to 8 breaths per minute',
      '30 to 40 breaths per minute',
      '12 to 20 breaths per minute',
      '25 to 30 breaths per minute',
    ],
    2,
  ),
  q(
    'Which route delivers medication directly into the bloodstream most quickly?',
    ['Oral', 'Topical', 'Subcutaneous', 'Intravenous'],
    3,
    ['Which route gets a medication into the bloodstream most quickly?'],
  ),
  q(
    'When measuring blood pressure with a cuff, what is the correct technique?',
    [
      'Place the cuff at heart level and inflate above the estimated systolic pressure',
      'Place the cuff on the forearm',
      'Inflate the cuff as fast as possible past 300 mmHg',
      'Have the patient stand during the measurement',
    ],
    0,
  ),
  q(
    'Which term describes a bluish discolouration of the skin caused by low oxygen?',
    ['Jaundice', 'Cyanosis', 'Erythema', 'Pallor'],
    1,
    ['Which term describes skin turning blue from a lack of oxygen?'],
  ),
  q(
    'What is the purpose of aseptic technique?',
    [
      'To speed up wound healing',
      'To reduce patient anxiety',
      'To prevent contamination and infection during procedures',
      'To reduce paperwork',
    ],
    2,
    ['Why is aseptic technique used during clinical procedures?'],
  ),
  q(
    "A patient's temperature is 39.5 C. How should this be classified?",
    ['Hypothermia', 'Normal', 'Subnormal', 'Fever (pyrexia)'],
    3,
  ),
  q(
    'What is a reliable early sign of deteriorating oxygenation in a patient?',
    [
      'A rising respiratory rate',
      'An increased appetite',
      'A lower blood sugar reading',
      'A slow capillary refill alone',
    ],
    0,
  ),
  q(
    'Which term means "before a meal"?',
    ['Post prandial', 'Pre prandial', 'Nocte', 'Bolus'],
    1,
  ),
  q(
    'Why is it important to check for allergies before administering a new medication?',
    [
      "To document the patient's diet",
      'To calculate the correct dose',
      'To prevent a potentially severe allergic reaction',
      'To decide the administration time',
    ],
    2,
    ['Why must allergies be checked before giving a new medication?'],
  ),
  q(
    'Which precaution requires a gown and gloves for every patient contact?',
    [
      'Airborne precautions',
      'Droplet precautions',
      'Standard precautions only',
      'Contact precautions',
    ],
    3,
  ),
  q(
    'What is a normal resting oxygen saturation (SpO2) for a healthy adult?',
    ['95% to 100%', '70% to 80%', '81% to 85%', '86% to 90%'],
    0,
  ),
  q(
    'Which items make up the "five rights" of medication administration?',
    [
      'Right brand, price, seller, receipt and refund',
      'Right patient, drug, dose, route and time',
      'Right shift, nurse, doctor, room and chart',
      'Right insurance, consent, ward, diet and form',
    ],
    1,
    ['What do the "five rights" of medication administration include?'],
  ),
  q(
    'Which action best prevents pressure injuries in immobile patients?',
    [
      'Restricting fluids',
      'Keeping the patient flat at all times',
      'Regular repositioning and skin checks',
      'Applying tight bandages',
    ],
    2,
  ),
  q(
    'What is the purpose of taking an apical pulse?',
    [
      'To measure the pulse at the wrist',
      'To assess breathing depth',
      'To check blood oxygen levels',
      'To listen to heartbeats directly over the heart',
    ],
    3,
  ),
  q(
    'Which of these is a sign of dehydration in an adult?',
    [
      'Dry mucous membranes and dark urine',
      'Increased urine output',
      'Moist mucous membranes',
      'A bounding pulse with clear urine',
    ],
    0,
  ),
  q(
    'What should you do first when a patient reports chest pain?',
    [
      'Ask them to walk it off',
      'Assess them and escalate for urgent medical review',
      'Wait until the next shift to report it',
      'Offer them food and drink',
    ],
    1,
  ),
];

const finance = [
  q(
    'What does the accounting equation state?',
    [
      'Assets = Liabilities + Equity',
      'Assets = Liabilities - Equity',
      'Equity = Assets + Liabilities',
      'Liabilities = Assets + Equity',
    ],
    0,
    ['Which equation captures the core relationship in accounting?'],
  ),
  q(
    "Which financial statement reports a company's revenues and expenses over a period?",
    ['Balance sheet', 'Income statement', 'Statement of cash flows', 'Trial balance'],
    1,
  ),
  q(
    'What is the purpose of a bank reconciliation?',
    [
      'To calculate payroll tax',
      "To forecast next year's revenue",
      "To match the company's records with the bank statement and explain any differences",
      'To record depreciation',
    ],
    2,
    ['Why do companies perform a bank reconciliation?'],
  ),
  q(
    'In double-entry bookkeeping, every transaction affects at least how many accounts?',
    ['One', 'Three', 'Four', 'Two'],
    3,
  ),
  q(
    'Which of these is a current asset?',
    ['Accounts receivable', 'Mortgage payable', 'Equipment', 'Retained earnings'],
    0,
    ['Which of these would be classified as a current asset?'],
  ),
  q(
    'What is depreciation?',
    [
      "An increase in an asset's market value",
      "The systematic allocation of an asset's cost over its useful life",
      'A cash payment to suppliers',
      'A type of long-term liability',
    ],
    1,
  ),
  q(
    'Which best describes a budget variance?',
    [
      'The interest rate on a loan',
      'The total amount of equity',
      'The difference between budgeted and actual figures',
      'A tax filing deadline',
    ],
    2,
  ),
  q(
    'What does accrual accounting mean?',
    [
      'Recording revenue only when cash is received',
      'Recording expenses only when they are paid',
      'Ignoring all non-cash items',
      'Recording revenue and expenses when they are earned or incurred, not when cash moves',
    ],
    3,
    ['What does it mean to use accrual accounting?'],
  ),
  q(
    "Which statement shows a company's assets, liabilities and equity at a point in time?",
    ['Balance sheet', 'Income statement', 'Cash flow statement', 'Sales ledger'],
    0,
  ),
  q(
    'What is working capital?',
    [
      'Total revenue minus total costs',
      'Current assets minus current liabilities',
      'Long-term debt plus equity',
      'Net income plus depreciation',
    ],
    1,
    ['How is working capital calculated?'],
  ),
  q(
    'What is the main purpose of a cash flow forecast?',
    [
      'To calculate income tax owed',
      'To value inventory',
      'To predict the timing of cash inflows and outflows',
      'To record journal entries',
    ],
    2,
  ),
  q(
    'Which document shows an employee their gross pay, deductions and net pay for a pay period?',
    ['A payslip', 'A purchase order', 'A bank reconciliation', 'A trial balance'],
    0,
    ['Which payroll document itemises an employee pay, deductions and take-home amount?'],
  ),
  q(
    'What does a debit entry do to an asset account?',
    ['Increases it', 'Decreases it', 'Has no effect on it', 'Closes it'],
    0,
  ),
  q(
    "Which ratio measures a company's ability to pay its short-term obligations?",
    ['Debt-to-equity ratio', 'Current ratio', 'Gross margin', 'Return on equity'],
    1,
  ),
  q(
    'What is the purpose of an audit trail in finance?',
    [
      'To increase sales',
      'To reduce headcount',
      'To provide a documented history of transactions that can be reviewed',
      'To set product prices',
    ],
    2,
    ['Why is an audit trail maintained in finance?'],
  ),
  q(
    'What is gross profit?',
    [
      'Revenue minus all expenses',
      'Net income before tax',
      'Operating cash flow',
      'Revenue minus cost of goods sold',
    ],
    3,
  ),
  q(
    'Which of these is a liability?',
    ['Accounts payable', 'Cash', 'Inventory', 'Prepaid rent'],
    0,
  ),
  q(
    'What does reconciling the general ledger involve?',
    [
      'Deleting old accounts',
      'Ensuring ledger balances agree with supporting records and sub-ledgers',
      'Setting the fiscal year end',
      'Preparing a tax return',
    ],
    1,
    ['What does it mean to reconcile the general ledger?'],
  ),
  q(
    'What is the purpose of variance analysis in budgeting?',
    [
      'To calculate payroll deductions',
      'To record depreciation',
      'To understand why actual results differ from the plan',
      'To issue customer invoices',
    ],
    2,
  ),
  q(
    'Which of these is an example of an operating expense?',
    [
      'Purchase of land',
      'Repayment of a bank loan principal',
      'Issuing new shares',
      'Monthly office rent',
    ],
    3,
  ),
  q(
    'What does EBITDA stand for?',
    [
      'Earnings Before Interest, Taxes, Depreciation and Amortisation',
      'Estimated Balance Including Total Debt and Assets',
      'Earnings Basis In Tax Deductions and Adjustments',
      'Equity Balance In Total Debt Analysis',
    ],
    0,
  ),
  q(
    'Why is segregation of duties important in accounting?',
    [
      'It speeds up data entry',
      'It reduces the risk of fraud and error by splitting responsibilities',
      'It lowers the tax rate',
      'It removes the need for audits',
    ],
    1,
  ),
];

const engineering = [
  q(
    'What does a factor of safety represent in design?',
    [
      "The ratio of a material's strength to the expected load",
      'The total cost of a project',
      'The number of parts in an assembly',
      'The weight of a finished structure',
    ],
    0,
    ['What does the factor of safety tell an engineer?'],
  ),
  q(
    'In engineering drawings, what does third-angle projection determine?',
    [
      'The colour of the part',
      'How the views are arranged on the sheet',
      'The material grade to use',
      'The welding method',
    ],
    1,
  ),
  q(
    'Which of these is a fundamental unit in the SI system?',
    ['Pound', 'Inch', 'Newton', 'Foot'],
    2,
    ['Which of these is an SI unit of force?'],
  ),
  q(
    'What is the primary purpose of a PPE assessment on a worksite?',
    [
      'To reduce project cost',
      'To speed up construction',
      'To increase productivity',
      'To identify hazards and select the right protection for workers',
    ],
    3,
  ),
  q(
    "What does the yield point on a stress-strain curve indicate?",
    [
      'The stress at which a material begins to deform permanently',
      'The point of complete fracture',
      'The maximum operating temperature',
      'The melting point of the material',
    ],
    0,
    ['What happens to a material at its yield point?'],
  ),
  q(
    'Which material property describes resistance to indentation or scratching?',
    ['Ductility', 'Hardness', 'Toughness', 'Density'],
    1,
  ),
  q(
    'What is the purpose of a tolerance on a machined drawing?',
    [
      'To specify the surface colour',
      'To set the delivery date',
      'To define the acceptable range of a dimension',
      'To list the approved supplier',
    ],
    2,
  ),
  q(
    'In a series circuit, how does current behave?',
    [
      'It splits across each component',
      'It stops flowing at the first resistor',
      'It doubles at every resistor',
      'It is the same through every component',
    ],
    3,
    ['How does current behave through components wired in series?'],
  ),
  q(
    "What does Ohm's law state?",
    [
      'Voltage equals current multiplied by resistance',
      'Power equals current plus voltage',
      'Resistance equals voltage plus current',
      'Current equals resistance divided by voltage',
    ],
    0,
    ["Which relationship does Ohm's law describe?"],
  ),
  q(
    'What is the main purpose of root cause analysis in quality engineering?',
    [
      'To assign blame to a team',
      'To identify the underlying reason a problem occurred so it can be prevented',
      'To estimate project cost',
      'To schedule routine maintenance',
    ],
    1,
  ),
  q(
    'Which of these is a common cause of fatigue failure in metals?',
    [
      'A constant static load well below yield',
      'Low ambient humidity',
      'Repeated cyclic loading',
      'Excessive lubrication',
    ],
    2,
  ),
  q(
    'What does a lockout/tagout procedure protect against?',
    [
      'Late deliveries',
      'Budget overruns',
      'Poor document control',
      'The unexpected release of stored energy during maintenance',
    ],
    3,
    ['What hazard does a lockout/tagout procedure address?'],
  ),
  q(
    'What is the function of a fuse in an electrical circuit?',
    [
      'To break the circuit when current exceeds a safe level',
      'To increase the voltage',
      'To store electrical charge',
      'To smooth the current',
    ],
    0,
  ),
  q(
    'Why is a control volume useful in fluid mechanics analysis?',
    [
      'It measures material hardness',
      'It provides a fixed region in which to apply conservation of mass and energy',
      'It sets the pipe colour code',
      'It determines the pump purchase price',
    ],
    1,
  ),
  q(
    'What does the term ductility describe?',
    [
      'The ability to resist heat',
      'The ability to conduct electricity',
      'The ability to deform plastically without breaking',
      'The ability to repel water',
    ],
    2,
    ['What does a ductile material do under load?'],
  ),
  q(
    'Which document typically defines the required quality checks for a manufactured part?',
    [
      'A purchase order',
      'A safety data sheet',
      'A delivery note',
      'An inspection and test plan',
    ],
    3,
  ),
  q(
    'What is the purpose of a foundation in a structure?',
    [
      'To transfer loads safely to the ground',
      "To improve the building's appearance",
      'To reduce the number of floors',
      'To provide ventilation',
    ],
    0,
  ),
  q(
    "Which test is commonly used to measure a material's tensile strength?",
    ['Charpy impact test', 'Tensile test', 'Rockwell hardness test', 'Creep test'],
    1,
    ['Which test determines how strong a material is in tension?'],
  ),
  q(
    'What does a pressure relief valve do?',
    [
      'Increases system pressure',
      'Filters the fluid',
      'Releases excess pressure to prevent overpressure failure',
      'Measures flow rate',
    ],
    2,
  ),
  q(
    'In project planning, what is the critical path?',
    [
      'The cheapest delivery route',
      'The list of approved suppliers',
      'The longest inspection queue',
      'The sequence of tasks that determines the shortest possible project duration',
    ],
    3,
  ),
  q(
    'What is the purpose of grounding electrical equipment?',
    [
      'To provide a safe path for fault current',
      'To increase the supply voltage',
      'To measure the current draw',
      'To reduce equipment cost',
    ],
    0,
  ),
  q(
    'Which of these best describes Six Sigma?',
    [
      'A type of welding process',
      'A methodology to reduce defects and process variation',
      'A grade of steel alloy',
      'A software licence model',
    ],
    1,
  ),
];

const marketing = [
  q(
    'What does SEO stand for?',
    [
      'Search Engine Optimisation',
      'Social Engagement Outreach',
      'Standard Email Operation',
      'Sales Enablement Objective',
    ],
    0,
    ['What does the abbreviation SEO refer to?'],
  ),
  q(
    'Which metric measures the percentage of visitors who leave after viewing only one page?',
    ['Conversion rate', 'Bounce rate', 'Click-through rate', 'Reach'],
    1,
  ),
  q(
    'What does CPC mean in paid advertising?',
    ['Cost per Click-through', 'Customer Purchase Count', 'Cost Per Click', 'Content Performance Curve'],
    2,
    ['In paid media, what does CPC stand for?'],
  ),
  q(
    'What is the primary goal of a landing page?',
    [
      'To list the company history',
      'To host the full website menu',
      'To display all blog posts',
      'To convert visitors towards a specific action',
    ],
    3,
  ),
  q(
    'What does a high bounce rate on a landing page usually suggest?',
    [
      'Visitors are not finding what they expected',
      'The ad budget is too low',
      'The brand logo is missing',
      'The page loads too quickly',
    ],
    0,
    ['What does a high bounce rate usually indicate?'],
  ),
  q(
    'Which of these is an organic marketing channel?',
    [
      'Paid search ads',
      'Unpaid search engine results',
      'Display banner ads',
      'Sponsored social posts',
    ],
    1,
  ),
  q(
    'What is A/B testing used for in marketing?',
    [
      'Measuring payroll costs',
      'Designing logos only',
      'Comparing two versions to see which performs better',
      'Scheduling social posts',
    ],
    2,
  ),
  q(
    'Which metric best measures how often an ad is clicked relative to how often it is shown?',
    ['Impressions', 'Frequency', 'Reach', 'Click-through rate (CTR)'],
    3,
    ['Which metric shows how often an ad is clicked compared with its impressions?'],
  ),
  q(
    'What is a target audience?',
    [
      'The specific group of people a campaign is designed to reach',
      'The total number of website visitors',
      'The list of company employees',
      'The set of direct competitors',
    ],
    0,
  ),
  q(
    'What does conversion rate measure?',
    [
      'The amount spent on advertising',
      'The percentage of visitors who complete a desired action',
      'The number of email subscribers lost',
      'The page load speed',
    ],
    1,
    ['How is conversion rate defined?'],
  ),
  q(
    'Why is keyword research important in SEO?',
    [
      'It sets the advertising budget',
      'It designs the company logo',
      'It reveals the terms people search for so content can target them',
      'It schedules outbound emails',
    ],
    2,
  ),
  q(
    'What is the main purpose of a call to action (CTA)?',
    [
      'To describe the company',
      'To list product features',
      'To display customer testimonials',
      'To prompt the audience to take a specific action',
    ],
    3,
    ['Why is a call to action used on a page?'],
  ),
  q(
    'What does lead nurturing mean?',
    [
      'Building relationships with prospects through consistent, relevant communication',
      'Deleting inactive contacts',
      'Increasing ad spend every week',
      'Renaming old campaigns',
    ],
    0,
  ),
  q(
    'Which of these best describes content marketing?',
    [
      'Buying banner space on websites',
      'Creating valuable content to attract and retain an audience',
      'Cold-calling prospects',
      'Printing brochures only',
    ],
    1,
  ),
  q(
    'What is the purpose of a UTM parameter in a URL?',
    [
      'To encrypt the link',
      'To compress the destination page',
      'To track the source and campaign of traffic in analytics',
      'To shorten the link',
    ],
    2,
    ['Why add UTM parameters to a campaign link?'],
  ),
  q(
    'What do impressions refer to in advertising analytics?',
    [
      'The number of purchases',
      'The number of clicks',
      'The number of emails opened',
      'The number of times an ad is displayed',
    ],
    3,
  ),
  q(
    'Why do marketers use buyer personas?',
    [
      'To represent and understand typical customers so messaging fits them',
      'To calculate taxes',
      'To design office layouts',
      'To track warehouse inventory',
    ],
    0,
  ),
  q(
    'What is a marketing funnel?',
    [
      'A tool for A/B testing',
      'A model describing the stages a customer passes through before purchasing',
      'A type of advertisement format',
      'A customer database',
    ],
    1,
    ['What is the marketing funnel used to describe?'],
  ),
  q(
    'What does engagement rate typically measure on social media?',
    [
      'The cost of each post',
      'The number of followers gained from ads',
      'The level of interaction such as likes, comments and shares relative to reach',
      'The page load time',
    ],
    2,
  ),
  q(
    'Which practice improves email deliverability?',
    [
      'Buying large email lists',
      'Sending the same email every day',
      'Using misleading subject lines',
      'Segmenting the list and sending relevant, permission-based content',
    ],
    3,
  ),
  q(
    'What is the purpose of a brand style guide?',
    [
      'To keep visual and verbal identity consistent across channels',
      'To set employee salaries',
      'To record advertising spend',
      'To store customer data',
    ],
    0,
  ),
  q(
    'Which metric indicates the cost of acquiring one new customer?',
    ['Average order value', 'Customer acquisition cost (CAC)', 'Lifetime value only', 'Gross margin'],
    1,
  ),
];

const education = [
  q(
    'What is differentiated instruction?',
    [
      'Tailoring teaching to meet the varied needs of students',
      'Teaching every student in exactly the same way',
      'Testing students every week',
      'Reducing the amount of curriculum taught',
    ],
    0,
    ['What does differentiating instruction involve?'],
  ),
  q(
    'What is formative assessment?',
    [
      'A final exam at the end of a course',
      'Ongoing assessment used to guide learning during instruction',
      'A standardised test for admissions',
      'A parent-teacher meeting',
    ],
    1,
  ),
  q(
    'Which practice best supports an inclusive classroom?',
    [
      'Ignoring differences between learners',
      'Separating students by ability only',
      'Adapting materials and methods so all learners can participate',
      'Teaching only to the highest-performing students',
    ],
    2,
    ['Which approach best makes a classroom inclusive?'],
  ),
  q(
    'What is scaffolding in teaching?',
    [
      'Decorating the classroom',
      'Grading students on a curve',
      'Assigning more homework',
      'Providing temporary support that is gradually removed as learners gain skill',
    ],
    3,
  ),
  q(
    "According to Bloom's taxonomy, which level involves creating new ideas or products?",
    ['Creating', 'Remembering', 'Understanding', 'Applying'],
    0,
    ["Which level of Bloom's taxonomy involves producing something new?"],
  ),
  q(
    'What is the main purpose of a lesson plan?',
    [
      'To record attendance',
      'To set out learning objectives, activities and assessment for a lesson',
      'To list school holidays',
      'To assign classroom seating',
    ],
    1,
  ),
  q(
    'Which of these is an example of a summative assessment?',
    [
      'A quick thumbs-up check',
      'An exit ticket at the end of a lesson',
      'A final project or end-of-term exam',
      'A mid-lesson quiz',
    ],
    2,
  ),
  q(
    'What does the zone of proximal development describe?',
    [
      'The physical space in a classroom',
      'The time a student spends on homework',
      'The final grade a student is aiming for',
      'The gap between what a learner can do alone and what they can do with guidance',
    ],
    3,
    ['What does the zone of proximal development refer to?'],
  ),
  q(
    'Why is wait time important when asking a question in class?',
    [
      'It gives students time to think before answering',
      'It fills the lesson time',
      'It discourages participation',
      'It speeds up the lesson',
    ],
    0,
  ),
  q(
    'What is a rubric?',
    [
      'A seating chart',
      'A scoring guide that describes levels of performance for a task',
      'A recommended reading list',
      'A behaviour contract',
    ],
    1,
    ['What is a rubric used for?'],
  ),
  q(
    'Which strategy best manages a noisy classroom?',
    [
      'Raising your voice',
      'Ignoring the noise',
      'Establishing clear routines and expectations in advance',
      'Ending the lesson early',
    ],
    2,
  ),
  q(
    'What is the purpose of a think-pair-share activity?',
    [
      'To test students memory',
      'To reduce talking in class',
      'To assign grades quickly',
      'To let students think, discuss with a partner and then share with the class',
    ],
    3,
    ['How does the think-pair-share strategy work?'],
  ),
  q(
    'Which of these best describes a learning objective?',
    [
      'A clear statement of what students should know or be able to do',
      'A list of classroom rules',
      'A summary of the textbook',
      'A timetable of lessons',
    ],
    0,
  ),
  q(
    'What is the benefit of using varied instructional methods?',
    [
      'It shortens the school day',
      'It engages different learners and strengthens understanding',
      'It removes the need for assessment',
      'It reduces teacher preparation',
    ],
    1,
  ),
  q(
    'Which action best supports a student who is struggling with reading?',
    [
      'Skipping them when reading aloud',
      'Giving them much harder books',
      'Providing targeted support and extra practice at their level',
      'Ignoring the difficulty',
    ],
    2,
    ['What is the best support for a student who finds reading difficult?'],
  ),
  q(
    'What is the purpose of an Individual Education Plan (IEP)?',
    [
      'To rank students by ability',
      'To record daily attendance',
      'To assign homework',
      'To document specific supports and goals for a student with identified needs',
    ],
    3,
  ),
  q(
    'Why is constructive feedback important in learning?',
    [
      'It guides improvement with specific, actionable advice',
      'It increases the workload',
      'It discourages effort',
      'It replaces teaching entirely',
    ],
    0,
  ),
  q(
    'What does student-centred learning emphasise?',
    [
      'Lecturing for the whole lesson',
      'Active participation and ownership of learning by students',
      'Silent individual work only',
      'Teacher-only decision making',
    ],
    1,
    ['What does student-centred learning focus on?'],
  ),
  q(
    'Which is the best way to check for understanding during a lesson?',
    [
      'Assume students understood',
      'Wait until the final exam',
      'Use quick checks such as questioning, mini-quizzes or exit tickets',
      'Read the textbook aloud again',
    ],
    2,
  ),
  q(
    'What is universal design for learning (UDL)?',
    [
      'A single teaching method for all students',
      'A standardised testing scheme',
      'A textbook series',
      'A framework that offers multiple ways to engage, represent and express learning',
    ],
    3,
  ),
  q(
    'Why is building positive relationships with students important?',
    [
      'It supports engagement, trust and better learning outcomes',
      'It reduces the need for lesson plans',
      'It guarantees higher test scores',
      'It replaces classroom rules',
    ],
    0,
  ),
  q(
    'What is the purpose of a pre-assessment?',
    [
      'To assign final grades',
      'To identify what students already know before teaching begins',
      'To end a unit of study',
      'To rank the class order',
    ],
    1,
  ),
];

const sales = [
  q(
    'What is a sales pipeline?',
    [
      'A visual representation of prospects moving through stages towards a sale',
      'A list of product prices',
      'A type of employment contract',
      'A log of customer complaints',
    ],
    0,
    ['What is a sales pipeline used for?'],
  ),
  q(
    'What does the acronym CRM stand for?',
    ['Customer Retention Model', 'Customer Relationship Management', 'Company Revenue Metric', 'Client Referral Method'],
    1,
  ),
  q(
    'What is the main purpose of qualifying a lead?',
    [
      'To send them a brochure',
      'To add them to a newsletter',
      'To determine whether they are a good fit and ready to buy',
      'To record their email address',
    ],
    2,
    ['Why do sales teams qualify leads?'],
  ),
  q(
    'In sales, what is objection handling?',
    [
      'Ignoring the customer',
      'Ending the call',
      'Lowering the price immediately',
      "Responding to a customer's concerns in a way that moves the deal forward",
    ],
    3,
  ),
  q(
    'What does upselling mean?',
    [
      'Encouraging a customer to buy a higher-value product or add-on',
      'Selling into a brand new market',
      'Reducing the price to win the deal',
      'Cancelling a customer order',
    ],
    0,
    ['What does upselling involve?'],
  ),
  q(
    'What is a sales quota?',
    [
      'A type of discount',
      'A target amount of sales a representative is expected to achieve',
      'A customer complaint',
      'A training course',
    ],
    1,
  ),
  q(
    'Which behaviour best builds trust with a prospect?',
    [
      'Exaggerating the benefits',
      'Rushing the decision',
      'Listening carefully and offering honest, relevant advice',
      'Avoiding all follow-up',
    ],
    2,
  ),
  q(
    'What is the purpose of a discovery call?',
    [
      'To collect payment',
      'To deliver the final contract',
      'To close the deal immediately',
      "To understand the prospect's needs and challenges",
    ],
    3,
    ['What is the aim of a discovery call?'],
  ),
  q(
    'What does B2B mean in sales?',
    ['Business-to-business', 'Buyer-to-bank', 'Brand-to-brand', 'Back-to-back'],
    0,
  ),
  q(
    'Which metric measures the average value of a closed deal?',
    ['Churn rate', 'Average deal size', 'Lead volume', 'Call duration'],
    1,
    ['Which metric shows the typical value of a closed deal?'],
  ),
  q(
    'What is cold calling?',
    [
      'Calling existing loyal customers',
      'Following up after a purchase',
      'Contacting prospects who have had no prior contact with the business',
      'Calling the customer support line',
    ],
    2,
  ),
  q(
    'What is the best way to handle a price objection?',
    [
      'Lower the price immediately',
      'Ignore the concern',
      'End the conversation',
      'Reinforce the value and return on investment',
    ],
    3,
    ['What is the best way to respond to a price objection?'],
  ),
  q(
    'What does follow-up mean in the sales process?',
    [
      'Reconnecting with a prospect after an initial contact to progress the deal',
      'Sending one email and stopping',
      'Closing the file',
      'Ignoring the lead',
    ],
    0,
  ),
  q(
    'What is a buying signal?',
    [
      'A clear rejection',
      'A cue from the prospect that they are ready to move forward',
      'A discount code',
      'A delivery notice',
    ],
    1,
  ),
  q(
    'Why is it important to keep CRM records up to date?',
    [
      'To increase the advertising budget',
      'To reduce the number of staff needed',
      'To track interactions and manage the pipeline accurately',
      'To design the company website',
    ],
    2,
    ['Why must CRM records be kept current?'],
  ),
  q(
    'What does churn refer to in a subscription business?',
    [
      'New leads gained each month',
      'The total revenue earned',
      'The average deal size',
      'The rate at which customers cancel or stop buying',
    ],
    3,
  ),
  q(
    'What is the purpose of a sales forecast?',
    [
      'To estimate future sales based on the pipeline and trends',
      'To set employee salaries',
      'To record business expenses',
      'To design new products',
    ],
    0,
  ),
  q(
    'Which four areas does the BANT framework use to qualify a lead?',
    [
      'Brand, Ad, Note and Time',
      'Budget, Authority, Need and Timeline',
      'Bonus, Agreement, Next step and Target',
      'Buyer, Amount, Number and Turnaround',
    ],
    1,
    ['What does the BANT framework stand for?'],
  ),
  q(
    'What is consultative selling?',
    [
      'Pushing a product regardless of fit',
      'Always selling the cheapest option',
      "Understanding the customer's needs and recommending a suitable solution",
      'Sending mass emails',
    ],
    2,
  ),
  q(
    'What is the main goal of a sales closing technique?',
    [
      'To extend the negotiation indefinitely',
      'To collect product feedback',
      'To reduce the final price',
      'To guide the prospect to a purchase decision',
    ],
    3,
  ),
  q(
    'Which of these is a key indicator of a healthy pipeline?',
    [
      'Consistent progression of deals through the stages',
      'A large number of stale leads',
      'No new prospects being added',
      'Deals stuck in one stage forever',
    ],
    0,
  ),
  q(
    'Why is referencing a customer success story useful during a sales conversation?',
    [
      'It fills empty time',
      'It provides social proof that the solution works for similar customers',
      'It replaces the product demo',
      'It guarantees a discount',
    ],
    1,
  ),
];

const hospitality = [
  q(
    'What is the primary goal of guest service in hospitality?',
    [
      'To create a positive, memorable experience that meets or exceeds expectations',
      'To minimise all conversation with guests',
      'To reduce the number of staff needed',
      'To increase prices wherever possible',
    ],
    0,
    ['What is the main aim of good guest service?'],
  ),
  q(
    'What is the recommended temperature for safely storing cold food?',
    ['Above 20 C', 'At or below 4 C', 'Between 8 C and 12 C', 'Between 15 C and 18 C'],
    1,
  ),
  q(
    'In a hotel, what does check-in involve?',
    [
      'Cleaning the room',
      'Preparing the final bill only',
      'Registering the guest and providing access to their room',
      'Scheduling housekeeping shifts',
    ],
    2,
    ['What happens during hotel check-in?'],
  ),
  q(
    'What is the food safety danger zone?',
    ['-18 C to 0 C', '0 C to 4 C', '60 C to 100 C', '4 C to 60 C, where bacteria multiply rapidly'],
    3,
  ),
  q(
    'Why is it important to confirm reservation details with a guest?',
    [
      'To prevent errors such as the wrong dates or room type',
      'To increase the room rate',
      'To shorten the length of stay',
      'To reduce housekeeping work',
    ],
    0,
    ['Why should reservation details be confirmed with the guest?'],
  ),
  q(
    'What does upselling mean at a hotel front desk?',
    [
      'Charging extra hidden fees',
      'Offering guests a higher-value room or service',
      'Cancelling existing reservations',
      'Reducing the quality of the room',
    ],
    1,
  ),
  q(
    'What is the correct way to handle a guest complaint?',
    [
      'Ignore it and hope it goes away',
      'Argue with the guest to prove you are right',
      'Listen, apologise sincerely and take prompt action to resolve it',
      'Blame another department',
    ],
    2,
  ),
  q(
    'Which practice helps prevent cross-contamination in the kitchen?',
    [
      'Using the same board for raw meat and salad',
      'Storing raw meat above ready-to-eat food',
      'Wiping your hands on an apron',
      'Using separate colour-coded cutting boards for raw and ready-to-eat food',
    ],
    3,
    ['Which kitchen practice prevents cross-contamination?'],
  ),
  q(
    'What is turn-down service in a hotel?',
    [
      'An evening service that prepares the room for sleep, often with fresh linens or a treat',
      'The main morning cleaning round',
      'The checkout procedure',
      'The luggage handling service',
    ],
    0,
  ),
  q(
    'What does occupancy rate measure in a hotel?',
    [
      'The number of staff on shift',
      'The percentage of rooms that are occupied',
      'The average room price',
      'The number of guest complaints',
    ],
    1,
    ["What does a hotel's occupancy rate show?"],
  ),
  q(
    'Why should food handlers wash their hands frequently?',
    [
      'To keep their hands soft',
      'To save money on gloves',
      'To prevent the spread of harmful bacteria to food',
      'To speed up the pace of service',
    ],
    2,
  ),
  q(
    'What should a front desk agent do when a guest is arriving before their room is ready?',
    [
      'Ask the guest to leave and come back later',
      'Ignore the guest until the room is ready',
      'Charge the full rate without explanation',
      'Apologise, store their luggage and notify them as soon as the room is ready',
    ],
    3,
    ['What should the front desk do if a room is not ready when a guest arrives?'],
  ),
  q(
    'What is the correct way to store cleaning chemicals?',
    [
      'In clearly labelled containers away from food and guests',
      'Right next to food supplies',
      'In unlabelled bottles',
      'In guest bathrooms',
    ],
    0,
  ),
  q(
    'What does RevPAR measure in hotel management?',
    ['The total number of rooms', 'Revenue per available room', 'The cost of cleaning a room', 'The number of repeat guests'],
    1,
  ),
  q(
    'Which action best ensures guest safety during a fire alarm?',
    [
      'Ask guests to keep cooking',
      'Take the lift to the ground floor immediately',
      'Follow the emergency evacuation plan and direct guests to safety',
      'Wait for instructions from other guests',
    ],
    2,
    ['What is the correct action when the fire alarm sounds in a hotel?'],
  ),
  q(
    'What is the purpose of a HACCP plan in a food business?',
    [
      'To set menu prices',
      'To schedule staff shifts',
      'To design the kitchen layout',
      'To identify and control food safety hazards',
    ],
    3,
  ),
  q(
    'Why is a warm, friendly greeting important at the front desk?',
    [
      'It creates a strong first impression and makes guests feel welcome',
      'It fills awkward silence',
      'It speeds up the checkout process',
      'It reduces the staff workload',
    ],
    0,
  ),
  q(
    'What should you do before entering an occupied guest room?',
    [
      'Walk straight in',
      'Knock and announce yourself, then wait for permission',
      'Open the door quietly and enter',
      'Call from the corridor and enter immediately',
    ],
    1,
    ['What should you do before going into an occupied guest room?'],
  ),
  q(
    'Which of these is a key part of food hygiene when serving?',
    [
      'Reusing dirty plates without washing',
      'Serving food with bare hands whenever possible',
      'Using clean utensils and avoiding bare-hand contact with ready-to-eat food',
      'Keeping food uncovered on the counter',
    ],
    2,
  ),
  q(
    'What is overbooking in a hotel?',
    [
      'Blocking rooms for maintenance',
      'Offering a promotional discount',
      'Reducing room rates for a season',
      'Accepting more reservations than there are available rooms',
    ],
    3,
  ),
  q(
    'Why is accurate record keeping important at a hotel front desk?',
    [
      'It supports billing, guest requests and smooth daily operations',
      'It reduces the number of staff required',
      'It increases room prices automatically',
      'It replaces the need for housekeeping',
    ],
    0,
  ),
  q(
    "What is the best response when you do not know the answer to a guest's question?",
    [
      'Guess or make something up',
      'Find out from the right person or source and follow up promptly',
      'Tell the guest it is not your job',
      'Ignore the question and move on',
    ],
    1,
  ),
];

const oilAndGas = [
  q(
    'In the oil and gas industry, what does the unit bbl stand for?',
    ['Barrel', 'Billion litres', 'Barometric level', 'Blend base liquid'],
    0,
    ['Which unit of volume is written as bbl in oil and gas reporting?'],
  ),
  q(
    'Which segment of the oil and gas industry covers exploration and production?',
    ['Downstream', 'Midstream', 'Upstream', 'Retail'],
    2,
    ['Exploration and production activity belongs to which part of the industry?'],
  ),
  q(
    'In oil and gas, what does the abbreviation HSE stand for?',
    [
      'Heavy Support Equipment',
      'Health, Safety and Environment',
      'High Sulphur Emission',
      'Hydraulic System Engineering',
    ],
    1,
  ),
  q(
    'What is the main purpose of a permit-to-work system on an oil and gas site?',
    [
      'To track employee working hours',
      'To order spare parts',
      'To schedule staff holidays',
      'To formally authorise and control high-risk work',
    ],
    3,
    ['Why must high-risk tasks be covered by a permit-to-work before they begin?'],
  ),
  q(
    'Why is a flare stack used on a production facility?',
    [
      'To store crude oil',
      'To safely burn off excess or relief gases',
      'To generate drinking water',
      'To cool down pipelines',
    ],
    1,
    ['What is the purpose of a flare on an oil and gas facility?'],
  ),
  q(
    'Which of these is a common use of LPG?',
    ['Cooking and heating fuel', 'Engine lubricant', 'Concrete additive', 'Pipeline coating'],
    0,
  ),
  q(
    'What is the role of a pressure safety valve on a vessel?',
    [
      'It measures temperature',
      'It filters crude oil',
      'It releases pressure to prevent overpressure',
      'It increases flow rate',
    ],
    2,
    ['How does a pressure safety valve protect equipment?'],
  ),
  q(
    'What does the wellhead refer to?',
    [
      'The top of a well where it reaches the surface',
      'A type of drilling bit',
      'A storage tank',
      'An offshore crane',
    ],
    0,
  ),
  q(
    'What is drilling mud primarily used for?',
    [
      'To paint and protect the rig floor',
      'To lubricate and cool the drill bit and carry cuttings to the surface',
      'To seal the reservoir permanently',
      'To power the rig generators',
    ],
    1,
    ['Which task does drilling mud perform during drilling?'],
  ),
  q(
    'At a refinery, what is distillation used for?',
    [
      'Storing finished products',
      'Drilling new wells',
      'Separating crude oil into different fractions',
      'Compressing natural gas',
    ],
    2,
  ),
  q(
    'Which practice best helps prevent pipeline corrosion?',
    [
      'Ignoring humidity',
      'Increasing internal pressure',
      'Removing all insulation',
      'Applying protective coatings and cathodic protection',
    ],
    3,
  ),
  q(
    'What is a blowout preventer used for?',
    [
      'To stop an uncontrolled release of fluids from a well',
      'To measure oil density',
      'To load tankers',
      'To treat wastewater',
    ],
    0,
    ['Which equipment is fitted to shut in a well and prevent a blowout?'],
  ),
  q(
    'Which personal protective equipment is essential on an oil and gas site?',
    [
      'Flip-flops and a t-shirt',
      'Hard hat, safety glasses and steel-toe boots',
      'A formal suit',
      'Cotton gloves only',
    ],
    1,
  ),
  q(
    'What is the main component of natural gas?',
    ['Propane', 'Butane', 'Methane', 'Ethanol'],
    2,
  ),
  q(
    'What does API gravity describe about crude oil?',
    [
      'Its temperature',
      'Its colour only',
      'Its sulphur content',
      'Its relative density compared with water',
    ],
    3,
  ),
  q(
    'What distinguishes sour crude oil?',
    ['High sulphur content', 'Low sulphur content', 'High water content', 'Low density'],
    0,
    ['What makes crude oil sour rather than sweet?'],
  ),
  q(
    'Why is water injected into a reservoir during secondary recovery?',
    [
      'To add colour to the crude',
      'To maintain pressure and push oil toward the wells',
      'To cool the reservoir',
      'To create new oil underground',
    ],
    1,
  ),
  q(
    'Before entering a confined space, what must be done first?',
    [
      'Start welding right away',
      'Switch on every light',
      'Test the atmosphere and obtain an entry permit',
      'Turn off all ventilation',
    ],
    2,
    ['Which step must come before anyone enters a confined space?'],
  ),
  q(
    'What is a tank gauge used to measure?',
    [
      'The wind speed',
      'The number of workers on site',
      'The pipeline diameter',
      'The level of liquid in a storage tank',
    ],
    3,
  ),
  q(
    'In pipelines, what is a pig used for?',
    [
      'Cleaning, inspecting or separating products inside the pipeline',
      'Sealing the ends of the pipe',
      'Measuring wind direction',
      'Mixing chemicals in a tank',
    ],
    0,
    ['Why is a pipeline pig run through a line?'],
  ),
  q(
    'Which three elements make up the fire triangle?',
    ['Water, sand and foam', 'Fuel, heat and oxygen', 'Oil, gas and water', 'Air, light and dust'],
    1,
  ),
  q(
    'Why is crude oil sold by volume at a standard temperature?',
    [
      'Because weight is never measured',
      'Because it looks better on paper',
      'Because volume changes with temperature',
      'Because it is only a legal formality',
    ],
    2,
    ['Why are crude oil volumes adjusted to a standard temperature before sale?'],
  ),
];

const hr = [
  q(
    'What does the abbreviation HR stand for in a workplace?',
    ['Human Resources', 'Hiring Registry', 'Human Reliability', 'High Retention'],
    0,
    ['In an organisation, what do the letters HR stand for?'],
  ),
  q(
    'What is the main purpose of onboarding a new employee?',
    [
      'To replace the interview stage',
      'To help a new hire settle in, learn the role and become productive',
      'To calculate final pay',
      'To record annual leave',
    ],
    1,
    ['Why do organisations run an onboarding programme for new hires?'],
  ),
  q(
    'Which question is inappropriate to ask a candidate during an interview?',
    [
      'Tell me about your experience in this role',
      'What attracted you to this job?',
      'Are you planning to start a family soon?',
      'Describe a challenge you solved',
    ],
    2,
  ),
  q(
    'What is the purpose of a job description?',
    [
      'To advertise the company logo',
      'To list the salary only',
      'To record staff attendance',
      'To define the duties, responsibilities and requirements of a role',
    ],
    3,
  ),
  q(
    'What is a probation period?',
    [
      'A trial period to assess whether a new hire is suitable for the role',
      'A mandatory annual holiday',
      'A type of pension scheme',
      'A salary bonus',
    ],
    0,
    ['Why do many employers set a probation period for a new hire?'],
  ),
  q(
    'What is the best way to handle an employee grievance?',
    [
      'Ignore it until it goes away',
      'Listen, investigate fairly and respond within a stated timeline',
      'Dismiss the employee immediately',
      'Post it on the notice board',
    ],
    1,
  ),
  q(
    'What is the main purpose of a performance appraisal?',
    [
      'To reduce salaries',
      'To decide who to dismiss',
      'To review performance and agree on development goals',
      'To count working days',
    ],
    2,
  ),
  q(
    'How should confidential employee records be handled?',
    [
      'Share them with anyone who asks',
      'Post them on the staff intranet',
      'Sell them to recruiters',
      'Keep them secure and access them only on a need-to-know basis',
    ],
    3,
  ),
  q(
    'What does gross pay mean?',
    ['Pay before any deductions', 'Pay after tax', 'Pay for overtime only', 'The annual bonus'],
    0,
  ),
  q(
    'What is the purpose of an exit interview?',
    [
      'To negotiate a higher salary',
      'To understand why the employee is leaving and gather feedback',
      'To reassign the employee',
      'To extend the probation period',
    ],
    1,
  ),
  q(
    'Which is a lawful basis for keeping an applicant CV on file?',
    [
      'Because it might be useful one day',
      'Only if the person is a friend',
      'Consent from the applicant or a genuine recruiting purpose',
      'So it can be shared with other companies',
    ],
    2,
  ),
  q(
    'What does employee turnover measure?',
    [
      'Total salary cost',
      'The number of job applicants',
      'Training hours delivered',
      'The rate at which employees leave and are replaced',
    ],
    3,
    ['Which figure shows how quickly staff leave a company and are replaced?'],
  ),
  q(
    'What is the best first step when filling a vacancy?',
    [
      'Define the role and the skills the job needs',
      'Offer the job to a friend',
      'Post the salary and nothing else',
      'Cancel the other recruitment',
    ],
    0,
  ),
  q(
    'What is a key part of HR responsibility in payroll?',
    [
      'To audit the company accounts',
      'To ensure employees are paid accurately and on time with the correct deductions',
      'To design product packaging',
      'To manage the company website',
    ],
    1,
  ),
  q(
    'What does notice period refer to?',
    [
      'The time taken to reply to an email',
      'The daily lunch break',
      'The time an employee must work after resigning before leaving',
      'A holiday allowance',
    ],
    2,
  ),
  q(
    'Which behaviour shows good employee relations?',
    [
      'Avoiding all communication',
      'Making decisions without consultation',
      'Blaming staff publicly',
      'Communicating clearly and fairly and treating people with respect',
    ],
    3,
  ),
  q(
    'Which is best practice in a fair disciplinary process?',
    [
      'Give the employee notice of the issue and a chance to respond',
      'Decide the outcome before hearing the employee',
      'Ask unrelated colleagues to vote',
      'Ignore the employee performance record',
    ],
    0,
    ['How can an employer make a disciplinary process fair to the employee?'],
  ),
  q(
    'What does shortlisting mean in recruitment?',
    [
      'Rejecting every applicant',
      'Selecting the candidates who best match the role for interview',
      'Hiring someone without an interview',
      'Writing the job advert',
    ],
    1,
  ),
  q(
    'What is an important part of a safe workplace from an HR point of view?',
    [
      'Longer working hours',
      'Fewer rest breaks',
      'Clear health and safety policies and training',
      'Removing all safety signage',
    ],
    2,
  ),
  q(
    'What does equal opportunity mean in hiring?',
    [
      'Hiring only relatives',
      'Preferring one gender',
      'Ignoring qualifications',
      'Assessing every candidate fairly without discrimination',
    ],
    3,
  ),
  q(
    'When is a work reference usually requested?',
    [
      'After the interview, before or as part of the job offer',
      'Before the job is advertised',
      'Only after the employee resigns',
      'Never',
    ],
    0,
  ),
  q(
    'What is the purpose of a training needs analysis?',
    [
      'To lower staff pay',
      'To identify skills gaps and plan the training required',
      'To choose office furniture',
      'To write job adverts',
    ],
    1,
    ['Why does HR carry out a training needs analysis?'],
  ),
];

// One pool per category used in seed.js.
export const screeningPools = {
  Technology: technology,
  Healthcare: healthcare,
  Finance: finance,
  Engineering: engineering,
  Marketing: marketing,
  Education: education,
  Sales: sales,
  Hospitality: hospitality,
  'Oil & Gas': oilAndGas,
  HR: hr,
};

export default screeningPools;
