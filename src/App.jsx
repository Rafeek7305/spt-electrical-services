import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Home } from './pages/Home/Home';
import { ServicesPage } from './pages/Services/ServicesPage';
import { AboutPage } from './pages/About/AboutPage';
import { ProjectsPage } from './pages/Projects/ProjectsPage';
import { ContactPage } from './pages/Contact/ContactPage';
import { AdminLoginPage } from './pages/Admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/Admin/AdminDashboardPage';
import { ScrollToTop } from './components/common/ScrollToTop';
import './App.css';

function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        {/* SPA Fallback to Home for unknown client paths */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isAdminRoute && <ScrollToTop />}
    </>
  );
}

export default App;

