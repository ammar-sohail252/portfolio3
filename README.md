# Muhammad Ammar Sohail Portfolio - Assignment 3

A personal portfolio website built with vanilla HTML, CSS, and JavaScript. This Assignment 3 version extends the earlier portfolio with live GitHub API data, more advanced filtering and sorting logic, stronger state management, conditional form validation, and cleanup for better performance.

## Features

- Live GitHub profile and repository data fetched from the GitHub API
- Shared project explorer with search, category filter, source filter, and sorting
- Persistent light/dark mode, visitor name, project explorer preferences, and contact draft
- Contact form with conditional validation rules based on message type
- Responsive layout, keyboard-friendly controls, and reduced-motion support
- Dependency cleanup by removing Font Awesome and moving animation classes back into CSS

## Project Structure

```text
portfolio3/
├── README.md
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── script.js
├── docs/
│   ├── ai-usage-report.md
│   └── technical-documentation.md
└── .gitignore
```

## Run Locally

Because the page fetches live data from the GitHub API, use a local server instead of opening the file directly.

```bash
cd /Users/mar5/vscode/SWE363/portfolio3
python3 -m http.server 8000
```

Then open [http://127.0.0.1:8000/index.html](http://127.0.0.1:8000/index.html) in your browser.

## Assignment 3 Highlights

### API Integration
- Uses the public GitHub API for the `mar5-a` account.
- Displays live profile information and a curated list of recent repositories.
- Handles API failures with a user-friendly fallback message.

### Complex Logic
- Combines search, category filtering, source filtering, and sorting in one explorer pipeline.
- Contact form changes its validation rules based on whether the message is general, project-related, or job-related.

### State Management
- Stores theme, visitor name, explorer preferences, and contact draft in one local storage object.
- Keeps the UI consistent after reloads.

### Performance
- Removed the external Font Awesome stylesheet.
- Reduced Google Fonts weights to only those in use.
- Moved injected animation styles into static CSS.
- Simplified event handling for dynamic project cards.

## AI Usage Summary

AI tools were used to:

- plan the Assignment 3 upgrade
- refactor JavaScript state and UI logic
- review compatibility and performance cleanup
- draft and revise documentation

Detailed documentation is in [docs/ai-usage-report.md](docs/ai-usage-report.md).

## Technical Documentation

Implementation details are documented in [docs/technical-documentation.md](docs/technical-documentation.md).

## Live Deployment

Optional: add a GitHub Pages, Netlify, or Vercel link here before submission.
