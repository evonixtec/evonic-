import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { HardwareCartProvider } from './contexts/HardwareCartContext';
import { HardwareQuoteDrawer } from './components/HardwareQuoteDrawer';
import { testConnection } from './lib/firebase';
import './index.css';

testConnection();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <HardwareCartProvider>
          <App />
          <HardwareQuoteDrawer />
        </HardwareCartProvider>
      </LanguageProvider>
    </ThemeProvider>
  </React.StrictMode>
);
