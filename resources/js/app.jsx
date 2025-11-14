import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import SignDocument from './pages/SignDocument';
import ExpiredDocument from './pages/ExpiredDocument';
import CompletedDocument from './pages/CompletedDocument';
import '../css/app.css';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/hujjat" element={<SignDocument />} />
                <Route path="/hujjat/expired" element={<ExpiredDocument />} />
                <Route path="/hujjat/completed" element={<CompletedDocument />} />
            </Routes>
        </BrowserRouter>
    );
}

const container = document.getElementById('app');
if (container) {
    const root = createRoot(container);
    root.render(<App />);
}
