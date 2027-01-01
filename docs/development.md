# Development guide

## Set up

You need [Node.js 24](https://nodejs.org/) or later.

```sh
npm ci
cp .env.example .env
npm run dev
curl http://localhost:3000/greetings/Ada
```

## Checks

| Command | What it does |
| --- | --- |
| `npm run check` | Everything CI runs |
| `npm run format` | Format and apply the safe fixes of Biome |
| `npm test` | Tests only |
| `docker build -t my-project .` | Container image |

Before opening a pull request, run them all:

```sh
npm run check
```

## Configuration

The service reads environment variables.

| Variable | Default | Meaning |
| --- | --- | --- |
| `HOST` | `127.0.0.1`, or `0.0.0.0` in the container | Address to listen on |
| `PORT` | `3000` | Port to listen on |
| `LOG_LEVEL` | `info` | Level of the JSON logs |
| `CORS_ORIGINS` | none | Origins that browsers may call from, separated by commas |
| `RATE_LIMIT_MAX` | `100` | Requests per client in each window |
| `RATE_LIMIT_WINDOW_MS` | `60000` | Size of the window |

## Layout

| Path | What it is |
| --- | --- |
| `src/server.ts` | Opens the port and handles the shutdown |
| `src/app.ts` | Plugins and routes, without opening a port |
| `src/env.ts` | Environment variables and their limits |
| `src/routes/` | One file per resource |

## Releases

Maintainers do not edit versions by hand. After each merge, [Release Please](https://github.com/googleapis/release-please) updates a release pull request with the next version and the [changelog](../CHANGELOG.md), from the titles of the merged pull requests. Merging that pull request creates the tag and the GitHub release.

GitHub does not start CI by itself on a pull request opened by a workflow. When the release pull request asks for it, review the changes and choose **Approve workflows to run**.

The release builds the container image for x86-64 and Arm64 and pushes it to the GitHub Container Registry of the repository. It needs no configuration.
