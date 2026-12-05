# Week 14 — API Integration with React

This is the Week 14 **Monday API Integration** assignment, organised under the requested `Week14_Friday` folder. Friday's actual Node.js lecture is not part of the attached PDF.

## Required work
- 30%: four independent experiments under Exercises (effect cleanup, post #1, JSON parsing, response inspection).
- 30%: Repository Explorer, username input, ten recent repositories, loading/error states, language drop-down and direct GitHub links.
- 40%: Projects and About, real public GitHub REST data, language filters, dynamic `/projects/:name` detail route, five recent commits, profile and follower stats.
- Extra: live mock CRUD, rate-limit/auth/CORS simulations, cache, pagination, retries and duplicate-ID prevention.
- The official Sprint and weekly quizzes are linked; no quiz results are submitted by this app.

## Run
The published entry and `assets/` contain the bundled React production build. To develop or rebuild, run:

```sh
cd source
npm ci
npm test
npm run build
```

Use the generated `source/dist` directory on a static server. Hash routing supports refreshing detail pages on GitHub Pages. The original CDN entry scripts in the root `src/` and `style.css` are retained only for cached copies of the first deployment.

## Source
- `source/src/hooks/useFetch.js` — shared hook, request validation, 204 handling, cache and AbortController cleanup
- `source/src/main.jsx`, `source/src/pages/` — React components and routes
- `source/src/style.css` — responsive interface
- `index.html` — published entry point
Public requests only: no API key, bearer secret or private credential. JSONPlaceholder writes are mock operations. The local rate-limit/auth/CORS examples are labelled simulations.

Course sources: Week14_Mon_APIIntegration_v2.pdf, the instructor's Study Guide and Video Lecture slide 13.
