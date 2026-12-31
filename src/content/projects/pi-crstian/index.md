---
title: "pi-crstian"
summary: "Extensions for the pi coding agent: model discovery for OpenAI-compatible providers, model roles, git guards, background jobs, a time and cost budget and model fallback"
date: "Dec 18 2026"
draft: false
tags:
- TypeScript
- Bun
- pi
- Coding Agents
- LLM
languages: [TypeScript]
repoUrl: https://github.com/crstian19/pi-crstian
icon: 'icon-[ph--terminal-window-duotone]'
# Fallback GitHub counts, refreshed from the API at build time and in the browser.
stars: 2
forks: 0
commits: 16
releases: 3
logo: ./logo.webp
---

<p align="center">
  <img src="https://raw.githubusercontent.com/crstian19/pi-crstian/main/assets/logo-light.svg" alt="pi-crstian" width="420">
</p>

Extensions for [pi](https://pi.dev), the coding agent: model discovery for OpenAI-compatible providers, model roles, git guards, background jobs, a time and cost budget, a todo list, model fallback, web search and schema-checked output. Many of them are ports of [oh-my-pi](https://github.com/can1357/oh-my-pi) features.

## Extensions

- **providers**: registers OpenAI-compatible providers and reads their models from `GET /models`, cached so pi starts without waiting for the network
- **roles**: `/models` assigns a model and a thinking level to each role (default, quick work, hard problems, planning, vision, commits, sub-agents) and `/switch` changes it for the session
- **guards**: blocks pushes to `main`, `--no-verify`, AI credits in commits and PRs, and removed `.gitignore` lines; force-pushes and branch deletions ask first
- **jobs**: a command ending in `&` runs in the background and the agent gets the result as a message instead of polling
- **timebox**: a time and cost budget that nudges the agent at 50% and 80%, then stops it
- **fallback**: switches to another model when one hits its rate limit
- **web**: `web_search` and `web_fetch` tools
- **output-schema**: JSON output checked against a schema, for scripts
- **todo** and **mission**: a task list, and the goal and progress of the session for a side panel

## Install

```bash
pi install git:github.com/crstian19/pi-crstian
```

Configuration lives in `~/.config/pi-crstian/`, and every file is optional.

## License

MIT - Open Source
