import React from 'react'
import ReactDOM from 'react-dom/client'
import { ThemeProvider } from './hooks/useTheme'
import { WritingModeProvider } from './hooks/useWritingMode'
import App from './App'
import './styles/index.css'
import { Analytics } from '@vercel/analytics/react';

if (import.meta.env.DEV) import('./dev/gridCheck').then(m => m.watchGrid())

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <WritingModeProvider>
        <App />
        <Analytics />
      </WritingModeProvider>
    </ThemeProvider>
  </React.StrictMode>
)
