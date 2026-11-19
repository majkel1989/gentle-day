import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { registerServiceWorker } from './shell/registerServiceWorker.ts'
import { takeUpdateNotice } from './shell/updateNotice.ts'
import './styles/tokens.css'
import './styles/app.css'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Gentle Day: the #root element is missing from index.html.')
}

// Read once, outside React, so StrictMode's double rendering cannot consume the notice.
const updated = takeUpdateNotice(__APP_BUILD__)
registerServiceWorker()

createRoot(rootElement).render(
  <StrictMode>
    <App updated={updated} />
  </StrictMode>,
)
