import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
    throw new Error('Missing #root element');
}

// If a prerendered snapshot is present, let React own a clean container.
// (Prerender removal is PR6; this interaction is unchanged.)
if (rootElement.hasChildNodes()) {
    rootElement.replaceChildren();
}

ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
);
