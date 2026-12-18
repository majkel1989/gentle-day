import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { requestPersistentStorage } from './data/storage.ts'
import { LanguageProvider } from './i18n/LanguageProvider.tsx'
import { CrashScreen } from './shell/CrashScreen.tsx'
import { ErrorBoundary } from './shell/ErrorBoundary.tsx'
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
// Asks the browser to keep the owner's data (NFR-5.a); the outcome shows in Settings.
void requestPersistentStorage()

createRoot(rootElement).render(
  <StrictMode>
    <LanguageProvider>
      {/* Each page has its own inside App; this one is for the frame around them. */}
      <ErrorBoundary
        fallback={
          <main className="place">
            <CrashScreen />
          </main>
        }
      >
        <App updated={updated} />
      </ErrorBoundary>
    </LanguageProvider>
  </StrictMode>,
)
