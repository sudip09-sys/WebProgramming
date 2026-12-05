# Fetch Studio · Week 14

A React workspace for practicing API requests and reading responses.

## Features
- Request race: animated progress lanes, measured timing and cleanup of the older simulated request.
- Post reader: live post ID input, three-state indicators, reader/raw JSON modes and response metrics.
- JSON workbench: two parallel decoding lanes with editable samples, timing and output comparison.
- Response inspector: five scenarios with step-by-step status, MIME and JSON validation gates.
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
