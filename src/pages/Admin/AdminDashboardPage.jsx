import { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { SEO } from '../../components/common/SEO';
import { AdminDashboard } from '../../components/admin/AdminDashboard';
import { logoutAdmin, subscribeToAuthState } from '../../services/authService';
import { getProjects, addProject, updateProject, deleteProject } from '../../services/projectService';

export const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const loadProjects = async () => {
      setProjectsLoading(true);
      setProjectsError('');
      try {
        const list = await getProjects();
        if (active) {
          setProjects(list);
        }
      } catch (err) {
        if (active) {
          setProjectsError(err.message || 'Unable to load projects from Firebase.');
        }
      } finally {
        if (active) {
          setProjectsLoading(false);
        }
      }
    };

    loadProjects();
    return () => {
      active = false;
    };
  }, [user]);

  const handleAddProject = async (projectData) => {
    const saved = await addProject(projectData);
    setProjects((prev) => [saved, ...prev]);
  };

  const handleUpdateProject = async (projectId, projectData) => {
    const updated = await updateProject(projectId, projectData);
    setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
  };

  const handleDeleteProject = async (projectId) => {
    await deleteProject(projectId);
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  };

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  if (authLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <>
      <SEO
        title="Admin Dashboard | S.P.T. Electrical Services"
        description="Manage projects for S.P.T. Electrical Services."
        robots="noindex, nofollow"
      />
      <AdminDashboard
        projects={projects}
        isLoadingProjects={projectsLoading}
        projectsError={projectsError}
        onAddProject={handleAddProject}
        onUpdateProject={handleUpdateProject}
        onDeleteProject={handleDeleteProject}
        onLogout={handleLogout}
      />
    </>
  );
};
