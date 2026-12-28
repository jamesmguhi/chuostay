# ASSIGNMENT GUARDRAILS — DO NOT VIOLATE

Project: ChuoStay (Web Technologies Individual Semester Project)
Deadline: 25 January 2027
Scope: Static frontend website inside `site/` only.

## 1. Tech Stack Lock (Hard Limit)
- USE ONLY vanilla HTML5, CSS3, and JavaScript (ES6+).
- DO NOT install or introduce React, Vue, Next.js, Tailwind, Bootstrap, jQuery, npm packages, bundlers (Vite/Webpack), or any build step.
- DO NOT add a backend server (Node/Express/PHP/Python), database connection, or required `.env` file.
- DO NOT use external CDN icon/UI frameworks that break when offline or blocked; use clean CSS or inline SVGs.

## 2. Live Public URL & Static Hosting Guarantee
- The site MUST run directly from static hosting (GitHub Pages or Netlify) with zero local execution or source-code downloads.
- NEVER hardcode `localhost`, `127.0.0.1`, local file paths (`/home/...`, `C:\...`), or absolute root URLs (`/listings.html`) that break on GitHub Pages subpaths.
- Use relative links only (`listings.html`, `css/style.css`, `js/app.js`).
- DO NOT lock the main content behind a mandatory login wall; the grader must be able to open and test every page immediately from the public URL.

## 3. Mandatory HTML Elements (Never Remove)
Across the site, always maintain valid, semantic use of:
- Content sections (`header`, `nav`, `main`, `section`, `article`, `footer`)
- Navigation bar (working links across all pages + mobile menu)
- Images with descriptive `alt` text (must load reliably with no broken links)
- Data table (`table`, `thead`, `tbody`, `th`, `tr`, `td`) — e.g., side-by-side room comparison
- Ordered and unordered lists (`ol`, `ul`, `li`) — e.g., "How It Works" and amenities
- Forms with properly associated `<label>` elements (`input`, `select`, `textarea`, `button`)

## 4. Mandatory CSS, Responsiveness & Accessibility
- Maintain intentional colours, typography, spacing, and consistent layouts across all pages.
- MUST stay responsive with zero horizontal scrolling on:
  - Desktop (`>= 1200px`)
  - Tablet (`768px – 1024px`)
  - Mobile (`<= 480px`)
- Maintain readable text contrast, visible keyboard focus states, and accessible tap targets.

## 5. Mandatory JavaScript Interactivity (Never Strip)
Always keep working, error-free JavaScript (zero console errors) covering:
- Client-side form validation with clear inline error messages
- Event handling (filters, buttons, navigation toggle, form submit)
- Dynamic content & DOM manipulation (rendering listings, comparison table updates, live confirmation cards)
- Real calculations (semester total cost: rent × months + deposit + utilities)
- Persistence via `localStorage` for user-submitted sample listings only

## 6. Minimum Scope & Sync Protection
- Minimum 4 distinct webpages (keep all 5: `index.html`, `listings.html`, `details.html`, `list-property.html`, `about.html`).
- DO NOT add, rename, merge, or delete any page, core feature, form field, or data entity without explicitly asking first and flagging that `STATUS.md`, `GEMINI.md`, the sitemap, wireframes, Use Case Diagram, Context DFD, and ERD will need to be updated to match the code.

## 7. Data Honesty & Repo Boundaries
- Keep all hostel listings as clearly labeled representative sample/demonstration data; never claim listings are live-verified real businesses.
- Keep all website code strictly inside `site/`. DO NOT edit, move, or delete files inside `brief/`, `docs/`, `design/`, `evidence/`, or `report/`.
- Before finishing any task, verify: all nav links resolve, images render, forms validate, calculations are accurate, and the console has zero errors.
