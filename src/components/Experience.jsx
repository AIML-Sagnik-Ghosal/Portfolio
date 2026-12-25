import { Briefcase, ExternalLink } from 'lucide-react';
import { EXPERIENCES } from '../data/portfolioData';

export default function Experience() {
  return (
    <section id="experience" className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Briefcase size={14} />
            <span>Career &amp; Internships</span>
          </div>
          <h2 className="section-title">Experience &amp; Production Impact</h2>
          <p className="section-subtitle">
            Building data pipelines, automating enterprise QA workflows, and shipping full-stack analytics tools.
          </p>
        </div>

        <div className="timeline">
          {EXPERIENCES.map((exp) => (
            <article
              key={exp.id}
              className={`timeline-item ${exp.type === 'Full-Time' ? 'full-time' : ''}`}
            >
              <span className="timeline-dot" aria-hidden="true" />
              <div className="exp-top">
                <div>
                  <div className="exp-company-row">
                    <h3 className="exp-company">{exp.company}</h3>
                    <span className="exp-type-badge">{exp.type}</span>
                    {exp.repoUrl && (
                      <a
                        className="project-link"
                        href={exp.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>Repo</span>
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                  <div className="exp-role">{exp.role}</div>
                </div>
                <div className="exp-period">{exp.period}</div>
              </div>

              {exp.highlights.map((group, idx) => (
                <div key={idx}>
                  {group.title && <h4 className="exp-stream-title">{group.title}</h4>}
                  <ul className="exp-bullets">
                    {group.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="tag-row">
                {exp.tools.map((tool) => (
                  <span className="tech-pill" key={tool}>
                    {tool}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
