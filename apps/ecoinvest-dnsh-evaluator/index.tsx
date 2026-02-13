// CRITICAL: Import console polyfill FIRST before any other imports
import './console-polyfill';

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ESGThemeProvider } from '@esg-platform/ui';
import './index.css';

// Transferir token de sesión desde el Hub (acceso unificado)
const hash = window.location.hash || '';
const match = hash.match(/esg_token=([^&]+)/);
if (match) {
  try {
    const token = decodeURIComponent(match[1]);
    if (token && token !== 'null') localStorage.setItem('auth_token', token);
    window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
  } catch {
    /* ignore */
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <ESGThemeProvider defaultTheme="dark">
    <App />
  </ESGThemeProvider>
);