import { GraduationCap, Layers } from 'lucide-react';
import { EDUCATION, SKILL_GROUPS } from '../data/portfolioData';

export default function SkillsAndEducation() {
  return (
    <section id="skills" className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Layers size={14} />
            <span>Capabilities &amp; Foundations</span>
          </div>
          <h2 className="section-title">Technical Skills &amp; Education</h2>
          <p className="section-subtitle">
            Core engineering stack spanning cloud data platforms, applied ML/GenAI, and automated testing.
          </p>
        </div>

        <div className="skills-edu-grid">
          <div className="skills-grid">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.title}
                className={`skill-card ${group.accent === 'emerald' ? 'emerald' : ''}`}
              >
                <h3 className="skill-card-title">{group.title}</h3>
                <div className="tag-row">
                  {group.items.map((item) => (
                    <span className="tech-pill" key={item}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="edu-stack" aria-label="Academic Education">
            {EDUCATION.map((edu) => (
              <article
                key={edu.degree}
                className={`edu-card ${edu.primary ? 'primary' : ''}`}
              >
                <div className="section-eyebrow" style={{ marginBottom: '6px' }}>
                  <GraduationCap size={13} />
                  <span>{edu.institution} · {edu.period}</span>
                </div>
                <h3 className="edu-degree">{edu.degree}</h3>
                <div className="edu-meta">
                  <span>Academic Result</span>
                  <span className="edu-score">{edu.score}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
