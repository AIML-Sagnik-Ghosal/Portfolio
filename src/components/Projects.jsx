import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  FolderGit2,
  Github,
  LayoutTemplate,
  Sparkles,
} from 'lucide-react';
import { MORE_GITHUB_REPOS, PROJECT_CATEGORIES, PROJECTS } from '../data/portfolioData';

export default function Projects() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [showMoreRepos, setShowMoreRepos] = useState(false);

  const visibleProjects =
    activeCategory === 'All'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  return (
    <section id="projects" className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <FolderGit2 size={14} />
            <span>Selected Work</span>
          </div>
          <h2 className="section-title">Featured GitHub &amp; Academic Projects</h2>
          <p className="section-subtitle">
            End-to-end builds across local RAG, computer vision, game AI, and browser automation — each verified with source repositories and live deployments where available.
          </p>
        </div>

        <div className="filter-bar" role="group" aria-label="Filter projects by category">
          {PROJECT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              className={`filter-btn ${activeCategory === category ? 'active' : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="projects-grid">
          {visibleProjects.map((project) => (
            <article
              key={project.number}
              className={`project-card ${project.featured && activeCategory === 'All' ? 'featured' : ''}`}
            >
              <div>
                <div className="project-header">
                  <div className="project-title-group">
                    <span className="project-num">{project.number}</span>
                    <h3 className="project-title">{project.title}</h3>
                  </div>
                  <span className="project-cat">{project.category}</span>
                </div>

                <div className="project-subtitle">{project.subtitle}</div>
                <p className="project-desc">{project.description}</p>

                <div className="project-metric">
                  <Sparkles size={13} />
                  <span>{project.metric}</span>
                </div>

                <div className="tag-row">
                  {project.tech.map((tech) => (
                    <span className="tech-pill" key={tech}>
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="project-footer">
                {project.links.github && (
                  <a
                    className="project-link"
                    href={project.links.github}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Github size={15} />
                    <span>GitHub</span>
                    <ExternalLink size={13} />
                  </a>
                )}

                {project.links.demo && (
                  <a
                    className="project-link emerald"
                    href={project.links.demo}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>Live Demo</span>
                    <ExternalLink size={13} />
                  </a>
                )}

                {project.links.paper && (
                  <a
                    className="project-link emerald"
                    href={project.links.paper}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FileText size={15} />
                    <span>ICIIP 2025 Paper</span>
                    <ExternalLink size={13} />
                  </a>
                )}

                {project.links.template && (
                  <a
                    className="project-link"
                    href={project.links.template}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <LayoutTemplate size={15} />
                    <span>UI Template</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="more-repos-wrap">
          <button
            type="button"
            className="more-repos-toggle"
            aria-expanded={showMoreRepos}
            onClick={() => setShowMoreRepos((prev) => !prev)}
          >
            <Github size={16} />
            <span>
              {showMoreRepos ? 'Hide' : 'Explore'} Additional Public GitHub Repositories ({MORE_GITHUB_REPOS.length})
            </span>
            {showMoreRepos ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showMoreRepos && (
            <div className="more-repos-grid">
              {MORE_GITHUB_REPOS.map((repo) => (
                <a
                  key={repo.name}
                  className="mini-repo-card"
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <div>
                    <div className="mini-repo-top">
                      <span className="mini-repo-name">{repo.name}</span>
                      <span className="mini-repo-lang">{repo.language}</span>
                    </div>
                    <p className="mini-repo-desc">{repo.description}</p>
                  </div>
                  <span className="project-link">
                    <span>Open Repo</span>
                    <ExternalLink size={12} />
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
