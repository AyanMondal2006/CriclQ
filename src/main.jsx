import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Request Push Notification permissions (Feature 6)
if ('Notification' in window) {
  Notification.requestPermission().then(permission => {
    if (permission === 'granted') {
      console.log('🔔 Push Notifications enabled for CricPulse!');
    }
  });
}

// Register PWA Service Worker (Feature 7)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => console.log('📡 Service Worker registered successfully:', reg.scope))
      .catch(err => console.error('❌ Service Worker registration failure:', err));
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
