import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import framePortrait from './assets/frame-portrait.png';
import frameLandscape from './assets/frame-landscape.png';

const rootStyle = document.documentElement.style;
rootStyle.setProperty('--frame-portrait-url', `url("${framePortrait}")`);
rootStyle.setProperty('--frame-landscape-url', `url("${frameLandscape}")`);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
