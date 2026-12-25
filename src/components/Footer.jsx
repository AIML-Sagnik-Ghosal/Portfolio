import { ArrowUp } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <span>
          © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.role}
        </span>
        <a className="project-link" href="#top">
          <span>Back to top</span>
          <ArrowUp size={14} />
        </a>
      </div>
    </footer>
  );
}
