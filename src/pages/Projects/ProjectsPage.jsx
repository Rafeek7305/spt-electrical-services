import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { SEO } from '../../components/common/SEO';

const projectsBreadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: 'https://sptelectricalscliniclab.com/'
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Projects',
      item: 'https://sptelectricalscliniclab.com/projects'
    }
  ]
};
import { Header } from '../../components/Header/Header';
import { Footer } from '../../components/Footer/Footer';
import { QuickContactModal } from '../../components/common/QuickContactModal';
import { 
  IconZap, 
  IconShieldCheck, 
  IconCheckCircle, 
  IconArrowRight,
  IconWhatsApp,
  IconX
} from '../../components/common/Icons';

import imgBreadcrumb from '../../assets/images/services/services_breadcrumb.png';

import { getProjects } from '../../services/projectService';
import './ProjectsPage.css';

export const ProjectsPage = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleOpenContactModal = (serviceName = '') => {
    setSelectedService(serviceName);
    setModalOpen(true);
  };

  const handleCloseContactModal = () => {
    setModalOpen(false);
    setSelectedService('');
  };

  const [projectsList, setProjectsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [previewProject, setPreviewProject] = useState(null);

  useEffect(() => {
    if (!previewProject) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setPreviewProject(null);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [previewProject]);

  useEffect(() => {
    let active = true;

    const fetchProjects = async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const firebaseProjects = await getProjects();
        if (active) {
          setProjectsList(firebaseProjects);
        }
      } catch (err) {
        if (active) {
          setLoadError(err.message || 'Unable to load projects right now.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    fetchProjects();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="projects-page-root">
      <SEO 
        title="Electrical Projects & Work Portfolio | S.P.T. Electrical Services"
        description="Browse completed residential, commercial, and panel installation projects by S.P.T. Electrical Services in Tirunelveli, Palayamkottai, and surrounding areas."
        canonicalUrl="https://sptelectricalscliniclab.com/projects"
        structuredData={projectsBreadcrumbSchema}
      />
      <Header onOpenContactModal={handleOpenContactModal} />

      <main className="projects-main-content">
        {/* ==========================================================================
           PAGE TITLE BREADCRUMB BANNER
           ========================================================================== */}
        <section className="sp-breadcrumb-banner">
          <div 
            className="sp-breadcrumb-bg"
            style={{ backgroundImage: `url(${imgBreadcrumb})` }}
          ></div>
          <div className="sp-breadcrumb-overlay"></div>
          <div className="sp-breadcrumb-glow"></div>

          <div className="container sp-breadcrumb-container">
            <div className="sp-breadcrumb-content">
              {/* Breadcrumb Navigation Trail */}
              <nav className="sp-breadcrumb-nav" aria-label="Breadcrumb navigation">
                <IconZap size={14} className="sp-crumb-icon" />
                <a 
                  href="/" 
                  className="sp-crumb-link" 
                  onClick={(e) => { e.preventDefault(); navigate('/'); }}
                >
                  Home
                </a>
                <span className="sp-crumb-sep">/</span>
                <span className="sp-crumb-active" aria-current="page">Projects</span>
              </nav>

              {/* Page Title */}
              <h1 className="sp-breadcrumb-title">
                Our <span className="sp-gold-accent-shimmer">Projects</span>
              </h1>

              {/* Subtitle */}
              <p className="sp-breadcrumb-subtitle">
                Explore our portfolio of completed residential, commercial, and panel installation projects across Tirunelveli &amp; Palayamkottai.
              </p>

              {/* Quick Trust Highlights */}
              <div className="sp-breadcrumb-highlights">
                <div className="sp-crumb-highlight-item">
                  <IconShieldCheck size={16} className="sp-hl-icon" />
                  <span>Licensed & Certified Contracting</span>
                </div>
                <div className="sp-crumb-highlight-item">
                  <IconCheckCircle size={16} className="sp-hl-icon" />
                  <span>Transparent Upfront Quotes</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==========================================================================
           PROJECTS SHOWCASE GRID
           ========================================================================== */}
        <section className="pj-grid-section">
          <div className="container">
            <div className="sp-section-header">
              <span className="sp-sub-eyebrow">PORTFOLIO</span>
              <h2 className="sp-section-title">
                Featured Electrical <span className="sp-gold-gradient">Work</span>
              </h2>
              <p className="sp-section-desc">
                A selection of electrical installations, wiring upgrades, and maintenance completed for our clients.
              </p>
            </div>

            {isLoading ? (
              <div className="pj-state-box">
                <p className="pj-state-text">Loading projects...</p>
              </div>
            ) : loadError ? (
              <div className="pj-state-box pj-state-error">
                <p className="pj-state-text">{loadError}</p>
              </div>
            ) : projectsList.length === 0 ? (
              <div className="pj-state-box">
                <p className="pj-state-text">No projects have been published yet.</p>
              </div>
            ) : (
              <div className="pj-cards-grid">
                {projectsList.map((project, idx) => (
                  <div key={project.id || idx} className="pj-card">
                    <button
                      type="button"
                      className="pj-card-img-wrap pj-card-img-btn"
                      onClick={() => setPreviewProject(project)}
                      aria-label={`View full image for ${project.title}`}
                    >
                      <img 
                        src={project.image} 
                        alt={`${project.title} - S.P.T. Electrical Services`}
                        className="pj-card-img" 
                        width="600"
                        height="380"
                        loading="lazy"
                      />
                    </button>

                    <div className="pj-card-body">
                      <h3 className="pj-card-title">{project.title}</h3>
                      <p className="pj-card-desc">{project.desc}</p>

                      <div className="pj-card-footer">
                        <button 
                          className="pj-card-btn"
                          onClick={() => handleOpenContactModal(`Inquiry about ${project.title}`)}
                          type="button"
                        >
                          <span>Inquire Similar Project</span>
                          <IconArrowRight size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ==========================================================================
           CLOSING CTA
           ========================================================================== */}
        <section className="sp-cta-section">
          <div className="container">
            <div className="sp-cta-banner">
              <div className="sp-cta-glow"></div>
              
              <div className="sp-cta-content">
                <div className="sp-cta-badge">
                  <IconZap size={16} />
                  <span>S.P.T. ELECTRICAL SERVICES</span>
                </div>

                <h2 className="sp-cta-heading">Have a Project in Mind?</h2>
                <p className="sp-cta-text">
                  Get in touch with S.P.T. Electrical Services to discuss your upcoming installation or repair project.
                </p>

                <div className="sp-cta-buttons">
                  <button 
                    className="sp-cta-main-btn"
                    onClick={() => handleOpenContactModal('Projects Page Inquiry')}
                    type="button"
                  >
                    <IconZap size={18} />
                    <span>Get a Service</span>
                  </button>

                  <a 
                    href="https://wa.me/919486939201?text=Hi%2C%20I%20have%20an%20electrical%20project%20inquiry." 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="sp-cta-whatsapp-btn"
                  >
                    <IconWhatsApp size={18} />
                    <span>WhatsApp Direct Chat</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer onOpenContactModal={handleOpenContactModal} />

      <QuickContactModal 
        isOpen={modalOpen} 
        onClose={handleCloseContactModal} 
        defaultService={selectedService}
      />

      {previewProject && (
        <div
          className="pj-lightbox-overlay"
          onClick={() => setPreviewProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label={previewProject.title}
        >
          <div
            className="pj-lightbox-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="pj-lightbox-close"
              onClick={() => setPreviewProject(null)}
              aria-label="Close image preview"
            >
              <IconX size={20} />
            </button>

            <div className="pj-lightbox-img-wrap">
              <img
                src={previewProject.image}
                alt={previewProject.title}
                className="pj-lightbox-img"
              />
            </div>

            <div className="pj-lightbox-caption">
              <h3 className="pj-lightbox-title">{previewProject.title}</h3>
              {previewProject.desc && (
                <p className="pj-lightbox-desc">{previewProject.desc}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
