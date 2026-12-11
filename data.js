// Edvinci AI Hackathon 2026 — PS-01 Education
// Smart Placement Readiness Score — static data (no network, no server).
// Author: Komma Sasikumar Yadav (solo)

const s = (name, weight, aliases, action) => ({ name, weight, aliases, action });

export const ROLES = {
  "Frontend Developer": {
    skills: [
      s("HTML5", 3, ["html5", "html"], "Build a semantic, accessible landing page using header, main, nav and form elements."),
      s("CSS3", 3, ["css3", "css", "flexbox", "css grid"], "Recreate three layouts from scratch using Flexbox and CSS Grid without a framework."),
      s("JavaScript", 3, ["javascript", "es6", "js"], "Solve 20 DOM and array-method exercises (map, filter, reduce) on a practice site."),
      s("TypeScript", 2, ["typescript"], "Convert a small JavaScript project to TypeScript and fix every type error it reports."),
      s("React", 3, ["react", "react.js", "reactjs"], "Build a to-do app in React with components, props, useState and useEffect."),
      s("Next.js", 2, ["next.js", "nextjs"], "Deploy a Next.js blog with file-based routing and one server-rendered page."),
      s("Responsive Design", 2, ["responsive design", "responsive", "media queries", "mobile-first"], "Make an existing page work at 360px, 768px and 1280px using media queries."),
      s("Accessibility", 2, ["accessibility", "a11y", "aria", "wcag"], "Audit a page with keyboard-only navigation and fix labels, focus order and contrast."),
      s("Git", 2, ["git", "github"], "Practise branch, commit, merge and pull-request flow on a personal GitHub repo."),
      s("REST APIs", 2, ["rest api", "rest apis", "restful", "fetch api", "axios"], "Fetch and render data from a public REST API with loading and error states."),
      s("State Management", 1, ["redux", "zustand", "context api", "state management"], "Add Redux Toolkit or Zustand to a React app and move shared state into the store."),
      s("Testing", 1, ["jest", "vitest", "testing library", "unit testing"], "Write Jest tests for five utility functions, including edge cases."),
      s("Performance Optimization", 1, ["performance optimization", "lighthouse", "web vitals", "lazy loading"], "Run Lighthouse on a page and fix its top three performance warnings."),
      s("UI/UX Design", 1, ["figma", "ui/ux", "ui design", "ux design"], "Design one mobile screen in Figma, then build it pixel-close in HTML/CSS."),
    ],
  },
  "Backend Developer": {
    skills: [
      s("Node.js", 3, ["node.js", "nodejs", "node"], "Build a Node.js HTTP server that serves JSON without any framework first."),
      s("Express", 3, ["express", "express.js"], "Build a CRUD REST API with Express routes, middleware and error handling."),
      s("Python", 2, ["python"], "Write Python scripts for file handling, dictionaries and API calls."),
      s("Java", 2, ["java", "spring boot", "spring"], "Build a small Spring Boot REST endpoint with a controller and service layer."),
      s("SQL", 3, ["sql", "mysql"], "Practise JOIN, GROUP BY and subqueries on 20 SQL exercises."),
      s("PostgreSQL", 2, ["postgresql", "postgres"], "Design a normalised PostgreSQL schema for a library or shop and query it."),
      s("MongoDB", 2, ["mongodb", "mongo", "mongoose"], "Model documents in MongoDB and implement CRUD with Mongoose schemas."),
      s("REST APIs", 3, ["rest api", "rest apis", "restful", "api design"], "Design REST endpoints with correct status codes and test them in Postman."),
      s("Authentication", 2, ["authentication", "jwt", "oauth", "bcrypt"], "Add JWT login with hashed passwords (bcrypt) to an Express API."),
      s("Docker", 2, ["docker", "containers", "dockerfile"], "Write a Dockerfile for your API and run it with docker compose plus a database."),
      s("Git", 2, ["git", "github"], "Practise branch, commit, merge and pull-request flow on a personal GitHub repo."),
      s("Data Structures", 2, ["data structures", "algorithms", "dsa"], "Solve two DSA problems a day: arrays, hash maps, stacks and trees first."),
      s("System Design", 1, ["system design", "scalability", "caching", "redis"], "Sketch how a URL shortener scales: database, cache and load balancer."),
      s("Testing", 1, ["jest", "unit testing", "pytest", "api testing"], "Write automated tests for five API endpoints, including failure cases."),
    ],
  },
  "Full Stack Developer": {
    skills: [
      s("HTML5", 2, ["html5", "html"], "Build a semantic, accessible landing page using header, main, nav and form elements."),
      s("CSS3", 2, ["css3", "css", "flexbox", "css grid", "tailwind"], "Recreate three layouts from scratch using Flexbox and CSS Grid."),
      s("JavaScript", 3, ["javascript", "es6", "js"], "Solve 20 DOM and array-method exercises (map, filter, reduce)."),
      s("React", 3, ["react", "react.js", "reactjs"], "Build a React front end that talks to your own API with loading/error states."),
      s("Node.js", 3, ["node.js", "nodejs", "node"], "Build a Node.js server that serves JSON and handles errors cleanly."),
      s("Express", 2, ["express", "express.js"], "Build a CRUD REST API with Express routes, middleware and validation."),
      s("SQL", 2, ["sql", "mysql", "postgresql", "postgres"], "Practise JOIN, GROUP BY and subqueries on 20 SQL exercises."),
      s("MongoDB", 2, ["mongodb", "mongo", "mongoose"], "Model documents in MongoDB and implement CRUD with Mongoose schemas."),
      s("REST APIs", 3, ["rest api", "rest apis", "restful"], "Design REST endpoints with correct status codes and test them in Postman."),
      s("Git", 2, ["git", "github"], "Practise branch, commit, merge and pull-request flow on a personal GitHub repo."),
      s("TypeScript", 2, ["typescript"], "Convert a small JavaScript project to TypeScript and fix every type error."),
      s("Docker", 1, ["docker", "dockerfile", "containers"], "Write a Dockerfile for your app and run app + database with docker compose."),
      s("Authentication", 2, ["authentication", "jwt", "oauth", "bcrypt"], "Add JWT login with hashed passwords (bcrypt) end to end."),
      s("Deployment", 1, ["deployment", "vercel", "render", "netlify", "aws", "ci/cd"], "Deploy your full-stack app publicly and add a CI check on every push."),
    ],
  },
  "Data Analyst": {
    skills: [
      s("Excel", 3, ["excel", "spreadsheet", "pivot table", "vlookup"], "Build a pivot-table dashboard in Excel from a messy sales dataset."),
      s("SQL", 3, ["sql", "mysql", "postgresql"], "Practise JOIN, GROUP BY, window functions on 20 SQL exercises."),
      s("Python", 3, ["python"], "Write Python scripts to load, clean and summarise a CSV file."),
      s("Pandas", 3, ["pandas"], "Clean a real dataset with Pandas: missing values, duplicates, groupby."),
      s("Statistics", 2, ["statistics", "probability", "hypothesis testing", "regression"], "Revise mean/median, distributions and hypothesis tests with worked examples."),
      s("Data Visualization", 2, ["data visualization", "data visualisation", "matplotlib", "seaborn", "charts"], "Create five clear charts (bar, line, scatter, histogram, heatmap) with titles."),
      s("Power BI", 2, ["power bi", "powerbi", "dax"], "Build a Power BI report with slicers, measures (DAX) and a summary page."),
      s("Tableau", 1, ["tableau"], "Recreate one dashboard in Tableau Public and publish it."),
      s("NumPy", 1, ["numpy"], "Practise NumPy array operations, broadcasting and basic linear algebra."),
      s("Data Cleaning", 2, ["data cleaning", "data wrangling", "etl"], "Document a cleaning checklist and apply it to a dirty dataset end to end."),
      s("A/B Testing", 1, ["a/b testing", "ab testing", "experimentation"], "Design an A/B test: hypothesis, metric, sample size and decision rule."),
      s("Machine Learning Basics", 1, ["machine learning", "scikit-learn", "sklearn"], "Train a scikit-learn classifier and explain accuracy vs. precision/recall."),
      s("Business Communication", 2, ["communication", "presentation", "stakeholder", "storytelling"], "Write a one-page insight summary: finding, evidence, recommendation."),
      s("Git", 1, ["git", "github"], "Version your notebooks and SQL scripts in a GitHub repo with a README."),
    ],
  },
  "AI/ML Engineer": {
    skills: [
      s("Python", 3, ["python"], "Write clean Python with functions, classes and virtual environments."),
      s("Machine Learning", 3, ["machine learning", "ml models", "supervised learning"], "Train and compare three classifiers on one dataset and report metrics."),
      s("Deep Learning", 2, ["deep learning", "neural networks", "neural network"], "Build a small neural network and explain epochs, loss and overfitting."),
      s("TensorFlow", 2, ["tensorflow", "keras"], "Train an image classifier with Keras and plot training/validation loss."),
      s("PyTorch", 2, ["pytorch", "torch"], "Implement a PyTorch training loop with Dataset and DataLoader."),
      s("Scikit-learn", 3, ["scikit-learn", "sklearn"], "Build a scikit-learn pipeline with scaling, model and cross-validation."),
      s("Pandas", 2, ["pandas"], "Clean and explore a dataset with Pandas before modelling it."),
      s("NumPy", 2, ["numpy"], "Practise NumPy array operations and vectorised computation."),
      s("Statistics", 2, ["statistics", "probability", "hypothesis testing"], "Revise distributions, p-values and confidence intervals with examples."),
      s("SQL", 1, ["sql", "mysql", "postgresql"], "Practise JOIN and GROUP BY to extract training data from tables."),
      s("NLP", 2, ["nlp", "natural language processing", "transformers", "llm"], "Fine-tune or call a transformer model for text classification."),
      s("Computer Vision", 1, ["computer vision", "opencv", "image classification", "cnn"], "Build an OpenCV pipeline: load, resize, detect edges/faces."),
      s("Model Deployment", 2, ["model deployment", "fastapi", "flask", "mlops", "docker"], "Serve a trained model behind a FastAPI endpoint and test it."),
      s("Git", 1, ["git", "github"], "Version experiments in GitHub with a README documenting results."),
    ],
  },
};

