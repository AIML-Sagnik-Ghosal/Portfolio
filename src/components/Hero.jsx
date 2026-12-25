import {
  ArrowDownRight,
  Cpu,
  Database,
  ExternalLink,
  GitBranch,
  Github,
  Linkedin,
  Workflow,
} from 'lucide-react';
import { HERO_KPIS, PROFILE } from '../data/portfolioData';

const PIPELINE_NODES = [
  {
    icon: Database,
    name: 'Snowflake & Alation ETL',
    badge: '200K+ Lineages · 98%',
    variant: 'emerald',
  },
  {
    icon: Workflow,
    name: 'Airflow / Astronomer DAGs',
    badge: '-75% Manual Effort',
    variant: 'cyan',
  },
  {
    icon: Cpu,
    name: 'Local RAG & Qwen2.5 CPU',
    badge: '<30s · 0 API Cost',
    variant: 'emerald',
  },
  {
    icon: GitBranch,
    name: 'CV & Motion Transfer (TPS)',
    badge: 'ICIIP 2025 Paper',
    variant: 'cyan',
  },
];

export default function Hero() {
  return (
    <section id="top" className="hero-section">
      <div className="container">
        <div className="hero-layout">
          <div>
            <div className="status-pill">
              <span className="status-dot" aria-hidden="true" />
              <span>{PROFILE.availability}</span>
            </div>

            <h1 className="hero-title">
              {PROFILE.name}
              <span className="hero-role">{PROFILE.role}</span>
            </h1>

            <p className="hero-tagline">{PROFILE.tagline}</p>

            <div className="hero-actions">
              <a className="btn-primary" href="#projects">
                <span>View Projects</span>
                <ArrowDownRight size={17} />
              </a>
              <a
                className="btn-secondary"
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
              >
                <Github size={17} />
                <span>GitHub</span>
                <ExternalLink size={14} />
              </a>
              <a
                className="btn-secondary"
                href={PROFILE.links.linkedin}
                target="_blank"
                rel="noreferrer"
              >
                <Linkedin size={17} />
                <span>LinkedIn</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          <aside className="pipeline-card" aria-label="Core engineering systems overview">
            <div className="pipeline-card-header">
              <div className="pipeline-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span>systems.stack // active</span>
            </div>
            <div className="pipeline-nodes">
              {PIPELINE_NODES.map((node) => {
                const Icon = node.icon;
                return (
                  <div className="pipeline-node" key={node.name}>
                    <div className="pipeline-node-left">
                      <Icon size={16} />
                      <span>{node.name}</span>
                    </div>
                    <span className={`pipeline-badge ${node.variant}`}>{node.badge}</span>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>

        <div className="kpi-grid" aria-label="Key impact metrics">
          {HERO_KPIS.map((kpi) => (
            <div className="kpi-card" key={kpi.label}>
              <div className="kpi-value-row">
                <span className={`kpi-value ${kpi.accent}`}>{kpi.value}</span>
                {kpi.subValue && <span className="kpi-subvalue">{kpi.subValue}</span>}
              </div>
              <div className="kpi-label">{kpi.label}</div>
              <div className="kpi-detail">{kpi.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
