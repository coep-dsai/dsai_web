
// Original posts from https://coepdsai.github.io/
// Dates use YYYY-MM-DD.

export const BLOGS = [
  {
    title: 'Debiasing face detection with variational autoencoders',
    author: 'Siddhant Kandge',
    date: '2020-09-30',
    category: 'Deep Learning',
    cover: 'autoencoder',
    url: 'https://coepdsai.github.io/2020/09/2020-10-13-Debiasing-facial-detection-system.html',
  },
  {
    title: 'An introduction to ARIMA for time series forecasting',
    author: 'Jinit Sanghvi',
    date: '2020-05-15',
    category: 'Machine Learning',
    cover: 'forecast',
    url: 'https://coepdsai.github.io/2020/05/15/arima-model.html',
  },
  {
    title: 'Adversarial reprogramming',
    author: 'Gouri Nangliya',
    date: '2020-04-21',
    category: 'Artificial Intelligence',
    cover: 'pixels',
    url: 'https://coepdsai.github.io/2020/04/21/adversarial-reprogramming.html',
  },
  {
    title: 'Object detection and instance segmentation',
    author: 'Shaunak Halbe',
    date: '2020-04-06',
    category: 'Computer Vision',
    cover: 'detection',
    url: 'https://coepdsai.github.io/2020/04/06/object-detection-and-instance-segmentation-overview.html',
  },
  {
    title: 'Machine learning with Python',
    author: 'Aditya Khandelwal',
    date: '2020-03-03',
    category: 'Machine Learning',
    cover: 'regression',
    url: 'https://coepdsai.github.io/2020/03/03/ml-with-python.html',
  },
  {
    title: 'Getting started with Python',
    author: 'Aditya Khandelwal',
    date: '2020-03-01',
    category: 'Programming',
    cover: 'python',
    url: 'https://coepdsai.github.io/2020/03/01/python-basics.html',
  },
].sort((a, b) => b.date.localeCompare(a.date));
