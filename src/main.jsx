import React from 'react'
import ReactDOM from 'react-dom/client'
import { ThemeProvider } from './hooks/useTheme'
import { WritingModeProvider } from './hooks/useWritingMode'
import App from './App'
import './styles/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <WritingModeProvider>
        <App />
      </WritingModeProvider>
    </ThemeProvider>
  </React.StrictMode>
)
