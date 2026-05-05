import React, { useState, useRef, useEffect } from 'react';
import './Toolbar.css';

export default function Toolbar({
  address, onAddressChange, onNavigate,
  onBack, onForward, onReload,
  canBack, canForward, loading,
}) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      onNavigate(address);
      inputRef.current?.blur();
    }
    if (e.key === 'Escape') {
      inputRef.current?.blur();
    }
  };

  const handleFocus = () => {
    setFocused(true);
    setTimeout(() => inputRef.current?.select(), 0);
  };

  const getDisplayValue = () => {
    if (focused || !address) return address;
    try {
      const u = new URL(address);
      const path = u.pathname !== '/' ? u.pathname : '';
      const query = u.search.length > 40 ? u.search.slice(0, 40) + '...' : u.search;
      return u.hostname + path + query;
    } catch {
      return address;
    }
  };

  const isSecure = address.startsWith('https://');
  const isSearch = address.includes('google.com/search?');

  return (
    <div className="toolbar">
      {/* Navigation controls */}
      <div className="toolbar__nav">
        <NavButton
          onClick={onBack}
          disabled={!canBack}
          title="Go back"
          icon={<BackIcon />}
        />
        <NavButton
          onClick={onForward}
          disabled={!canForward}
          title="Go forward"
          icon={<ForwardIcon />}
        />
        <NavButton
          onClick={onReload}
          title={loading ? 'Stop loading' : 'Reload page'}
          icon={loading ? <StopIcon /> : <ReloadIcon />}
        />
      </div>

      {/* Address bar */}
      <div className={`toolbar__address ${focused ? 'toolbar__address--focused' : ''}`}>
        <span className="toolbar__address-icon">
          {isSearch ? <SearchIcon /> : isSecure ? <LockIcon /> : <GlobeIcon />}
        </span>
        <input
          ref={inputRef}
          className="toolbar__input"
          value={focused ? address : getDisplayValue()}
          onChange={e => onAddressChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={() => setFocused(false)}
          placeholder="Search Google or enter URL"
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
        />
        {focused && address && (
          <button
            className="toolbar__clear"
            onMouseDown={e => { e.preventDefault(); onAddressChange(''); inputRef.current?.focus(); }}
          >
            <ClearIcon />
          </button>
        )}
        {!focused && address && (
          <button className="toolbar__bookmark" title="Bookmark this tab">
            <StarIcon />
          </button>
        )}
      </div>

      {/* Right-side actions */}
      <div className="toolbar__actions">
        <ToolbarButton title="Extensions">
          <ExtensionsIcon />
        </ToolbarButton>
        <ToolbarButton title="Google account">
          <ProfileIcon />
        </ToolbarButton>
        <ToolbarButton title="Chrome menu">
          <MenuDotsIcon />
        </ToolbarButton>
      </div>
    </div>
  );
}

function NavButton({ onClick, disabled, title, icon }) {
  return (
    <button
      className={`nav-btn ${disabled ? 'nav-btn--disabled' : ''}`}
      onClick={!disabled ? onClick : undefined}
      title={title}
    >
      {icon}
    </button>
  );
}

function ToolbarButton({ onClick, title, children }) {
  return (
    <button className="toolbar-btn" onClick={onClick} title={title}>
      {children}
    </button>
  );
}

/* SVG Icons */
function BackIcon() {
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M11.5 4L6.5 9l5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function ForwardIcon() {
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M6.5 4l5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function ReloadIcon() {
  return <svg width="17" height="17" viewBox="0 0 17 17" fill="none"><path d="M2 8.5A6.5 6.5 0 018.5 2a6.5 6.5 0 016.5 6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><path d="M11.5 2.5L15 2l-.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function StopIcon() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1.5 1.5l11 11M12.5 1.5l-11 11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>;
}
function SearchIcon() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="6" cy="6" r="4.3" stroke="#5f6368" strokeWidth="1.5"/><path d="M10 10l2.5 2.5" stroke="#5f6368" strokeWidth="1.5" strokeLinecap="round"/></svg>;
}
function LockIcon() {
  return <svg width="12" height="14" viewBox="0 0 12 14" fill="none"><rect x="1" y="6" width="10" height="7.5" rx="1.5" stroke="#137333" strokeWidth="1.4"/><path d="M3 6V4a3 3 0 016 0v2" stroke="#137333" strokeWidth="1.4" strokeLinecap="round"/></svg>;
}
function GlobeIcon() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5.5" stroke="#9aa0a6" strokeWidth="1.3"/><ellipse cx="7" cy="7" rx="2.2" ry="5.5" stroke="#9aa0a6" strokeWidth="1.3"/><line x1="1.5" y1="7" x2="12.5" y2="7" stroke="#9aa0a6" strokeWidth="1.3"/></svg>;
}
function ClearIcon() {
  return <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="#5f6368" strokeWidth="1.5" strokeLinecap="round"/></svg>;
}
function StarIcon() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1.5l1.6 3.3 3.6.5-2.6 2.5.6 3.5L7 9.7l-3.2 1.6.6-3.5L1.8 5.3l3.6-.5L7 1.5z" stroke="#9aa0a6" strokeWidth="1.3" strokeLinejoin="round"/></svg>;
}
function ExtensionsIcon() {
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="2" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="10" y="2" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="2" y="10" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="10" y="10" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/></svg>;
}
function ProfileIcon() {
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="6.5" r="2.8" stroke="currentColor" strokeWidth="1.5"/><path d="M3 15c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
}
function MenuDotsIcon() {
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><circle cx="9" cy="4" r="1.3"/><circle cx="9" cy="9" r="1.3"/><circle cx="9" cy="14" r="1.3"/></svg>;
}
