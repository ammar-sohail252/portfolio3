# Technical Documentation

## Architecture

The project keeps a simple separation of concerns:

- `index.html` defines the semantic structure and UI controls
- `css/styles.css` contains the design system, layout, motion, and responsive rules
- `js/script.js` manages state, DOM rendering, API integration, and validation logic

The page is still a single-file static site, but the JavaScript is now organized around a small application state object instead of unrelated local variables.

## State Management

All persistent UI state is stored under one local storage key: `portfolioAppState`.

Stored values:

- `theme`
- `explorer.search`
- `explorer.category`
- `explorer.source`
- `explorer.sort`
- `contactDraft.name`
- `contactDraft.email`
- `contactDraft.reason`
- `contactDraft.context`
- `contactDraft.message`

This makes reload behavior predictable and avoids scattering separate storage keys across features.

## GitHub API Integration

The live section fetches public data from:

- `https://api.github.com/users/mar5-a`
- `https://api.github.com/users/mar5-a/repos?per_page=12&sort=updated`

Implementation details:

- archived repositories are excluded
- forked repositories are excluded
- repositories are first sorted by recent activity
- repositories with both a description and a language are preferred for display
- the final list is limited to 4 repositories

The response is normalized into the same object shape used by local portfolio projects so the same card renderer can handle both sources.

To reduce repeated requests, GitHub data is cached in `sessionStorage` for 15 minutes.

If the API request fails or the rate limit is reached:

- the GitHub section shows a friendly status message
- the rest of the portfolio continues working
- the project explorer still works with local portfolio items

## Project Explorer Logic

The project explorer now works on a combined dataset:

- hardcoded portfolio projects
- normalized GitHub repositories

Each item includes:

- `id`
- `title`
- `role`
- `desc`
- `tags`
- `categories`
- `visual`
- `source`
- `date`
- `url`

Explorer flow:

1. Combine local projects with fetched GitHub projects.
2. Filter by category.
3. Filter by source.
4. Apply text search against title, role, description, and tags.
5. Sort by newest or alphabetically.
6. Render cards and update the visible item count.

This demonstrates multi-step conditional logic instead of one independent filter at a time.

## Contact Form Validation

The form now includes a `reason` selector with three modes:

- `General`
- `Project Inquiry`
- `Job Opportunity`

Validation rules:

- name must be at least 2 characters
- email must match a standard email pattern
- general messages require at least 10 characters
- project inquiries require a project/company field and at least 20 characters
- job opportunities require a company field and at least 10 characters

The helper text and required fields update dynamically when the user changes the message type.

## Performance and Cleanup

Assignment 3 includes several lightweight performance improvements:

- removed the Font Awesome CDN dependency
- reduced Google Fonts weights to a smaller set
- moved the `.visible` animation class out of JavaScript and into CSS
- reused delegated tilt listeners instead of attaching repeated listeners after every render
- skipped cursor and motion-heavy effects when reduced motion or coarse pointers are detected

## Accessibility Notes

- semantic sections and headings are preserved
- all interactive controls remain keyboard reachable
- `aria-live` is used for dynamic status areas
- `role="alert"` is used for field error messages
- reduced-motion preferences are respected

## Verification Notes

Verified during implementation:

- JavaScript syntax check with `node --check js/script.js`
- manual code review for state persistence paths and conditional form rules

Not fully verified in this environment:

- browser rendering through an automated local browser session was unavailable because the Playwright browser runtime was not installed
- cross-browser visual testing should still be done locally before submission
