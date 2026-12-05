import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Prerendered blog pages carry head tags for crawlers; the app renders its own, so drop these to avoid duplicates.
document.querySelectorAll("head [data-prerender]").forEach((el) => el.remove());

createRoot(document.getElementById("root")!).render(<App />);
