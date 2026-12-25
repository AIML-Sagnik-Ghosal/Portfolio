import { useState } from 'react';
import {
  Award,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  Phone,
  Terminal,
  Trophy,
} from 'lucide-react';
import { ACHIEVEMENTS, PROFILE } from '../data/portfolioData';

const CONTACT_CARDS = [
  {
    label: 'Email',
    value: PROFILE.links.email,
    href: `mailto:${PROFILE.links.email}`,
    copyValue: PROFILE.links.email,
    icon: Mail,
    external: false,
  },
  {
    label: 'GitHub',
    value: PROFILE.links.githubHandle,
    href: PROFILE.links.github,
    icon: Github,
    external: true,
  },
  {
    label: 'LinkedIn',
    value: PROFILE.links.linkedinHandle,
    href: PROFILE.links.linkedin,
    icon: Linkedin,
    external: true,
  },
  {
    label: 'LeetCode',
    value: PROFILE.links.leetcodeHandle,
    href: PROFILE.links.leetcode,
    icon: Code2,
    external: true,
  },
  {
    label: 'CodeChef',
    value: PROFILE.links.codechefHandle,
    href: PROFILE.links.codechef,
    icon: Terminal,
    external: true,
  },
  {
    label: 'Phone',
    value: PROFILE.links.phone,
    href: PROFILE.links.phoneHref,
    copyValue: PROFILE.links.phone,
    icon: Phone,
    external: false,
  },
];

export default function AchievementsAndContact() {
  const [copiedLabel, setCopiedLabel] = useState('');

  const handleCopy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedLabel(label);
      setTimeout(() => setCopiedLabel(''), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  return (
    <section id="achievements" className="section">
      <div className="container">
        <div className="section-header">
          <div className="section-eyebrow">
            <Trophy size={14} />
            <span>Milestones &amp; Direct Links</span>
          </div>
          <h2 className="section-title">Achievements &amp; Connect</h2>
          <p className="section-subtitle">
            Published research, national exam ranks, competitive coding milestones, and direct profile links.
          </p>
        </div>

        <div className="ach-contact-grid">
          <div className="achievements-list">
            {ACHIEVEMENTS.map((item) => (
              <article className="achievement-card" key={item.title}>
                <div className="achievement-top">
                  <h3 className="achievement-title">{item.title}</h3>
                  <span className="achievement-badge">
                    <Award size={11} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                    {item.badge}
                  </span>
                </div>
                <p className="achievement-desc">{item.description}</p>
                {item.href && (
                  <a
                    className="achievement-link"
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>{item.linkLabel}</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </article>
            ))}
          </div>

          <div id="contact" className="contact-column" aria-label="Direct contact links">
            <h3 className="contact-column-title">Direct Links</h3>
            <div className="contact-list">
              {CONTACT_CARDS.map((card) => {
                const Icon = card.icon;
                const isCopied = copiedLabel === card.label;
                return (
                  <div className="contact-card" key={card.label}>
                    <a
                      className="contact-main"
                      href={card.href}
                      target={card.external ? '_blank' : undefined}
                      rel={card.external ? 'noreferrer' : undefined}
                    >
                      <span className="contact-icon">
                        <Icon size={17} />
                      </span>
                      <div className="contact-text">
                        <div className="contact-label">{card.label}</div>
                        <span className="contact-value">{card.value}</span>
                      </div>
                    </a>

                    <div className="contact-actions">
                      {card.copyValue && (
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Copy ${card.label}`}
                          title={isCopied ? 'Copied!' : `Copy ${card.label}`}
                          onClick={() => handleCopy(card.label, card.copyValue)}
                        >
                          {isCopied ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      )}
                      {card.external && (
                        <a
                          className="icon-btn"
                          href={card.href}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${card.label}`}
                        >
                          <ExternalLink size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
