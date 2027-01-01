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
    label: 'documented events, 2018–2024',
  },
  {
    n: '7',
    label: 'years of documented club activity',
  },
  {
    n: String(TEAM.length),
    label: 'historical students and faculty listed',
  },
  {
    n: '6',
    label: 'articles in the club blog archive',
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
export const FAQ = [
  {
    q: 'Do I need to know machine learning already?',
    a: 'No. Sessions start from the basics, and beginners are welcome to learn and build their first machine learning models.',
  },
  {
    q: 'Can students from any branch join?',
    a: 'Yes! Students from all engineering branches and departments at COEP are welcome to join the DSAI community.',
  },
  {
    q: 'Does it cost anything?',
    a: 'No. Joining the DSAI club is completely free.',
  },
  {
    q: 'How much time does it take?',
    a: 'As much as you want. You can attend individual sessions or participate in project teams and club activities.',
  },


{
  q: 'How can I become an official DSAI member?',
  a: 'Students from any branch can participate in the DSAI selection process. The selection includes a technical test followed by an interview. Selected candidates become official club members and receive access to the members-only WhatsApp group.',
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
