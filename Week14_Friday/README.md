# Week 14 — API Integration with React

This is the Week 14 **Monday API Integration** assignment, organised under the requested `Week14_Friday` folder. Friday's actual Node.js lecture is not part of the attached PDF.

## Required work
- 30%: four independent experiments under Exercises (effect cleanup, post #1, JSON parsing, response inspection).
- 30%: Repository Explorer, username input, ten recent repositories, loading/error states, language drop-down and direct GitHub links.
- 40%: Projects and About, real public GitHub REST data, language filters, dynamic `/projects/:name` detail route, five recent commits, profile and follower stats.
- Extra: live mock CRUD, rate-limit/auth/CORS simulations, cache, pagination, retries and duplicate-ID prevention.
- The official Sprint and weekly quizzes are linked; no quiz results are submitted by this app.

## Run
Serve this folder using any static HTTP server (e.g. `python -m http.server 8080`), then open `index.html`. GitHub Pages serves the same files. The pinned React 18.3.1 and React Router 6.30.1 UMD libraries are loaded via CDN, so no build is required. Hash routing supports direct refresh on static hosting.

## Source
- `src/hooks/useFetch.js` — shared hook, request validation, 204 handling, cache and AbortController cleanup
- `src/app.js` — React components and routes
- `style.css` — responsive interface
- `index.html` — entry point
Public requests only: no API key, bearer secret or private credential. JSONPlaceholder writes are mock operations. The local rate-limit/auth/CORS examples are labelled simulations.

Course sources: Week14_Mon_APIIntegration_v2.pdf, the instructor's Study Guide and Video Lecture slide 13.
