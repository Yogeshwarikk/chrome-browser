import React, { useState } from 'react';
import './NewTabPage.css';

const SHORTCUTS = [
  { label: 'Google',    url: 'https://www.google.com',     bg: '#4285f4', text: 'G' },
  { label: 'YouTube',   url: 'https://www.youtube.com',    bg: '#ff0000', text: 'Y' },
  { label: 'Gmail',     url: 'https://mail.google.com',    bg: '#ea4335', text: 'M' },
  { label: 'Drive',     url: 'https://drive.google.com',   bg: '#fbbc05', text: 'D' },
  { label: 'Wikipedia', url: 'https://www.wikipedia.org',  bg: '#737373', text: 'W' },
  { label: 'GitHub',    url: 'https://github.com',         bg: '#24292e', text: 'G' },
  { label: 'Twitter',   url: 'https://twitter.com',        bg: '#1da1f2', text: 'T' },
  { label: 'LinkedIn',  url: 'https://linkedin.com',       bg: '#0077b5', text: 'in' },
];

export default function NewTabPage({ onNavigate }) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) onNavigate(query.trim());
  };

  return (
    <div className="ntp">
      <div className="ntp__body">
        <div className="ntp__logo" aria-label="Google">
          <span style={{ color: '#4285f4' }}>G</span>
          <span style={{ color: '#ea4335' }}>o</span>
          <span style={{ color: '#fbbc05' }}>o</span>
          <span style={{ color: '#4285f4' }}>g</span>
          <span style={{ color: '#34a853' }}>l</span>
          <span style={{ color: '#ea4335' }}>e</span>
        </div>

        <form className="ntp__search-form" onSubmit={handleSubmit}>
          <div className="ntp__search-box">
            <span className="ntp__search-icon">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="8.5" cy="8.5" r="5.5" stroke="#9aa0a6" strokeWidth="1.8"/>
                <path d="M14 14l4 4" stroke="#9aa0a6" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </span>
            <input
              className="ntp__search-input"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search Google or type a URL"
              autoFocus
              spellCheck={false}
            />
            <span className="ntp__mic-icon">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="6" y="1" width="6" height="10" rx="3" stroke="#4285f4" strokeWidth="1.5"/>
                <path d="M3 9a6 6 0 0012 0" stroke="#4285f4" strokeWidth="1.5" strokeLinecap="round"/>
                <line x1="9" y1="15" x2="9" y2="17" stroke="#4285f4" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </span>
          </div>
          <div className="ntp__search-btns">
            <button type="submit" className="ntp__btn">Google Search</button>
            <button
              type="button"
              className="ntp__btn"
              onClick={() => onNavigate('https://www.google.com/doodles')}
            >
              I'm Feeling Lucky
            </button>
          </div>
        </form>

        <div className="ntp__shortcuts">
          {SHORTCUTS.map(s => (
            <button
              key={s.label}
              className="shortcut"
              onClick={() => onNavigate(s.url)}
            >
              <span className="shortcut__icon" style={{ background: s.bg }}>
                {s.text}
              </span>
              <span className="shortcut__label">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="ntp__footer">
        <span className="ntp__region">India</span>
        <div className="ntp__footer-links">
          <a href="#advertising">Advertising</a>
          <a href="#business">Business</a>
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
          <a href="#settings">Settings</a>
        </div>
      </div>
    </div>
  );
}
