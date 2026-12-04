import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/logo/logo.png';
import { AddProjectForm } from './AddProjectForm';
import {
  IconCheckCircle,
  IconArrowRight,
  IconLayers,
  IconZap,
  IconMenu,
  IconX,
  IconPencil,
  IconTrash
} from '../common/Icons';
import './AdminDashboard.css';

export const AdminDashboard = ({
  projects,
  isLoadingProjects = false,
  projectsError = '',
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onLogout
}) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [deletingProject, setDeletingProject] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!openMenuId) return;
    const handleOutsideClick = () => setOpenMenuId(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [openMenuId]);

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const handleProjectSubmit = async (projectData) => {
    if (editingProject) {
      await onUpdateProject(editingProject.id, projectData);
      setEditingProject(null);
      setSuccessMessage(`Project "${projectData.title}" has been updated in Firebase and on the public Projects page.`);
    } else {
      await onAddProject(projectData);
      setShowAddForm(false);
      setSuccessMessage(`Project "${projectData.title}" has been saved to Firebase and is now live on the Projects page.`);
    }
  };

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setShowAddForm(false);
    setEditingProject(null);
    setOpenMenuId(null);
    setSidebarOpen(false);
  };

  const handleSelectAddProject = () => {
    setEditingProject(null);
    setShowAddForm(true);
    setSuccessMessage('');
    setOpenMenuId(null);
    setSidebarOpen(false);
  };

  const handleStartEdit = (project) => {
    setOpenMenuId(null);
    setShowAddForm(false);
    setEditingProject(project);
    setSuccessMessage('');
  };

  const handleRequestDelete = (project) => {
    setOpenMenuId(null);
    setDeleteError('');
    setDeletingProject(project);
  };

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await onDeleteProject(deletingProject.id);
      const removedTitle = deletingProject.title;
      setDeletingProject(null);
      setSuccessMessage(`Project "${removedTitle}" has been deleted from Firebase and the public Projects page.`);
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete project.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="admin-layout">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Admin navigation">
        <div className="admin-sidebar-top">
          <div className="admin-sidebar-brand">
            <img
              src={logoImg}
              alt="S.P.T. Electrical Services Logo"
              className="admin-sidebar-logo"
            />
            <span className="admin-dash-brand-tag">Admin</span>
          </div>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <IconX size={18} />
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleSelectTab('dashboard')}
          >
            <IconLayers size={18} />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className={`admin-nav-item ${activeTab === 'projects' ? 'active' : ''}`}
            onClick={() => handleSelectTab('projects')}
          >
            <IconZap size={18} />
            <span>Projects ({projects.length})</span>
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <Link
            to="/"
            className="btn btn-secondary admin-sidebar-public"
            onClick={() => setSidebarOpen(false)}
          >
            Back to Public
          </Link>
          <button
            type="button"
            className="btn btn-navy admin-sidebar-logout"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main-shell">
        {/* Top Floating Pill Header */}
        <header className="admin-dash-header">
          <div className="admin-dash-header-inner">
            <div className="admin-header-left">
              <button
                type="button"
                className="admin-mobile-menu-btn"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                <IconMenu size={20} />
              </button>
            </div>

            <div className="admin-dash-header-actions">
              <Link to="/projects" className="btn btn-secondary admin-view-site-btn">
                <span>View Projects Page</span>
                <IconArrowRight size={15} />
              </Link>
              <button
                type="button"
                className="btn btn-navy admin-logout-btn"
                onClick={onLogout}
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="admin-dash-main">
          <div className="admin-dash-container">
            <div className="admin-dash-top">
              <div className="admin-dash-heading-group">
                {activeTab === 'dashboard' && (
                  <div className="admin-welcome-row">
                    <span className="admin-welcome-text">Welcome back, Admin</span>
                    <span className="admin-welcome-dot" aria-hidden="true">&bull;</span>
                    <span className="admin-welcome-date">{formattedDate}</span>
                  </div>
                )}
                <h1 className="admin-dash-heading">
                  {activeTab === 'projects' ? 'Projects' : 'Dashboard'}
                </h1>
                <p className="admin-dash-subheading">
                  {activeTab === 'projects'
                    ? 'All projects currently saved in Firebase and shown on the public website.'
                    : 'Add new completed projects to display on the S.P.T. Electrical Services website.'}
                </p>
              </div>

              {activeTab === 'dashboard' && !showAddForm && (
                <button
                  type="button"
                  className="btn btn-primary admin-add-btn"
                  onClick={handleSelectAddProject}
                >
                  + Add New Project
                </button>
              )}
            </div>

            {successMessage && (
              <div className="admin-alert-success" role="status">
                <div className="admin-alert-success-content">
                  <IconCheckCircle size={18} />
                  <span>{successMessage}</span>
                </div>
                <Link to="/projects" className="admin-alert-link">
                  View on Projects &rarr;
                </Link>
              </div>
            )}

            {showAddForm && (
              <div className="admin-dash-form-section">
                <AddProjectForm
                  key="new"
                  onProjectAdded={handleProjectSubmit}
                  onCancel={() => setShowAddForm(false)}
                />
              </div>
            )}

            {projectsError && (
              <div className="admin-alert-error" role="alert">
                {projectsError}
              </div>
            )}

            {isLoadingProjects ? (
              <div className="admin-empty-card">
                <p className="admin-empty-desc">Loading projects from Firebase...</p>
              </div>
            ) : projects.length > 0 ? (
              <section className="admin-added-section" aria-label="Added projects">
                <h2 className="admin-added-heading">
                  Added Projects ({projects.length})
                </h2>
                <div className="admin-added-grid">
                  {projects.map((project) => (
                    <article key={project.id} className="admin-added-card">
                      <div className="admin-added-img-wrap">
                        <img
                          src={project.image}
                          alt={project.title}
                          className="admin-added-img"
                        />
                        {activeTab === 'projects' && (
                          <div
                            className="admin-card-menu-wrap"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              className="admin-card-pencil-btn"
                              onClick={() =>
                                setOpenMenuId((prev) => (prev === project.id ? null : project.id))
                              }
                              aria-label={`Options for ${project.title}`}
                              aria-expanded={openMenuId === project.id}
                            >
                              <IconPencil size={15} />
                            </button>

                            {openMenuId === project.id && (
                              <div className="admin-card-dropdown" role="menu">
                                <button
                                  type="button"
                                  className="admin-dropdown-item"
                                  role="menuitem"
                                  onClick={() => handleStartEdit(project)}
                                >
                                  <IconPencil size={14} />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  className="admin-dropdown-item admin-dropdown-delete"
                                  role="menuitem"
                                  onClick={() => handleRequestDelete(project)}
                                >
                                  <IconTrash size={14} />
                                  <span>Delete</span>
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="admin-added-body">
                        <h3 className="admin-added-title">{project.title}</h3>
                        <p className="admin-added-desc">{project.desc}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ) : (
              !showAddForm && (
                <div className="admin-empty-card">
                  <div className="admin-empty-icon">
                    <IconLayers size={26} />
                  </div>
                  <h2 className="admin-empty-title">No Projects Added Yet</h2>
                  <p className="admin-empty-desc">
                    Click <strong>+ Add New Project</strong> to upload a project image, title, and short description.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSelectAddProject}
                  >
                    + Add New Project
                  </button>
                </div>
              )
            )}
          </div>
        </main>
      </div>

      {/* Edit Project Popup Modal */}
      {editingProject && (
        <div
          className="admin-edit-overlay"
          onClick={() => setEditingProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Edit Project"
        >
          <div
            className="admin-edit-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <AddProjectForm
              key={editingProject.id}
              initialProject={editingProject}
              onProjectAdded={handleProjectSubmit}
              onCancel={() => setEditingProject(null)}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Warning Modal */}
      {deletingProject && (
        <div
          className="admin-delete-overlay"
          onClick={() => !isDeleting && setDeletingProject(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div
            className="admin-delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-delete-icon-wrap">
              <IconTrash size={24} />
            </div>
            <h2 id="delete-modal-title" className="admin-delete-title">
              Delete Project?
            </h2>
            <p className="admin-delete-text">
              Are you sure you want to delete <strong>&ldquo;{deletingProject.title}&rdquo;</strong>? This will permanently remove it from Firebase and the public Projects page.
            </p>

            {deleteError && (
              <div className="admin-alert-error" role="alert">
                {deleteError}
              </div>
            )}

            <div className="admin-delete-actions">
              <button
                type="button"
                className="btn btn-secondary admin-delete-cancel"
                onClick={() => setDeletingProject(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn admin-delete-confirm"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
