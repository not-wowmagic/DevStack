import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
    throw new Error('Missing #root element');
}

// Plain mount (PR6/T61): the prerender snapshot hack is gone. The
// no-JS static block lives outside #root, so React never fights it; the
// data-app-ready flag lets CSS hide that block once the app has rendered.
ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
);

requestAnimationFrame(() => {
    document.documentElement.dataset.appReady = 'true';
});
