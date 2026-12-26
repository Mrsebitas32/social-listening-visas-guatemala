import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import VisasListeningApp from './components/VisasListeningApp.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <VisasListeningApp />
    </ErrorBoundary>
  </StrictMode>
);
