/** Fields shown as circles in the project graph, and the links between them. */
export const DOMAINS = [
  ['ml', 'Machine learning'],
  ['dl', 'Deep learning'],
  ['nlp', 'NLP'],
  ['cv', 'Computer vision'],
  ['rl', 'Reinforcement learning'],
  ['gen', 'Generative AI'],
  ['ds', 'Data science'],
  ['llm', 'LLMs'],
];
export const DOMAIN_EDGES = [
  ['ml', 'dl'],
  ['dl', 'nlp'],
  ['dl', 'cv'],
  ['ml', 'rl'],
  ['dl', 'gen'],
  ['ml', 'ds'],
  ['nlp', 'llm'],
  ['gen', 'llm'],
  ['ds', 'cv'],
];

export const GROUPS = ['AI reliability', 'Developer tools', 'Data science', 'Campus'];
export const TARGET = 'March 2027';
/** A club repository, or the club's GitHub page when no name is given. */
export const repoUrl = (repo = '') => 'https://github.com/coep-dsai/' + repo;

// Adapted from the club's 2026–27 project problem statements. The fields are
// our own reading of each brief. TODO: project teams to confirm their entries.
// `repo` is the repository name under github.com/coep-dsai.
export const PROJECTS = [
  {
    id: 'self-correcting-rag',
    repo: 'self-correcting-rag-system',
    title: 'Self-Correcting RAG System',
    group: 'AI reliability',
    fields: ['llm', 'nlp', 'gen'],
    summary: 'Answers questions from documents, checks its own evidence, and says when it doesn’t know.',
    problem: 'Most document chatbots trust whatever their search returns. When a question is vague, or the answer isn’t in the files, they reply anyway, confidently and wrongly.',
    steps: [
      'Search the documents',
      'Score whether the results answer the question',
      'If not, reword the question and search again',
      'Check each sentence against the source and cite it',
    ],
    features: [
      'Citations that open the exact page',
      'An honest “I don’t know” when the evidence is missing',
      'A visible trace of each search and retry',
      'A benchmark against ordinary RAG',
    ],
    stack: 'Python, LangGraph, Qdrant or ChromaDB, RAGAS, FastAPI',
  },
  {
    id: 'adaptive-auto-harness',
    repo: 'adaptive-auto-harness',
    title: 'Adaptive Auto-Harness',
    group: 'AI reliability',
    fields: ['llm', 'ml', 'ds'],
    summary: 'Finds out why an AI agent fails, then tests fixes to its setup and keeps the ones that help.',
    problem: 'AI agents often fail because of unclear instructions, vague tool descriptions or weak error handling, not the model itself. Fixing that by hand takes weeks of trial and error.',
    steps: [
      'Run the agent on a set of test tasks',
      'Record its failures and group them by cause',
      'Propose changes to its prompts, tools and retries',
      'Keep the changes that pass unseen tests',
    ],
    features: [
      'Isolated runs with time and resource limits',
      'A full log of every step, error and token',
      'A dashboard comparing each version',
      'Export of the best setup as JSON, YAML or Python',
    ],
    stack: 'Python, LangGraph, Docker, Inspect AI, MLflow or SQLite',
  },
  {
    id: 'llm-hallucination-detection',
    repo: 'llm-hallucination-detection',
    title: 'LLM Hallucination Detection',
    group: 'AI reliability',
    fields: ['llm', 'nlp', 'ml'],
    summary: 'Scores how reliable each part of an AI answer is, so you know what to double-check.',
    problem: 'Language models sound just as sure when they invent a citation as when they state a fact. Everyday chats rarely come with a source to check against.',
    steps: [
      'Ask a factual question',
      'Measure the model’s confidence, or compare several answers',
      'Score how uncertain each claim is',
      'Highlight what to trust and what to check',
    ],
    features: [
      'Green, yellow and red highlights on every answer',
      'A fast check and a slower, deeper one',
      'A Python wrapper other projects can reuse',
      'Benchmarks on public datasets',
    ],
    stack: 'Python, PyTorch, Hugging Face Transformers, scikit-learn, Gradio or Streamlit',
  },
  {
    id: 'codebase-intelligent-assistant',
    repo: 'codebase-intelligent-assistant',
    title: 'Codebase Intelligent Assistant',
    group: 'Developer tools',
    fields: ['llm', 'nlp'],
    summary: 'Maps a repository and explains how its code connects, citing files and lines.',
    problem: 'Joining an existing project means tracing one feature across dozens of files. Most AI chat tools see only the snippets you paste, so they miss how the parts connect.',
    steps: [
      'Paste a GitHub link or choose a folder',
      'Map its functions, imports and calls',
      'Ask a question in plain English',
      'Follow the answer through files and lines',
    ],
    features: [
      'An interactive graph of files and functions',
      'A “Start here” guide for any repository',
      'A check for what else uses a function before you edit it',
      'Answers that link to the exact line',
    ],
    stack: 'Python, Tree-sitter, Qdrant, LangGraph, FastAPI, React Flow',
  },
  {
    id: 'code-review-assistant', // TODO: add `repo`; no public repository found yet.
    title: 'Code Review Assistant',
    group: 'Developer tools',
    fields: ['llm', 'gen', 'dl'],
    summary: 'Reviews GitHub pull requests with a summary and line-by-line comments.',
    problem: 'Careful reviews take time. In a busy club, pull requests get approved with bugs still in them, or wait days for feedback.',
    steps: [
      'Open a pull request',
      'Fetch the changed lines and the project’s rules',
      'Run security and style checks, then an AI review',
      'Post a summary and comments on the exact lines',
    ],
    features: [
      'Comments ranked critical, warning or nit',
      'Warnings for leaked keys and unsafe code',
      'Feedback that follows each project’s own rules',
      'A fresh review when new commits arrive',
    ],
    stack: 'Python, LangChain, GitHub Actions or webhooks, Ruff, Semgrep, FastAPI',
  },
  {
    id: 'autonomous-data-science-agent',
    repo: 'autonomous-ds-agent',
    title: 'Autonomous Data Science Agent',
    group: 'Data science',
    fields: ['ds', 'ml', 'llm'],
    summary: 'Cleans a dataset, compares models and explains the results in plain English.',
    problem: 'Turning a messy spreadsheet into a reliable model takes hours of cleaning, charting and tuning. Pasting it into a chatbot often gives made-up numbers or broken code.',
    steps: [
      'Upload a spreadsheet and state a goal',
      'Check and clean the data',
      'Train and compare several models',
      'Explain the results and answer questions',
    ],
    features: [
      'A log of every change made to the data',
      'An agent that fixes errors in its own code',
      'Answers calculated from the data, with the code shown',
      'Downloads of the clean data, model and report',
    ],
    stack: 'Python, LangGraph, Docker, pandas, scikit-learn, Optuna, SHAP',
  },
  {
    id: 'exam-seat-finder',
    repo: 'exam-seat-finder-rag',
    title: 'Exam Seat Finder',
    group: 'Campus',
    fields: ['nlp', 'llm', 'ds'],
    summary: 'Finds a student’s exam seat, building and floor from their MIS number.',
    problem: 'On exam mornings, students download a large zip file and search dozens of PDFs for their seat. Room labels often don’t say which building or floor to go to.',
    steps: [
      'Watch the college notices page',
      'Read the seating PDFs into a database',
      'Match room codes to buildings and floors',
      'Show the student their exam card',
    ],
    features: [
      'Exact lookup by MIS number, or a search by name',
      'Plain directions to every room',
      'An exam card made for phones that you can save',
      'A helper for questions about exam rules',
    ],
    stack: 'Python, pdfplumber, PostgreSQL or SQLite, FastAPI, Next.js or React',
  },
  {
    id: 'paper-attendance',
    repo: 'cv-paper-attendance',
    title: 'Paper Attendance to Database',
    group: 'Campus',
    fields: ['cv', 'dl', 'ds'],
    summary: 'Turns photos of handwritten attendance sheets into checked records.',
    problem: 'Professors and teaching assistants spend hours typing handwritten attendance sheets into Excel. It’s slow, easy to get wrong, and hides low attendance until late in the semester.',
    steps: [
      'Photograph the attendance sheet',
      'Straighten it and read each row',
      'Match names and numbers to the class list',
      'Confirm unclear rows and save',
    ],
    features: [
      'Works with angled photos and poor lighting',
      'Flags missing signatures and duplicate entries',
      'Shows unclear handwriting beside the likely match',
      'Attendance trends and Excel export',
    ],
    stack: 'Python, OpenCV, PaddleOCR or TrOCR, FastAPI, SQLite or PostgreSQL',
  },
  {
    id: 'dsaillion', // TODO: add `repo`; no public repository found yet.
    title: 'DSAIllion',
    group: 'Campus',
    fields: ['nlp', 'llm'],
    summary: 'A daily AI and campus trivia game where rarer correct answers score more.',
    problem: 'Most technical club projects only reach people who code. A three-minute daily game gives the whole college a way in.',
    steps: [
      'Open the day’s challenge',
      'Answer seven timed prompts',
      'Score more for valid answers few others gave',
      'Share your score card',
    ],
    features: [
      'An AI judge that accepts synonyms and rejects gibberish',
      'Score cards sized for Instagram Stories',
      'Streaks and a campus leaderboard',
      'Live rooms for club events',
    ],
    stack: 'Next.js or React, FastAPI or Node.js, Supabase, Sentence Transformers',
  },
];

/** Club repositories outside this year's project list. */
export const OTHER_REPOS = [
  {
    title: 'LLM SSH Honeypot',
    summary: 'A simulated Linux terminal run by a small language model fine-tuned on Linux commands.',
    repo: 'slm-llm-ssh-honeypot',
  },
  {
    title: 'Social Media Automation Pipeline',
    summary: 'Turns each week’s AI news into short captioned videos with a generated voiceover.',
    repo: 'ClubSocialMediaAutomationPipeline',
  },
];
