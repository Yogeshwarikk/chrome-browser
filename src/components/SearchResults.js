import React, { useEffect, useState, useCallback } from 'react';
import './SearchResults.css';

const DDG_API = 'https://api.duckduckgo.com/?format=json&no_redirect=1&no_html=1&q=';

export default function SearchResults({ query, onNavigate }) {
  const [results, setResults] = useState([]);
  const [abstract, setAbstract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [relatedTopics, setRelatedTopics] = useState([]);

  const fetchResults = useCallback(async (q) => {
    setLoading(true);
    setResults([]);
    setAbstract(null);
    setRelatedTopics([]);

    try {
      const res = await fetch(DDG_API + encodeURIComponent(q), {
        signal: AbortSignal.timeout(8000),
      });
      const data = await res.json();

      // Abstract (instant answer)
      if (data.AbstractText) {
        setAbstract({
          text: data.AbstractText,
          source: data.AbstractSource,
          url: data.AbstractURL,
          image: data.Image,
        });
      }

      // Related topics as search results
      const topics = (data.RelatedTopics || [])
        .filter(t => t.FirstURL && t.Text)
        .slice(0, 10)
        .map(t => ({
          title: t.Text.split(' - ')[0] || t.Text.slice(0, 60),
          url: t.FirstURL,
          snippet: t.Text,
          displayUrl: t.FirstURL.replace('https://', '').replace('http://', ''),
          favicon: `https://www.google.com/s2/favicons?sz=16&domain=${(() => { try { return new URL(t.FirstURL).hostname; } catch { return ''; } })()}`,
        }));

      // If no related topics, generate web results from query
      if (topics.length === 0) {
        const fallback = generateFallbackResults(q);
        setResults(fallback);
      } else {
        setResults(topics);
      }
    } catch {
      setResults(generateFallbackResults(q));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (query) fetchResults(query);
  }, [query, fetchResults]);

  const handleResultClick = (url) => {
    onNavigate(url);
  };

  return (
    <div className="sr-page">
      {/* Top search bar */}
      <div className="sr-topbar">
        <div className="sr-logo">
          <span style={{ color: '#4285f4' }}>G</span>
          <span style={{ color: '#ea4335' }}>o</span>
          <span style={{ color: '#fbbc05' }}>o</span>
          <span style={{ color: '#4285f4' }}>g</span>
          <span style={{ color: '#34a853' }}>l</span>
          <span style={{ color: '#ea4335' }}>e</span>
        </div>
        <div className="sr-search-box">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="7.5" cy="7.5" r="5" stroke="#9aa0a6" strokeWidth="1.6"/>
            <path d="M12 12l4 4" stroke="#9aa0a6" strokeWidth="1.6" strokeLinecap="round"/>
          </svg>
          <span className="sr-query-text">{query}</span>
        </div>
        <div className="sr-topbar-tabs">
          <span className="sr-tab sr-tab--active">All</span>
          <span className="sr-tab">Images</span>
          <span className="sr-tab">News</span>
          <span className="sr-tab">Videos</span>
          <span className="sr-tab">Maps</span>
        </div>
      </div>

      <div className="sr-body">
        <div className="sr-main">
          {loading ? (
            <div className="sr-loading">
              <div className="sr-skeleton" style={{ width: '60%', height: 16 }} />
              <div className="sr-skeleton" style={{ width: '90%', height: 12 }} />
              <div className="sr-skeleton" style={{ width: '80%', height: 12 }} />
              <div style={{ marginTop: 24 }} />
              <div className="sr-skeleton" style={{ width: '55%', height: 16 }} />
              <div className="sr-skeleton" style={{ width: '85%', height: 12 }} />
              <div className="sr-skeleton" style={{ width: '70%', height: 12 }} />
            </div>
          ) : (
            <>
              <p className="sr-count">About {(Math.random() * 900 + 100).toFixed(0)} million results</p>

              {/* Instant answer card */}
              {abstract && (
                <div className="sr-abstract">
                  <div className="sr-abstract__body">
                    {abstract.image && (
                      <img className="sr-abstract__img" src={abstract.image} alt="" />
                    )}
                    <div className="sr-abstract__text">
                      <p>{abstract.text}</p>
                      {abstract.source && (
                        <a
                          className="sr-abstract__source"
                          href={abstract.url}
                          onClick={e => { e.preventDefault(); handleResultClick(abstract.url); }}
                        >
                          {abstract.source}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Search results */}
              <div className="sr-results">
                {results.map((r, i) => (
                  <div key={i} className="sr-result" onClick={() => handleResultClick(r.url)}>
                    <div className="sr-result__site">
                      <img src={r.favicon} alt="" width="16" height="16"
                        onError={e => { e.target.style.display = 'none'; }} />
                      <span className="sr-result__display-url">{r.displayUrl}</span>
                    </div>
                    <a
                      className="sr-result__title"
                      href={r.url}
                      onClick={e => { e.preventDefault(); handleResultClick(r.url); }}
                    >
                      {r.title}
                    </a>
                    <p className="sr-result__snippet">{r.snippet}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right panel */}
        <div className="sr-sidebar">
          <div className="sr-sidebar__card">
            <p className="sr-sidebar__title">{query}</p>
            <p className="sr-sidebar__desc">
              Search results powered by DuckDuckGo Instant Answers API.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function generateFallbackResults(query) {
  const encoded = encodeURIComponent(query);
  return [
    {
      title: `${query} - Wikipedia`,
      url: `https://en.wikipedia.org/wiki/${encoded}`,
      snippet: `${query} - Find comprehensive information, history, and references on Wikipedia, the free encyclopedia.`,
      displayUrl: `en.wikipedia.org/wiki/${query.slice(0, 30)}`,
      favicon: 'https://www.google.com/s2/favicons?sz=16&domain=wikipedia.org',
    },
    {
      title: `${query} - Latest News`,
      url: `https://news.google.com/search?q=${encoded}`,
      snippet: `Read the latest news and updates about ${query}. Stay informed with top stories from reliable sources.`,
      displayUrl: `news.google.com/search`,
      favicon: 'https://www.google.com/s2/favicons?sz=16&domain=news.google.com',
    },
    {
      title: `${query} - YouTube`,
      url: `https://www.youtube.com/results?search_query=${encoded}`,
      snippet: `Watch videos about ${query} on YouTube. Tutorials, documentaries, reviews and more.`,
      displayUrl: `youtube.com/results`,
      favicon: 'https://www.google.com/s2/favicons?sz=16&domain=youtube.com',
    },
    {
      title: `${query} - Reddit discussions`,
      url: `https://www.reddit.com/search/?q=${encoded}`,
      snippet: `Community discussions about ${query} on Reddit. See what people are saying, questions and answers.`,
      displayUrl: `reddit.com/search`,
      favicon: 'https://www.google.com/s2/favicons?sz=16&domain=reddit.com',
    },
    {
      title: `${query} - Official site`,
      url: `https://www.google.com/search?q=${encoded}+official+site`,
      snippet: `Find the official website and resources for ${query}. Get accurate, up-to-date information directly from the source.`,
      displayUrl: `google.com/search`,
      favicon: 'https://www.google.com/s2/favicons?sz=16&domain=google.com',
    },
  ];
}
