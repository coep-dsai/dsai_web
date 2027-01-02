import { BLOGS } from './blogs.js';

// Shared by React Router and the static links generated for GitHub Pages.
export const pages = {
  home: {
    path: '',
    title: 'DSAI: Data Science & AI Club, COEP Tech',
    description: "DSAI is COEP Technological University's data science and AI club in Pune. We learn machine learning by building it, together, through sessions, project teams and the Neurohack hackathon. Since 2018.",
  },
  events: {
    path: 'events/',
    title: 'Events | DSAI COEP',
    description: 'Browse DSAI COEP events by year, from guest lectures and hands-on workshops to Neurohack and Predict-X.',
  },
  projects: {
    path: 'projects/',
    title: 'Projects | DSAI COEP',
    description: 'Explore DSAI COEP student projects and see how each connects to different fields of data science and AI.',
  },
  team: {
    path: 'team/',
    title: 'Team | DSAI COEP',
    description: 'Find DSAI COEP students and faculty by name, role or year, explore the team map and browse club photos.',
  },
  blogs: {
    path: 'blogs/',
    title: 'Blogs | DSAI COEP',
    description: 'Read tutorials and research notes from DSAI COEP members on Python, computer vision, forecasting and machine learning.',
  },
};

export const articlePages = BLOGS.map(({ slug, title, author, category }) => ({
  slug,
  path: `${pages.blogs.path}${slug}/`,
  title: `${title} | DSAI COEP`,
  description: `${title} by ${author}. A DSAI COEP article on ${category}.`,
}));

export const publishedPages = [...Object.values(pages), ...articlePages];
