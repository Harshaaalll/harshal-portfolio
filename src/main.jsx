import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './styles/tokens.css'
import './styles/global.css'
import './styles/home.css'
import './styles/demo.css'
import App from './App.jsx'
import { initSpotlight } from './lib/spotlight.js'

// Pointer glow behind the page (mouse only, off under reduced motion).
initSpotlight()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
