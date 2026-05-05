import React from 'react';
import './TabBar.css';

export default function TabBar({ tabs, activeId, onSelect, onClose, onAdd }) {
  return (
    <div className="tabbar">
      <div className="tabbar__tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${tab.id === activeId ? 'tab--active' : ''}`}
            onClick={() => onSelect(tab.id)}
            title={tab.title}
          >
            <span className="tab__favicon">
              {tab.url ? (
                <img
                  src={`https://www.google.com/s2/favicons?sz=16&domain=${(() => { try { return new URL(tab.url).hostname; } catch { return ''; } })()}`}
                  alt=""
                  width="16"
                  height="16"
                  onError={e => { e.target.style.display = 'none'; }}
                />
              ) : (
                <TabGlobeIcon />
              )}
            </span>
            {tab.loading && <span className="tab__spinner" />}
            <span className="tab__title">{tab.title || 'New Tab'}</span>
            <span
              className="tab__close"
              role="button"
              tabIndex={0}
              onClick={e => { e.stopPropagation(); onClose(tab.id); }}
              onKeyDown={e => e.key === 'Enter' && onClose(tab.id)}
              title="Close tab"
            >
              <CloseIcon />
            </span>
          </button>
        ))}
        <button className="tabbar__new-tab" onClick={onAdd} title="New tab">
          <PlusIcon />
        </button>
      </div>
      <div className="tabbar__window-controls">
        <span className="wc-btn">&#8211;</span>
        <span className="wc-btn">&#9633;</span>
        <span className="wc-btn wc-btn--close">&#215;</span>
      </div>
    </div>
  );
}

function TabGlobeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="9.5" stroke="#9aa0a6" strokeWidth="1.4"/>
      <ellipse cx="12" cy="12" rx="3.8" ry="9.5" stroke="#9aa0a6" strokeWidth="1.4"/>
      <line x1="2.5" y1="12" x2="21.5" y2="12" stroke="#9aa0a6" strokeWidth="1.4"/>
      <line x1="4" y1="7.5" x2="20" y2="7.5" stroke="#9aa0a6" strokeWidth="1.4"/>
      <line x1="4" y1="16.5" x2="20" y2="16.5" stroke="#9aa0a6" strokeWidth="1.4"/>
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}
