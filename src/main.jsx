import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/pinyon-script/latin-400.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/amiri/arabic-400.css';
import './styles.css';
import { wedding } from './wedding.config.js';
import App from './App.jsx';

document.documentElement.lang = wedding.locale;
document.documentElement.dir = wedding.direction;

createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>
);
