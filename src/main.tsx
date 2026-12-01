import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter} from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.tsx';
import './index.css'
import App from './App.tsx'

// '!' here is a TS non-null assertion operator, telling the compiler I'm certain this element exists, so don't throw null warning.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
