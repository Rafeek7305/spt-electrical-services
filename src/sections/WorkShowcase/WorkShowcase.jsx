import { useState, useRef, useEffect } from 'react';
import { getProjects } from '../../services/projectService';
import {
  IconZap,
  IconArrowUpRight,
  IconX,
  IconShieldCheck,
  IconArrowRight,
  IconChevronLeft,
  IconChevronRight
} from '../../components/common/Icons';
import './WorkShowcase.css';

export const WorkShowcase = ({ onOpenContactModal }) => {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const sliderRef = useRef(null);

  useEffect(() => {
    let active = true;
    const loadProjects = async () => {
      setIsLoading(true);
      try {
        const list = await getProjects();
        if (active) {
          setProjects(list);
        }
      } catch {
        if (active) {
          setProjects([]);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  const checkScrollPosition = () => {
    if (sliderRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScrollPosition();
    window.addEventListener('resize', checkScrollPosition);
    return () => window.removeEventListener('resize', checkScrollPosition);
  }, [projects]);

  const scrollPrev = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: -390, behavior: 'smooth' });
    }
  };

  const scrollNext = () => {
    if (sliderRef.current) {
      sliderRef.current.scrollBy({ left: 390, behavior: 'smooth' });
    }
  };

  return (
    <section id="gallery" className="work-section">
      {/* Ambient background glows */}
      <div className="work-ambient-glow work-glow-top"></div>
      <div className="work-ambient-glow work-glow-bottom"></div>

      <div className="container work-container">
        {/* Section Header */}
        <div className="work-header">
          <div className="work-eyebrow-tag">
            <IconZap size={14} className="work-zap-icon" />
            <span>PROJECT PORTFOLIO</span>
          </div>

          <h2 className="work-main-title">
            Our Work <span className="work-gold-accent">Showcase</span>
          </h2>

          <p className="work-main-subtitle">
            Explore our recent electrical installations, commercial lighting architectures, and panel upgrades completed for our clients.
          </p>

          {projects.length > 0 && (
            <div className="work-controls-bar">
              <div className="work-slider-nav-btns">
                <button
                  className={`slider-arrow-btn prev-arrow ${!canScrollLeft ? 'arrow-disabled' : ''}`}
                  onClick={scrollPrev}
                  aria-label="Scroll projects left"
                  type="button"
                  disabled={!canScrollLeft}
                >
                  <IconChevronLeft size={20} />
                </button>
                <button
                  className={`slider-arrow-btn next-arrow ${!canScrollRight ? 'arrow-disabled' : ''}`}
                  onClick={scrollNext}
                  aria-label="Scroll projects right"
                  type="button"
                  disabled={!canScrollRight}
                >
                  <IconChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="work-empty-state">
            <p className="work-empty-text">Loading projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="work-empty-state">
            <IconZap size={22} className="work-empty-icon" />
            <p className="work-empty-text">No projects published yet.</p>
          </div>
        ) : (
          <>
            <div
              className="work-scroller-track"
              ref={sliderRef}
              onScroll={checkScrollPosition}
            >
              {projects.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="work-scroller-card"
                  onClick={() => setSelectedProject(item)}
                >
                  <div className="project-card-inner">
                    <div className="project-img-wrapper">
                      <img
                        src={item.image}
                        alt={`${item.title} - S.P.T. Electrical Services`}
                        className="project-cover-image"
                        loading="lazy"
                        width="600"
                        height="450"
                      />
                      <div className="project-gradient-scrim"></div>

                      <div className="project-top-badges">
                        <span></span>
                        <span className="project-view-icon-circle">
                          <IconArrowUpRight size={18} />
                        </span>
                      </div>

                      <div className="project-num-watermark">
                        <span>{String(idx + 1).padStart(2, '0')}</span>
                      </div>

                      <div className="project-content-overlay">
                        <h3 className="project-title">{item.title}</h3>
                        <p className="project-desc">{item.desc}</p>

                        <div className="project-action-link">
                          <span>Explore Case Details</span>
                          <IconArrowRight size={16} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="work-scroll-indicator-row">
              <span className="scroll-swipe-hint">
                &larr; Swipe or drag to browse {projects.length} {projects.length === 1 ? 'project' : 'projects'} &rarr;
              </span>
            </div>
          </>
        )}

        {/* Modal Lightbox Preview */}
        {selectedProject && (
          <div className="lightbox-backdrop" onClick={() => setSelectedProject(null)}>
            <div className="lightbox-modal-card" onClick={(e) => e.stopPropagation()}>
              <button
                className="lightbox-close-circle"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project preview"
                type="button"
              >
                <IconX size={20} />
              </button>

              <div className="lightbox-image-side">
                <img
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  className="lightbox-hero-img"
                  width="600"
                  height="450"
                  loading="lazy"
                />
                <div className="lightbox-img-badge">
                  <IconShieldCheck size={16} />
                  <span>100% Certified Execution</span>
                </div>
              </div>

              <div className="lightbox-details-side">
                <div className="lightbox-category-tag">
                  <IconZap size={14} />
                  <span>S.P.T. Electrical Project</span>
                </div>

                <h3 className="lightbox-heading">{selectedProject.title}</h3>
                <p className="lightbox-long-desc">{selectedProject.desc}</p>

                <div className="lightbox-actions-group">
                  <button
                    className="lightbox-cta-btn"
                    onClick={() => {
                      const projTitle = selectedProject.title;
                      setSelectedProject(null);
                      onOpenContactModal(`Inquiry about ${projTitle}`);
                    }}
                    type="button"
                  >
                    <span>Request Similar Project</span>
                    <IconArrowRight size={18} />
                  </button>

                  <button
                    className="lightbox-cancel-btn"
                    onClick={() => setSelectedProject(null)}
                    type="button"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