export const QUIZ = [
  { id: "q1", category: "Quantitative", question: "What is 15% of 200?", options: ["20", "25", "30", "35"], answer: 2, explanation: "15% of 200 = 0.15 × 200 = 30." },
  { id: "q2", category: "Quantitative", question: "A train travels at 60 km/h for 2.5 hours. How far does it go?", options: ["120 km", "150 km", "180 km", "90 km"], answer: 1, explanation: "Distance = speed × time = 60 × 2.5 = 150 km." },
  { id: "q3", category: "Quantitative", question: "What is the average of 10, 20, 30 and 40?", options: ["20", "25", "30", "35"], answer: 1, explanation: "Sum = 100, count = 4, average = 100 ÷ 4 = 25." },
  { id: "q4", category: "Quantitative", question: "If a coin is tossed once, what is the probability of getting heads?", options: ["1/4", "1/3", "1/2", "1"], answer: 2, explanation: "One favourable outcome out of two equally likely outcomes = 1/2." },
  { id: "q5", category: "Logical", question: "What comes next in the series 2, 6, 12, 20, 30, …?", options: ["36", "40", "42", "44"], answer: 2, explanation: "Differences increase by 2: +4, +6, +8, +10, so next +12 → 42." },
  { id: "q6", category: "Logical", question: "All roses are flowers. Some flowers fade quickly. Which conclusion must be true?", options: ["All roses fade quickly", "Some roses fade quickly", "No rose fades quickly", "None of these must be true"], answer: 3, explanation: "The fading flowers may not be roses, so no conclusion about roses must follow." },
  { id: "q7", category: "Logical", question: "If CAT is coded by letter positions as 3-1-20, how is DOG coded?", options: ["4-15-7", "4-14-7", "5-15-7", "4-15-8"], answer: 0, explanation: "D=4, O=15, G=7 in the alphabet." },
  { id: "q8", category: "Verbal", question: "Choose the synonym of 'Rapid'.", options: ["Slow", "Fast", "Weak", "Late"], answer: 1, explanation: "'Rapid' means fast or quick." },
  { id: "q9", category: "Verbal", question: "Choose the antonym of 'Scarce'.", options: ["Rare", "Plentiful", "Costly", "Empty"], answer: 1, explanation: "'Scarce' means in short supply; its opposite is plentiful." },
  { id: "q10", category: "Verbal", question: "She ___ to school every day.", options: ["go", "goes", "going", "gone"], answer: 1, explanation: "With third-person singular 'she' in present simple, use 'goes'." },
];

