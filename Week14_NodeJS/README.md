# Node Workshop — Week 14 Friday

Sudip Sah · Web Programming

A Node.js HTTP lab and four independent exercises, plus a five-student grade calculator. The GitHub Pages interface executes the shared routing contract in your browser and includes recorded results from Node. Browser execution is not a network request. GitHub Pages is static; it does not run a Node.js server. Start the local server for actual requests and live file/module experiments.

## Run the project

Use Node.js 22 or newer.

```sh
npm ci
npm test
npm run record
npm start
```

Open http://localhost:3000/lab/ for the live workshop. The server defaults to localhost; copy .env.example to .env and set PORT if needed. Real .env files and node_modules must stay out of Git.

| Route | HTTP response |
|---|---|
| GET / | 200 Welcome |
| GET /time | 200 current UTC time (JSON) |
| GET /data | 200 file contents (JSON) |
| GET /anything-else | 404 Not Found |

The lab interface has additional read-only diagnostics. Paths exposed to the browser are explicitly allowlisted.

## Separate commands

```sh
node grades.js
node exercises/read-modes.js
node exercises/module-check.js
node exercises/list-files.js
node exercises/list-files.js exercises/modules
```

grades.js reads the five sample students from students.json, calculates their averages and grades using the shared calculator, writes grades.json, and prints a console table. Names/scores are fictional demonstration data. The browser editor uses the same calculation function, and can download its own JSON without changing the repository.

record.js starts a real HTTP server on an available local port, requests lab routes, executes the four practice experiments, and writes the evidence used by the static website. Timing depends on the computer and file cache; async operations need not be faster than sync operations.

The personal portfolio links to a recorded Node-generated runtime summary and this workshop.

## Additional file-statistics CLI practice

```sh
node exercises/optional/words.js README.md
node exercises/optional/lines.js students.json
node exercises/optional/json-stats.js grades.json
```

## Flight deck upgrades

The shared route contract adds GET /health, bounded GET /delay?ms=750, validation (400), not found (404) and method rejection (405). Compare concurrent and sequential requests, run eight route checks, and export JSON reports. The grade exercise supports import, CSV export and a next-grade planner. The directory scanner supports local file selection and report export. Dependency measurement is available through the running Node server or after generating a fresh capture using npm run record. The generated runtime-data.js enables offline HTML access.

## Offline preview

Download offline.html from this folder and open it directly in a desktop browser. It includes styles, scripts, and snapshot data in one file. Browser requests execute the shared route logic locally; run npm start for a real Node HTTP server.
