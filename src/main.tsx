import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// StrictMode is intentionally omitted: several screens run one-shot effects
// (persist report XP, fetch the mentor explanation) that StrictMode would
// double-invoke in dev, double-counting XP and firing duplicate API calls.
createRoot(document.getElementById('root')!).render(<App />);