const GENERIC_MOCK = [
  "Tell me about yourself in two minutes.",
  "Describe a challenging project you built and what you learned.",
  "Why should we hire you for this role?",
];

export const MOCK_QUESTIONS = {
  "Frontend Developer": [
    ...GENERIC_MOCK,
    "Explain the difference between state and props in React.",
    "How do you make a web page responsive and accessible?",
    "How would you debug a page that loads slowly?",
  ],
  "Backend Developer": [
    ...GENERIC_MOCK,
    "How do you design a REST API for a to-do application?",
    "Explain authentication vs. authorisation, and how JWT works.",
    "When would you choose SQL over MongoDB, and why?",
  ],
  "Full Stack Developer": [
    ...GENERIC_MOCK,
    "Walk me through how data flows in your full-stack project, browser to database.",
    "How do you handle login and protect routes end to end?",
    "How did you deploy your project, and what broke along the way?",
  ],
  "Data Analyst": [
    ...GENERIC_MOCK,
    "How do you clean a messy dataset before analysing it?",
    "Explain a JOIN in SQL with an example.",
    "How would you present a surprising insight to a non-technical manager?",
  ],
  "AI/ML Engineer": [
    ...GENERIC_MOCK,
    "Explain overfitting and how you prevent it.",
    "How do you choose between accuracy, precision and recall?",
    "Describe an ML project: data, model, evaluation and deployment.",
  ],
};

