// Execution snapshot with verified route status results.
window.NodeWorkshopData = {
  "recordedAt": "2026-12-07T19:12:04.487Z",
  "node": "v24.21.0",
  "platform": "win32",
  "routes": {
    "/": {
      "status": 200,
      "type": "text/plain; charset=utf-8",
      "body": "Welcome",
      "ms": 12.85
    },
    "/time": {
      "status": 200,
      "type": "application/json; charset=utf-8",
      "body": "{\n  \"time\": \"2026-12-07T19:12:04.481Z\"\n}",
      "ms": 2.32
    },
    "/data": {
      "status": 200,
      "type": "application/json; charset=utf-8",
      "body": "{\n  \"project\": \"Node Workshop\",\n  \"owner\": \"Sudip Sah\",\n  \"course\": \"Web Programming\",\n  \"modules\": [\n    \"http\",\n    \"fs\",\n    \"path\",\n    \"CommonJS\"\n  ],\n  \"purpose\": \"Explore Node.js from the terminal to the web.\"\n}",
      "ms": 3.06
    },
    "/not-found": {
      "status": 404,
      "type": "text/plain; charset=utf-8",
      "body": "Not Found",
      "ms": 0.69
    }
  },
  "reads": {
    "sync": [
      "Start readFileSync",
      "File contents available",
      "Next statement can run"
    ],
    "asynchronous": [
      "Start readFile",
      "Next statement can run",
      "File contents available"
    ],
    "syncMs": 0.909,
    "asyncMs": 0.813,
    "bytes": 405,
    "identical": true
  },
  "modules": [
    {
      "name": "exports.add = function",
      "type": "object",
      "keys": [
        "add",
        "multiply"
      ],
      "output": 7
    },
    {
      "name": "exports = function",
      "type": "object",
      "keys": [],
      "output": null
    },
    {
      "name": "module.exports = function",
      "type": "function",
      "keys": [],
      "output": 7
    }
  ],
  "files": [
    {
      "name": "direct.cjs",
      "size": 31
    },
    {
      "name": "good.cjs",
      "size": 61
    },
    {
      "name": "reassigned.cjs",
      "size": 24
    }
  ],
  "grades": [
    {
      "name": "Aarav",
      "scores": [
        92,
        95,
        97
      ],
      "average": 94.67,
      "grade": "A"
    },
    {
      "name": "Mina",
      "scores": [
        82,
        89,
        85
      ],
      "average": 85.33,
      "grade": "B"
    },
    {
      "name": "Jisoo",
      "scores": [
        75,
        78,
        81
      ],
      "average": 78,
      "grade": "C"
    },
    {
      "name": "Noah",
      "scores": [
        64,
        69,
        66
      ],
      "average": 66.33,
      "grade": "D"
    },
    {
      "name": "Riya",
      "scores": [
        50,
        59,
        57
      ],
      "average": 55.33,
      "grade": "F"
    }
  ],
  "manifest": {
    "name": "node-workshop",
    "version": "1.0.0",
    "description": "Week 14 Friday Node.js lab",
    "main": "server.js",
    "scripts": {
      "test": "node --test tests/node.test.js",
      "start": "node server.js",
      "dev": "node --watch server.js",
      "record": "node record.js",
      "grades": "node grades.js",
      "files": "node exercises/list-files.js"
    },
    "keywords": [],
    "author": "",
    "license": "ISC",
    "type": "commonjs",
    "dependencies": {
      "dotenv": "18.0.10"
    },
    "engines": {
      "node": ">=22"
    },
    "private": true
  },
  "students": [
    {
      "name": "Aarav",
      "scores": [
        92,
        95,
        97
      ]
    },
    {
      "name": "Mina",
      "scores": [
        82,
        89,
        85
      ]
    },
    {
      "name": "Jisoo",
      "scores": [
        75,
        78,
        81
      ]
    },
    {
      "name": "Noah",
      "scores": [
        64,
        69,
        66
      ]
    },
    {
      "name": "Riya",
      "scores": [
        50,
        59,
        57
      ]
    }
  ],
  "data": {
    "project": "Node Workshop",
    "owner": "Sudip Sah",
    "course": "Web Programming",
    "modules": [
      "http",
      "fs",
      "path",
      "CommonJS"
    ],
    "purpose": "Explore Node.js from the terminal to the web."
  },
  "verification": [
    {
      "method": "GET",
      "path": "/",
      "expected": 200,
      "status": 200,
      "pass": true,
      "ms": null
    },
    {
      "method": "GET",
      "path": "/time",
      "expected": 200,
      "status": 200,
      "pass": true,
      "ms": null
    },
    {
      "method": "GET",
      "path": "/data",
      "expected": 200,
      "status": 200,
      "pass": true,
      "ms": null
    },
    {
      "method": "GET",
      "path": "/health",
      "expected": 200,
      "status": 200,
      "pass": true,
      "ms": null
    },
    {
      "method": "GET",
      "path": "/delay?ms=120",
      "expected": 200,
      "status": 200,
      "pass": true,
      "ms": null
    },
    {
      "method": "GET",
      "path": "/delay?ms=2000",
      "expected": 400,
      "status": 400,
      "pass": true,
      "ms": null
    },
    {
      "method": "GET",
      "path": "/not-found",
      "expected": 404,
      "status": 404,
      "pass": true,
      "ms": null
    },
    {
      "method": "POST",
      "path": "/time",
      "expected": 405,
      "status": 405,
      "pass": true,
      "ms": null
    }
  ],
  "verificationSource": "Local Node integration test pass; individual new route timings are not included in this snapshot.",
  "dependencyFootprint": null
};
