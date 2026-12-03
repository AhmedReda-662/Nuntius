import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {ClerkProvider} from "@clerk/react";

// The container injects this at runtime from CLERK_PUBLISHABLE_KEY, so the
// bundle does not need a Clerk key at build time. The Vite env var remains a
// fallback for local development.
const clerkPublishableKey =
  window.__CLERK_PUBLISHABLE_KEY__ || import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider publishableKey={clerkPublishableKey}>
      <App />
    </ClerkProvider>
  </StrictMode>,
)
