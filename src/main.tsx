import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
    throw new Error('Missing #root element');
}

// Plain mount (PR6/T61): the prerender snapshot hack is gone. The no-JS
// static block lives outside #root, so React never fights it.
ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
        <App />
        <AppReadyFlag />
    </React.StrictMode>,
);

/**
 * Hides the static block only once the app is really live (sol-loop S1): an
 * effect runs after commit, and sibling effects run in order, so App's
 * content is in the DOM before the flag lands. A requestAnimationFrame flag
 * would hide the fallback before React commits, leaving a blank page under
 * slow CPU/network, and a throw during commit would leave it blank forever.
 */
function AppReadyFlag() {
    useEffect(() => {
        document.documentElement.dataset.appReady = 'true';
    }, []);
    return null;
}
