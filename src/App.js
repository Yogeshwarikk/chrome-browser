import React, { useState, useEffect } from 'react';
import TabBar from './components/TabBar';
import Toolbar from './components/Toolbar';
import BrowserFrame from './components/BrowserFrame';
import NewTabPage from './components/NewTabPage';
import './App.css';

let nextId = 1;

function makeTab(url = '', title = 'New Tab') {
  return {
    id: nextId++,
    url,
    title,
    loading: false,
    history: url ? [url] : [],
    historyIndex: url ? 0 : -1,
  };
}

export default function App() {
  const [tabs, setTabs] = useState([makeTab()]);
  const [activeId, setActiveId] = useState(1);
  const [addressValue, setAddressValue] = useState('');

  const activeTab = tabs.find(t => t.id === activeId) || tabs[0];

  useEffect(() => {
    setAddressValue(activeTab?.url || '');
  }, [activeId, activeTab?.url]);

  const updateTab = (id, patch) =>
    setTabs(prev => prev.map(t => (t.id === id ? { ...t, ...patch } : t)));

  const resolveUrl = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^[a-z0-9-]+\.[a-z]{2,}/i.test(trimmed) && !trimmed.includes(' '))
      return 'https://' + trimmed;
    return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}`;
  };

  const navigate = (raw, tabId = activeId) => {
    const url = resolveUrl(raw);
    if (!url) return;
    setTabs(prev =>
      prev.map(t => {
        if (t.id !== tabId) return t;
        const hist = [...t.history.slice(0, t.historyIndex + 1), url];
        return { ...t, url, title: 'Loading...', loading: true, history: hist, historyIndex: hist.length - 1 };
      })
    );
    setAddressValue(url);
  };

  const goBack = () => {
    const t = tabs.find(x => x.id === activeId);
    if (!t || t.historyIndex <= 0) return;
    const idx = t.historyIndex - 1;
    const url = t.history[idx];
    updateTab(activeId, { url, historyIndex: idx, loading: true, title: 'Loading...' });
    setAddressValue(url);
  };

  const goForward = () => {
    const t = tabs.find(x => x.id === activeId);
    if (!t || t.historyIndex >= t.history.length - 1) return;
    const idx = t.historyIndex + 1;
    const url = t.history[idx];
    updateTab(activeId, { url, historyIndex: idx, loading: true, title: 'Loading...' });
    setAddressValue(url);
  };

  const reload = () => {
    const t = tabs.find(x => x.id === activeId);
    if (!t?.url) return;
    updateTab(activeId, { loading: true });
  };

  const addTab = () => {
    const tab = makeTab();
    setTabs(prev => [...prev, tab]);
    setActiveId(tab.id);
    setAddressValue('');
  };

  const closeTab = (id) => {
    if (tabs.length === 1) {
      const fresh = makeTab();
      setTabs([fresh]);
      setActiveId(fresh.id);
      return;
    }
    const idx = tabs.findIndex(t => t.id === id);
    const remaining = tabs.filter(t => t.id !== id);
    setTabs(remaining);
    if (activeId === id) {
      const next = remaining[Math.min(idx, remaining.length - 1)];
      setActiveId(next.id);
    }
  };

  // Listen for navigation events emitted from inside BrowserFrame / SearchResults
  useEffect(() => {
    const handler = (e) => {
      const { url, tabId } = e.detail || {};
      if (url) navigate(url, tabId || activeId);
    };
    window.addEventListener('browser-navigate', handler);
    return () => window.removeEventListener('browser-navigate', handler);
  }, [activeId]); // eslint-disable-line

  const canBack = activeTab && activeTab.historyIndex > 0;
  const canForward = activeTab && activeTab.historyIndex < activeTab.history.length - 1;

  return (
    <div className="browser-shell">
      <div className="browser-chrome">
        <TabBar
          tabs={tabs}
          activeId={activeId}
          onSelect={setActiveId}
          onClose={closeTab}
          onAdd={addTab}
        />
        <Toolbar
          address={addressValue}
          onAddressChange={setAddressValue}
          onNavigate={navigate}
          onBack={goBack}
          onForward={goForward}
          onReload={reload}
          canBack={canBack}
          canForward={canForward}
          loading={activeTab?.loading}
        />
      </div>
      <div className="browser-viewport">
        {tabs.map(tab => (
          <div
            key={tab.id}
            className={`tab-panel ${tab.id === activeId ? 'tab-panel--active' : ''}`}
          >
            {tab.url ? (
              <BrowserFrame
                tab={tab}
                onTitle={title => updateTab(tab.id, { title })}
                onLoadEnd={() => updateTab(tab.id, { loading: false })}
              />
            ) : (
              <NewTabPage onNavigate={url => navigate(url, tab.id)} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
