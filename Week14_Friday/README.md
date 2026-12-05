# Fetch Studio · Week 14

A React workspace for practicing API requests and reading responses.

## Features
- Request race: simulate two requests and observe effect cleanup.
- Post reader: load JSONPlaceholder post #1 and handle loading and errors.
- JSON workbench: compare the two JSON-decoding methods.
- Response inspector: check status, content type and response bodies.
- Repository explorer: search public GitHub users, filter languages, open repositories.
- Live projects and About page: GitHub repositories, details, commits, and profile data.
- Personal lab notes and review progress, stored locally in the browser.

## Run locally

```sh
cd source
npm ci
npm test
npm run build
```

Serve the generated `source/dist` folder using a static web server.
The public page is served from the entry HTML and bundled assets. All data comes from public API endpoints; no private credentials are stored or included in the browser.
