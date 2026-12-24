import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Events from './pages/Events.jsx';
import Registrations from './pages/Registrations.jsx';

function App() {
  return (
    <div className="app-shell">
      <Navbar />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/events" element={<Events />} />
          <Route path="/register" element={<Registrations initialTab="register" />} />
          <Route
            path="/registrations"
            element={<Registrations initialTab="list" />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span>Campus Event Registration System &copy; {new Date().getFullYear()}</span>
          <div className="footer-student">
            <span>Name: Ayush Gangwar</span>
            <span className="footer-divider">|</span>
            <span>Roll No.: 2500320100367</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
