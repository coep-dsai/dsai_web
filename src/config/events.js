// Event archive compiled from the club's original event reports and the
// reference archive at https://dsai-web-redesign.vercel.app/events/.
// Events are grouped by the calendar year in which they took place, even when
// a report appeared on the previous academic year's page.
export const EVENTS = [
  {
    year: 2024,
    date: '9 Mar 2024',
    venue: 'Mini Auditorium',
    type: 'Guest lecture',
    title: 'Large Language Models',
    summary:
      'COEP alumnus Harshal Tupsamudre introduced students to large language models, covering BERT, ChatGPT and Hugging Face models.',
    details: [
      'The DSAI Club hosted a guest lecture on Large Language Models (LLMs), led by Mr. Harshal Tupsamudre, an AI and NLP professional at Springer Nature and a COEP alumnus.',
      'The interactive session introduced the fundamental concepts behind LLMs, giving attendees a solid foundation for exploring the field. Key topics included ChatGPT, Hugging Face models and the BERT architecture, sparking active discussion and questions throughout the talk.',
    ],
  },
  {
    year: 2023,
    venue: 'Online',
    type: 'Hackathon',
    title: 'Neurohack 2.0',
    summary:
      'Teams tackled generative AI problems in an online hackathon organised with MindSpark ’23 and sponsored by Whirlpool.',
    details: [
      'In collaboration with MindSpark ’23, the club organised Neurohack 2.0, an online hackathon focused on generative AI.',
      'The event was led by Swapnil Gite (Technical Lead) and Himanshu Kamdi (Outreach Lead), and was sponsored by Whirlpool.',
    ],
  },
  {
    year: 2023,
    type: 'Workshop',
    title: 'Python Hands-On Session',
    summary:
      'Students worked through interactive Python exercises, exploring libraries for data manipulation, analysis and machine learning.',
    details: [
      'The DSAI team organised an engaging, hands-on session centred on Python programming and its practical applications in data science and artificial intelligence.',
      'Through interactive sessions, attendees learned Python fundamentals, explored libraries for data manipulation and analysis, and were introduced to machine learning workflows. Collaborative coding exercises and mini-projects helped reinforce Python’s role across DSAI.',
    ],
  },
  {
    year: 2023,
    type: 'Workshop',
    title: 'From Neural Networks to LSTMs',
    summary:
      'Ajay Kumbhalwar explained feedforward learning and backpropagation, then introduced long short-term memory networks for sequential data.',
    details: [
      'Led by Ajay Kumbhalwar, this workshop traced the journey from foundational neural networks to Long Short-Term Memory (LSTM) architectures.',
      'The session began with how neural networks model learning, walking attendees through feedforward passes and backpropagation. It then progressed to LSTM networks and their role in handling sequential data.',
    ],
  },
  {
    year: 2022,
    type: 'Ceremony',
    title: 'Club Inauguration',
    summary:
      'Sangmeshwar Patil of TCS Research delivered the keynote address as Faculty Advisor Dr. Yashodhara Haribhakta joined the ceremony and Ritik Naik assumed the role of secretary.',
    details: [
      'The 2022 Inauguration Ceremony marked the start of the academic year for the DSAI Club, graced by chief guests Sangmeshwar Patil (Senior Scientist at TCS Research) and Dr. Yashodhara Haribhakta (Department of Computer Engineering and Information Technology, and Faculty Advisor of the club).',
      'During the ceremony, leadership of the club was handed over to Ritik Naik as the incoming secretary. Sangmeshwar Patil delivered a keynote address sharing insights into data science and future trends in the field.',
    ],
  },
  {
    year: 2022,
    venue: 'Online',
    type: 'Hackathon',
    title: 'Neurohack 1.0',
    summary:
      'Ketaki Jadhav and Prathmesh Wani led the first Neurohack with MindSpark ’22, an online NLP hackathon sponsored by Whirlpool.',
    details: [
      'In collaboration with MindSpark ’22, the club organised Neurohack 1.0, an online hackathon focused on Natural Language Processing (NLP).',
      'The event was led by Ketaki Jadhav (Administrative Lead) and Prathmesh Wani (Outreach Lead), and was sponsored by Whirlpool.',
    ],
    links: [
      {
        label: 'Kaggle competition',
        url: 'https://www.kaggle.com/competitions/neurohack',
      },
    ],
  },
  {
    year: 2021,
    venue: 'Online',
    type: 'Hackathon',
    title: 'Predict-X 2021',
    summary:
      'Jinit Sanghvi and Siddhant Kandge led this online data science hackathon in collaboration with MindSpark ’21.',
    details: [
      'In collaboration with MindSpark ’21, the club organised Predict-X 2021, an online data science hackathon.',
      'The competition was led by Jinit Sanghvi (Research Lead) and Siddhant Kandge (Administrative Lead).',
    ],
  },
  {
    year: 2021,
    type: 'Competition',
    title: 'COVID Cough Predict-X',
    summary:
      'In a challenge led by Abijeet Deshmukh, club members explored how signal processing and machine learning could analyse cough audio recordings.',
    details: [
      'The DSAI Club organised the COVID Cough Prediction Challenge to explore the intersection of data science and healthcare. Led by Abijeet Deshmukh, the competition challenged club members to predict COVID-19 cases through audio analysis of patients’ coughs.',
      'Participants worked with signal processing and machine learning on audio clips as a diagnostic dataset, demonstrating practical applications of data-driven approaches to real-world healthcare problems.',
    ],
    links: [
      {
        label: 'Kaggle competition',
        url: 'https://www.kaggle.com/competitions/covid-cough-predictx',
      },
    ],
  },
  {
    year: 2020,
    venue: 'Online',
    type: 'Hackathon',
    title: 'Predict-X 2020',
    summary:
      'Shaunak Halbe and Siddhant Kandge led an online data science hackathon in collaboration with MindSpark.',
    details: [
      'In collaboration with MindSpark, the club organised Predict-X 2020, an online data science hackathon.',
      'The event was led by Shaunak Halbe (Research Lead) and Siddhant Kandge (Administrative Lead).',
    ],
  },
  {
    year: 2020,
    venue: 'Online',
    type: 'Workshop',
    title: 'DSAI Live Sessions',
    summary:
      'Shaunak Halbe introduced computer vision through image classification, while Jinit Sanghvi taught natural language processing fundamentals through spam classification.',
    details: [
      'As part of the induction process, the club conducted live, hands-on sessions in Computer Vision and Natural Language Processing. Open to all interested students, both sessions started from the fundamentals so newcomers could follow along.',
      'The first session, “Introduction to Computer Vision with Image Classification”, was conducted by Shaunak Halbe (Research Lead). The second session, “Introduction to Natural Language Processing with Spam Classification”, was conducted by Jinit Sanghvi (Head and Secretary).',
    ],
    links: [
      {
        label: 'CV lecture (Shaunak Halbe)',
        url: 'https://lnkd.in/eYfNKHt',
      },
      {
        label: 'CV notebook (Shaunak Halbe)',
        url: 'https://lnkd.in/e-f3bG92',
      },
      {
        label: 'NLP lecture (Jinit Sanghvi)',
        url: 'https://lnkd.in/enc_N6B',
      },
      {
        label: 'NLP notebook (Jinit Sanghvi)',
        url: 'https://lnkd.in/eQZSA3W',
      },
    ],
    photos: [
      {
        src: '/assets/events/2020-dsai-live-sessions-1.png',
        w: 1366,
        h: 768,
        alt: 'Opening slide of Introduction to NLP and Spam Classification conducted by Jinit Sanghvi on Microsoft Teams',
        caption: 'Introduction to NLP and Spam Classification — title slide',
      },
      {
        src: '/assets/events/2020-dsai-live-sessions-2.png',
        w: 1366,
        h: 768,
        alt: 'Jupyter notebook walkthrough of text preprocessing and stop-word removal during the NLP spam classification live session',
        caption: 'NLP live session — Jupyter notebook walkthrough',
      },
      {
        src: '/assets/events/2020-dsai-live-sessions-3.png',
        w: 1366,
        h: 768,
        alt: 'Sigmoid activation function slide presented by Shaunak Halbe during the Computer Vision live session on Microsoft Teams',
        caption: 'Introduction to Computer Vision — sigmoid function slide',
      },
      {
        src: '/assets/events/2020-dsai-live-sessions-4.png',
        w: 1366,
        h: 768,
        alt: 'Google Colab PyTorch MNIST notebook shared during the Computer Vision live session',
        caption: 'Computer Vision live session — PyTorch Colab notebook',
      },
    ],
  },
  {
    year: 2020,
    type: 'Hackathon',
    title: 'NASA Space Apps Challenge',
    summary:
      'Club teams spent two days building models for NASA’s global hackathon, including work on automated detection of natural hazards.',
    details: [
      'Club members formed teams to compete in the global hackathon organised by NASA, tackling problem statements such as “Automated Detection of Natural Hazards”.',
      'Over two days, teams developed models and prototypes addressing real-world challenges posed by the competition.',
    ],
  },
  {
    year: 2020,
    type: 'Workshop',
    title: 'Classical Computer Vision',
    summary:
      'Shaunak Joshi led a two-day open workshop pairing the theory of classical computer vision with hands-on implementation.',
    details: [
      'The club organised a two-day session on classical computer vision led by Shaunak Joshi, a Software R&D engineer at Axogyan AI and an AI researcher who has worked with the Korea Institute of Science and Technology (Seoul) and the Indian Institute of Science (Bangalore).',
      'Open to all interested students, the workshop gave equal emphasis to underlying theory and practical implementation.',
    ],
  },
  {
    year: 2020,
    type: 'Reading group',
    title: 'Research Paper Discussion',
    summary:
      'Student groups presented and discussed research papers across machine learning, deep learning, computer vision and natural language processing.',
    details: [
      'To foster a stronger research culture on campus, the club held recurring discussion sessions in which student groups presented and explained published research papers, followed by open discussion of the ideas presented.',
      'Topics spanned machine learning, deep learning, computer vision and natural language processing.',
    ],
  },
  {
    year: 2020,
    date: '9 Jan 2020',
    time: '5:30 PM to 7:30 PM',
    venue: 'AC 204, Academic Complex',
    type: 'Guest lecture',
    title: 'Research Directions in Machine Learning and AI',
    summary:
      'Prof. Amit Awekar of IIT Guwahati spoke about research directions in machine learning and AI in association with the Department of Computer Engineering and IT.',
    details: [
      'Organised by the DSAI Club in association with the Department of Computer Engineering and Information Technology, this expert talk featured Prof. Amit Awekar, Assistant Professor in the CSE department at IIT Guwahati.',
      'Prof. Awekar holds a master’s degree from IIT Kanpur and a PhD from North Carolina State University, with research interests in data mining, natural language processing and machine learning. His talk explored active research problems and directions across ML and AI.',
    ],
    links: [
      {
        label: 'Prof. Amit Awekar’s webpage',
        url: 'http://www.iitg.ac.in/awekar/',
      },
    ],
    photos: [
      {
        src: '/assets/events/2020-amit-awekar-talk-1.jpg',
        w: 3927,
        h: 1344,
        alt: 'Prof. Amit Awekar addressing students in AC 204 at the Academic Complex',
        caption: 'Prof. Amit Awekar speaking in AC 204',
      },
      {
        src: '/assets/events/2020-amit-awekar-talk-2.jpg',
        w: 3949,
        h: 1604,
        alt: 'Prof. Amit Awekar presenting a slide outlining his research domains in machine learning and graph representation learning',
        caption: 'Overview of research areas during the expert talk',
      },
      {
        src: '/assets/events/2020-amit-awekar-talk-3.jpg',
        w: 3922,
        h: 1280,
        alt: 'Wide view of students listening to Prof. Amit Awekar speak at the lectern in AC 204',
        caption: 'Audience during the Q&A and discussion',
      },
      {
        src: '/assets/events/2020-amit-awekar-talk-4.jpg',
        w: 3240,
        h: 948,
        alt: 'Classroom view from the side doorway during Prof. Amit Awekar’s guest lecture',
        caption: 'Lecture hall view in AC 204',
      },
      {
        src: '/assets/events/2020-amit-awekar-talk-5.jpg',
        w: 3240,
        h: 963,
        alt: 'Panoramic view of the Academic Complex classroom during the talk on research directions in ML and AI',
        caption: 'Panoramic view of the session',
      },
    ],
  },
  {
    year: 2019,
    date: '21 Sep 2019',
    venue: 'Bhau’s E-Cell Seminar Hall',
    type: 'Workshop',
    title: 'Intel’s OpenVINO Toolkit for Deep Learning',
    summary:
      'Omkar Khair guided students through Fashion-MNIST and Cats vs. Dogs datasets, OpenVINO deployment with MobileNet and SqueezeNet, and a Raspberry Pi real-time person detection demo.',
    details: [
      'Organised in association with the Department of Computer Engineering and Information Technology, this four-hour hands-on session was conducted by Omkar Khair, Intel Innovator and Cloud Consultant at RapidCircle, on Saturday, 21 September 2019.',
      'The workshop began with the basics of machine learning and deep learning, followed by hands-on exploration and model building using the Fashion-MNIST and Cats and Dogs datasets. Attendees were then introduced to the fundamentals, advantages and real-world use cases of Intel’s OpenVINO toolkit, complete with guided installation and demos using MobileNet and SqueezeNet.',
      'The session concluded with a live demonstration of a real-time person detection project running on a Raspberry Pi with an Intel Movidius Neural Compute Stick.',
    ],
    photos: [
      {
        src: '/assets/events/2019-openvino-1.jpeg',
        w: 1040,
        h: 397,
        alt: 'Omkar Khair presenting Intel OpenVINO slides to students seated with laptops in Bhau’s E-Cell Seminar Hall',
        caption: 'OpenVINO presentation in the seminar hall',
      },
      {
        src: '/assets/events/2019-openvino-2.jpeg',
        w: 1191,
        h: 591,
        alt: 'Students following along on laptops while Omkar Khair explains deep learning concepts at the front of the room',
        caption: 'Hands-on deep learning walkthrough',
      },
      {
        src: '/assets/events/2019-openvino-3.jpeg',
        w: 1168,
        h: 505,
        alt: 'Close view of Omkar Khair discussing code projected on screen during the OpenVINO workshop',
        caption: 'Live code and toolkit demonstration',
      },
      {
        src: '/assets/events/2019-openvino-4.jpeg',
        w: 1093,
        h: 550,
        alt: 'Group photograph of attendees, faculty and Omkar Khair after the OpenVINO workshop',
        caption: 'Group photograph after the session',
      },
    ],
  },
  {
    year: 2019,
    date: '22 Feb 2019',
    time: '6:30 PM to 8:00 PM',
    venue: 'AC 202, Academic Complex',
    type: 'Induction',
    title: 'Club Induction, Round 1',
    summary:
      'Students took a written induction test based on the club’s first five Python and machine learning lectures.',
    details: [
      'Following five introductory lectures covering Python and machine learning fundamentals, the club held Round 1 of its inductions on 22 February 2019 in AC 202 at the Academic Complex.',
      'The round consisted of a written test using printed question papers based on the syllabus taught across the preceding five sessions. Shortlisted candidates proceeded to interviews and a task round after evaluation.',
    ],
    photos: [
      {
        src: '/assets/events/2019-induction-round-1.jpg',
        w: 4000,
        h: 3000,
        alt: 'Announcement poster for DSAI Club Induction Round 1 written test on 22 February 2019 at AC 202',
        caption: 'Induction Round 1 announcement poster',
      },
    ],
  },
  {
    year: 2019,
    date: '30 Jan and 13 Feb 2019',
    time: '5:30 PM to 7:30 PM',
    venue: 'Mini Auditorium, Academic Complex',
    type: 'Workshop',
    title: 'Machine Learning Lecture and Workshop',
    summary:
      'After an overview of machine learning algorithms and training concepts, students coded linear regression from scratch with Aditya Khandelwal.',
    details: [
      'Building on the Python foundation sessions, the club held two two-hour lectures titled “Introduction to Machine Learning” and “Hands-on Linear Regression from Scratch” on 30 January and 13 February 2019 in the Mini Auditorium.',
      'The first lecture introduced core machine learning concepts, common algorithms, evaluation metrics such as precision and how training works, giving attendees a broad map of the field. In the second session, students implemented linear regression from scratch without ready-made libraries, coding along live with the instructor.',
      'Both sessions were conducted by Aditya Khandelwal (Club Technical Secretary), with supervision and assistance from Prof. Suraj Sawant.',
    ],
    photos: [
      {
        src: '/assets/events/2019-ml-lecture-1.jpg',
        w: 1274,
        h: 815,
        alt: 'Students seated in the Mini Auditorium watching the Machine Learning lecture projection',
        caption: 'Introduction to Machine Learning in the Mini Auditorium',
      },
      {
        src: '/assets/events/2019-ml-lecture-2.jpg',
        w: 1272,
        h: 728,
        alt: 'Students following the hands-on linear regression session with laptops in the Mini Auditorium',
        caption: 'Hands-on Linear Regression from Scratch session',
      },
    ],
  },
  {
    year: 2019,
    date: '21, 23 and 28 Jan 2019',
    time: '5:30 PM to 7:30 PM',
    venue: 'Cognizant Lab & Mini Auditorium, Academic Complex',
    type: 'Lecture series',
    title: 'Python Lecture Series and Workshop',
    summary:
      'Students from across COEP coded along with Aditya Khandelwal across three sessions covering Python basics, functions, files, objects and data science libraries.',
    details: [
      'This three-part series — “Introduction to Python”, “Python – Functions, Files, Objects” and “Data Science Libraries in Python” — established the programming foundation needed to pursue machine learning, AI and data science.',
      'The first two sessions were held on 21 and 23 January 2019 in Cognizant Lab as live code-along workshops, where students immediately executed programs on lab computers as they were demonstrated on the projector. Open to all branches, years and courses, the sessions drew undergraduate, MTech and PhD students beyond Computer and IT.',
      'The third session took place on 28 January 2019 in the Mini Auditorium, where students brought their own laptops to explore Python libraries for machine learning and set up their software development environment. The series was conducted by Aditya Khandelwal (Club Technical Secretary), supervised by Prof. Suraj Sawant.',
    ],
    photos: [
      {
        src: '/assets/events/2019-python-lecture-1.jpg',
        w: 1280,
        h: 476,
        alt: 'Wide view of Cognizant Lab with students coding along on desktop computers during the Python workshop',
        caption: 'Code-along session in Cognizant Lab',
      },
      {
        src: '/assets/events/2019-python-lecture-2.jpg',
        w: 1280,
        h: 698,
        alt: 'Rear view of Cognizant Lab showing students programming at dual-screen projector demonstrations',
        caption: 'Dual-screen Python demonstration in Cognizant Lab',
      },
      {
        src: '/assets/events/2019-python-lecture-3.jpg',
        w: 941,
        h: 513,
        alt: 'Aditya Khandelwal explaining Python function keyword arguments in front of the projected notebook',
        caption: 'Aditya Khandelwal explaining Python functions',
      },
      {
        src: '/assets/events/2019-python-lecture-4.jpg',
        w: 1185,
        h: 817,
        alt: 'Students seated with laptops in the Mini Auditorium for the third lecture on data science libraries in Python',
        caption: 'Data science libraries session in the Mini Auditorium',
      },
      {
        src: '/assets/events/2019-python-lecture-5.png',
        w: 800,
        h: 800,
        alt: 'Event graphic for Introduction to Python on 21 January, 5:30 to 7:30 PM at Cognizant Lab',
        caption: 'Introduction to Python event graphic',
      },
    ],
  },
  {
    year: 2018,
    date: '1 Nov 2018',
    time: '5:30 PM to 7:30 PM',
    venue: 'Mini Auditorium, Academic Complex',
    type: 'Ceremony',
    title: 'DSAI Club Inauguration',
    summary:
      'COEP alumnus Ajinkya Kolhe inaugurated the club in the Mini Auditorium and spoke about learning machine learning through self-study.',
    details: [
      'The Data Science and Artificial Intelligence Club was inaugurated at COEP on 1 November 2018 in the presence of chief guests Ajinkya Kolhe (Machine Learning Instructor at Google and COEP alumnus), Prof. Dhamangaonkar (Gymkhana Head) and Dr. Yashodhara Haribhakta (Department of Computer Engineering and Information Technology, and Faculty Advisor of the club).',
      'Following an opening note by Prof. Dhamangaonkar, Dr. Haribhakta and Club Secretary Sumedh Pendurkar introduced the club’s vision. Ajinkya Kolhe then formally inaugurated the club and delivered an encouraging talk on “Machine Learning by Self Study”. The ceremony concluded with a vote of thanks by Shreyas Dhoot, Administrative Head.',
    ],
  },
];
