import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { reportError } from "./lib/error-reporting";

// Global error handlers — catch unhandled promise rejections and runtime errors
window.addEventListener('unhandledrejection', (event) => {
  reportError({ message: String(event.reason), severity: 'error', error: event.reason, context: { type: 'unhandledrejection' } });
});

window.addEventListener('error', (event) => {
  reportError({ message: event.message || 'Unknown error', severity: 'error', error: event.error, context: { type: 'global_error' } });
});

createRoot(document.getElementById("root")!).render(<App />);
