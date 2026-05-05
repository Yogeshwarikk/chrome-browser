# Chrome Browser - React App

A custom Chrome-style browser built with React. Features tab management, address bar navigation, Google search, back/forward history, and a New Tab page with shortcuts.

---

## Requirements

- Node.js v16 or higher
- npm v8 or higher

---

## Setup and Run

### Step 1 - Install dependencies

```bash
npm install
```

### Step 2 - Start development server

```bash
npm start
```

The app will open automatically at: http://localhost:3000

---

## Build for Production

```bash
npm run build
```

Output will be in the `build/` folder. Serve it with any static file server.

---

## Features

- Multiple tabs with open/close support
- Address bar with URL and search detection
- Back, Forward, Reload navigation
- New Tab page with Google search and site shortcuts
- Favicon loading per tab
- Loading progress bar
- Error page for blocked or unavailable sites

---

## Notes

Many websites block being loaded inside an iframe (X-Frame-Options or CSP headers). This is a browser-level restriction, not a bug in this app. Affected sites will show an error page with a direct link to open them in a new window. Google Search works correctly through iframe embedding.
