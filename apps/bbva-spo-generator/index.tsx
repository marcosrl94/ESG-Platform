import React from 'react';
import ReactDOM from 'react-dom/client';
import { ESGThemeProvider } from '@esg-platform/ui';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ESGThemeProvider defaultTheme="dark">
      <App />
    </ESGThemeProvider>
  </React.StrictMode>
);