export const SAMPLE_RESUME = `Komma Sasikumar Yadav — Full Stack Developer
Skills: HTML, CSS, JavaScript, React, Node.js, Express, MongoDB, REST APIs, Git and GitHub.
Projects: Built a job-tracking web app with React and Express, a REST API for
a to-do app, and responsive dashboards. Strong in data structures basics,
communication and presentation.`;

export const I18N = {
  en: {
    title: "Smart Placement Readiness Score",
    subtitle: "Resume skills + aptitude + mock interview — one honest readiness score.",
    roleLabel: "Target role",
    resumeHeading: "1. Resume analysis",
    resumeLabel: "Paste your resume text",
    sampleBtn: "Use sample resume",
    analyzeBtn: "Analyse resume",
    matched: "Matched skills",
    missing: "Skill gap — learn these next",
    aptitudeHeading: "2. Aptitude mini-quiz",
    submitQuiz: "Submit quiz",
    mockHeading: "3. Mock interview self-rating",
    mockHint: "Rate your answer to each question from 1 (weak) to 5 (strong).",
    overallHeading: "Overall Placement Readiness",
    planHeading: "Your improvement plan",
    resumeScore: "Resume",
    aptitudeScore: "Aptitude",
    mockScore: "Mock interview",
  },
  hi: {
    title: "स्मार्ट प्लेसमेंट तैयारी स्कोर",
    subtitle: "रिज़्यूमे कौशल + योग्यता + मॉक इंटरव्यू — एक सच्चा तैयारी स्कोर।",
    roleLabel: "लक्षित भूमिका",
    resumeHeading: "1. रिज़्यूमे विश्लेषण",
    resumeLabel: "अपने रिज़्यूमे का टेक्स्ट यहाँ डालें",
    sampleBtn: "नमूना रिज़्यूमे उपयोग करें",
    analyzeBtn: "रिज़्यूमे का विश्लेषण करें",
    matched: "मिले हुए कौशल",
    missing: "कौशल अंतर — आगे ये सीखें",
    aptitudeHeading: "2. योग्यता मिनी-क्विज़",
    submitQuiz: "क्विज़ जमा करें",
    mockHeading: "3. मॉक इंटरव्यू स्व-मूल्यांकन",
    mockHint: "प्रत्येक प्रश्न के अपने उत्तर को 1 (कमज़ोर) से 5 (मज़बूत) तक रेट करें।",
    overallHeading: "कुल प्लेसमेंट तैयारी",
    planHeading: "आपकी सुधार योजना",
    resumeScore: "रिज़्यूमे",
    aptitudeScore: "योग्यता",
    mockScore: "मॉक इंटरव्यू",
  },
  te: {
    title: "స్మార్ట్ ప్లేస్‌మెంట్ సంసిద్ధత స్కోర్",
    subtitle: "రెజ్యూమే నైపుణ్యాలు + అభిరుచి + మాక్ ఇంటర్వ్యూ — ఒక నిజాయితీ సంసిద్ధత స్కోర్.",
    roleLabel: "లక్ష్య పాత్ర",
    resumeHeading: "1. రెజ్యూమే విశ్లేషణ",
    resumeLabel: "మీ రెజ్యూమే టెక్స్ట్‌ను ఇక్కడ అతికించండి",
    sampleBtn: "నమూనా రెజ్యూమే వాడండి",
    analyzeBtn: "రెజ్యూమే విశ్లేషించండి",
    matched: "సరిపోలిన నైపుణ్యాలు",
    missing: "నైపుణ్య లోటు — తర్వాత ఇవి నేర్చుకోండి",
    aptitudeHeading: "2. అభిరుచి మినీ-క్విజ్",
    submitQuiz: "క్విజ్ సమర్పించండి",
    mockHeading: "3. మాక్ ఇంటర్వ్యూ స్వీయ-రేటింగ్",
    mockHint: "ప్రతి ప్రశ్నకు మీ సమాధానాన్ని 1 (బలహీనం) నుండి 5 (బలం) వరకు రేట్ చేయండి.",
    overallHeading: "మొత్తం ప్లేస్‌మెంట్ సంసిద్ధత",
    planHeading: "మీ మెరుగుదల ప్రణాళిక",
    resumeScore: "రెజ్యూమే",
    aptitudeScore: "అభిరుచి",
    mockScore: "మాక్ ఇంటర్వ్యూ",
  },
};
