import { EVENTS } from './events';
import { TEAM } from './team';

// Adapted from the club's vision and mission at https://dsai-coep.netlify.app/
export const VISION = [
  'We want COEP to be a home for data science and AI enthusiasts. Students should gain a deep understanding of artificial intelligence, machine learning and fields such as natural language processing and geographic information systems, and connect with companies working in these areas.',
  'We aim to bring students from every engineering branch together through a shared passion for data science and artificial intelligence.',
  'We aim to make COEP a leading college for data science and AI by working with clubs, companies and institutes across disciplines on projects and research.',
];

export const MISSION = {
  intro:
    'The Data Science and Artificial Intelligence Club promotes research, education, training and development in artificial intelligence, data science, natural language processing, deep learning, remote sensing and geographic information systems.',
  objectives: [
    'Give students, faculty and the public a forum to present research, discuss ideas and debate developments in these fields.',
    'Encourage students to take part in and organise hackathons, datathons and other technical events.',
    'Encourage and support student research.',
    'Create an informal space for people to meet and build professional connections, and invite technical experts to share their knowledge.',
  ],
};

export const STATS = [
  {
    n: String(EVENTS.length),
    label: 'events since 2018',
  },
  {
    n: '1,500',
    label: 'people counted across 9 sessions',
  },
  {
    n: String(TEAM.length),
    label: 'students and faculty on the team lists',
  },
  {
    n: '19',
    label: 'alumni, now working in the field',
  },
];
export const STEPS = [
  {
    t: 'Come to any session',
    d: 'Workshops start from the basics. Bring a laptop and curiosity.',
  },
  {
    t: 'Join the community',
    d: 'Get session alerts, ask questions, find people at your level.',
  },
  {
    t: 'Pick a project team',
    d: 'Work on a real problem with seniors who have done it before.',
  },
  {
    t: 'Build something at Neurohack',
    d: 'Our hackathon: a weekend to ship an idea end to end.',
  },
];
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
export const PROJECTS = [
  {
    t: 'Self-Correcting RAG System',
    d: 'A retrieval-augmented generation pipeline that checks its answers against the retrieved sources and searches again when an answer is not supported.',
    tech: 'Python, embeddings, vector search, LLMs',
    l: ['llm', 'nlp', 'gen'],
  },
  {
    t: 'Adaptive Auto-Harness',
    d: 'An evaluation harness that writes and adapts its own test cases to find where a model is weak.',
    tech: 'Python, LLM evaluation',
    l: ['llm', 'ml', 'ds'],
  },
  {
    t: 'Codebase Intelligent Assistant',
    d: 'An assistant that indexes a repository so you can ask questions about the code in plain language.',
    tech: 'Python, code embeddings, LLMs',
    l: ['llm', 'nlp'],
  },
  {
    t: 'LLM Hallucination Detection',
    d: 'Methods for flagging statements a language model makes that the evidence does not support.',
    tech: 'Python, NLP, classifiers',
    l: ['llm', 'nlp', 'ml'],
  },
  {
    t: 'Code Review Assistant',
    d: 'A tool that reads pull requests and suggests review comments on bugs, style and design.',
    tech: 'Python, LLMs, Git',
    l: ['llm', 'gen', 'dl'],
  },
];
export const FAQ = [
  {
    q: 'Do I need to know machine learning already?',
    a: 'No. Sessions start from the basics, and plenty of members trained their first model at one.',
  },
  // TODO: the club to confirm which branches and years can join.
  {
    q: 'Can students from any branch join?',
    a: '[The club to confirm: which branches and years can join.]',
    todo: true,
  },
  // TODO: the club to confirm the membership fee, if any.
  {
    q: 'Does it cost anything?',
    a: '[The club to confirm: membership fee, if any.]',
    todo: true,
  },
  {
    q: 'How much time does it take?',
    a: 'As much as you want. Come to one session, or join a project team for a semester.',
  },
];
/**
 * Club event photos. Captions come from the event headings on the old site's
 * events pages, where each photo was shown (not from guesswork).
 */
export const PHOTOS = [
  {
    src: '/assets/photos/inauguration-2018-talk',
    w: 1200,
    h: 706,
    alt: 'A speaker presenting on stage to students in an auditorium at the DSAI inauguration',
    caption: 'Inauguration Ceremony, 2018',
  },
  {
    src: '/assets/photos/inauguration-2018-panel',
    w: 1200,
    h: 900,
    alt: 'A speaker at the lectern with guests seated on the stage at the DSAI inauguration',
    caption: 'Inauguration Ceremony, 2018',
  },
  {
    src: '/assets/photos/python-series-2019',
    w: 1200,
    h: 446,
    alt: 'A full lecture hall of students with laptops during a Python session',
    caption: 'Python Lecture Series and Workshop, 2019',
  },
  {
    src: '/assets/photos/openvino-2019-session',
    w: 1040,
    h: 397,
    alt: 'Students working on laptops in a lab during a deep learning workshop',
    caption: "Intel's OpenVINO Toolkit for Deep Learning, 2019",
  },
  {
    src: '/assets/photos/openvino-2019-lab',
    w: 1191,
    h: 591,
    alt: 'An instructor at the whiteboard while students follow along on laptops',
    caption: "Intel's OpenVINO Toolkit for Deep Learning, 2019",
  },
];
