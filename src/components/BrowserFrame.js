import React, { useRef, useEffect, useState, useCallback } from 'react';
import SearchResults from './SearchResults';
import './BrowserFrame.css';

const PROXY = 'https://api.allorigins.win/raw?url=';

const ALWAYS_EXTERNAL = [
  'google.com', 'youtube.com', 'facebook.com', 'instagram.com',
  'twitter.com', 'x.com', 'linkedin.com', 'github.com', 'reddit.com',
  'netflix.com', 'amazon.com', 'microsoft.com', 'apple.com',
  'whatsapp.com', 'gmail.com', 'mail.google.com',
];

function getDomain(url) {
  try { return new URL(url).hostname.replace('www.', ''); } catch { return url; }
}

function isSearchUrl(url) {
  return url.includes('google.com/search') || url.includes('duckduckgo.com/?q');
}

function isAlwaysExternal(url) {
  const domain = getDomain(url);
  return ALWAYS_EXTERNAL.some(d => domain === d || domain.endsWith('.' + d));
}

export default function BrowserFrame({ tab, onTitle, onLoadEnd }) {
  const [viewMode, setViewMode] = useState('loading');
  const [proxyHtml, setProxyHtml] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const prevUrl = useRef(null);

  const handleNavigate = useCallback((url) => {
    window.dispatchEvent(new CustomEvent('browser-navigate', { detail: { url, tabId: tab.id } }));
  }, [tab.id]);

  const load = useCallback(async (url) => {
    if (!url) return;

    if (isSearchUrl(url)) {
      const params = new URLSearchParams(new URL(url).search);
      const q = params.get('q') || '';
      setSearchQuery(q);
      setViewMode('search');
      onTitle(`${q} - Google Search`);
      onLoadEnd();
      return;
    }

    if (isAlwaysExternal(url)) {
      setViewMode('external');
      onTitle(getDomain(url));
      onLoadEnd();
      return;
    }

    setViewMode('loading');
    setProxyHtml('');

    try {
      const res = await fetch(PROXY + encodeURIComponent(url), {
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) throw new Error('proxy error');

      let html = await res.text();
      const base = new URL(url);

      // Inject base tag + fix root-relative paths
      html = html.replace(/(<head[^>]*>)/i, `$1<base href="${base.origin}/">`);

      const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
      if (titleMatch) onTitle(titleMatch[1].trim().slice(0, 80));
      else onTitle(getDomain(url));

      setProxyHtml(html);
      setViewMode('proxy');
      onLoadEnd();
    } catch {
      setViewMode('error');
      onLoadEnd();
    }
  }, [onTitle, onLoadEnd]);

  useEffect(() => {
    if (tab.url !== prevUrl.current) {
      prevUrl.current = tab.url;
      load(tab.url);
    }
  }, [tab.url, load]);

  return (
    <div className="browser-frame">
      {viewMode === 'loading' && <LoadingView domain={getDomain(tab.url)} />}

      {viewMode === 'search' && (
        <SearchResults query={searchQuery} onNavigate={handleNavigate} />
      )}

      {viewMode === 'proxy' && (
        <iframe
          className="browser-frame__iframe"
          srcDoc={proxyHtml}
          title={tab.title}
          sandbox="allow-scripts allow-same-origin allow-forms"
        />
      )}

      {viewMode === 'external' && (
        <ExternalView url={tab.url} domain={getDomain(tab.url)} />
      )}

      {viewMode === 'error' && (
        <ErrorView url={tab.url} />
      )}
    </div>
  );
}

function LoadingView({ domain }) {
  return (
    <div className="bf-loading">
      <div className="bf-loading__progress">
        <div className="bf-loading__bar" />
      </div>
      <div className="bf-loading__body">
        <div className="bf-spinner" />
        <p className="bf-loading__text">Loading {domain}...</p>
      </div>
    </div>
  );
}

function ExternalView({ url, domain }) {
  return (
    <div className="ext-view">
      <div className="ext-view__card">
        <img
          className="ext-view__favicon"
          src={`https://www.google.com/s2/favicons?sz=64&domain=${domain}`}
          alt={domain}
          onError={e => { e.target.style.display = 'none'; }}
        />
        <h2 className="ext-view__domain">{domain}</h2>
        <p className="ext-view__msg">
          This website blocks embedding for security reasons.
          This is standard behavior across all major platforms.
        </p>
        <a
          className="ext-view__btn"
          href={url}
          target="_blank"
          rel="noreferrer"
        >
          Open {domain} in new window
        </a>
      </div>
    </div>
  );
}

function ErrorView({ url }) {
  return (
    <div className="error-view">
      <div className="error-view__content">
        <div className="error-view__code">ERR_CONNECTION_FAILED</div>
        <h1 className="error-view__heading">This site can't be reached</h1>
        <p className="error-view__url">{url}</p>
        <p className="error-view__desc">
          The server did not respond or the content could not be fetched.
        </p>
        <a className="error-view__btn" href={url} target="_blank" rel="noreferrer">
          Open in new window
        </a>
      </div>
    </div>
  );
}
