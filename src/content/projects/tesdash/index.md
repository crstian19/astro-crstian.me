---
title: "Tesdash"
summary: "Self-hosted static dashboard for Tesla's in-car browser: launch streaming, music, sports and more in fullscreen with a single tap"
short: "Static dashboard for Tesla's in-car browser"
date: "Mar 12 2026"
draft: false
tags:
- Astro
- Svelte
- TypeScript
- Tesla
- Self-hosted
- Docker
- Tailwind
- Dashboard
languages: [Astro, TypeScript]
repoUrl: https://github.com/crstian19/tesdash
icon: 'icon-[simple-icons--tesla]'
demoUrl: https://tesda.sh
# Fallback GitHub counts, refreshed from the API at build time and in the browser.
stars: 6
forks: 5
commits: 134
releases: 8
logo: ./logo.webp
# Container image; its total downloads are read from the GHCR package page at build time.
dockerImage: ghcr.io/crstian19/tesdash
pulls: 1027
---

<!-- Source for bun run logo: <img src="https://raw.githubusercontent.com/crstian19/tesdash/main/public/logos/tesdash-black.webp"> -->

Tesla's browser needs a YouTube redirect to open apps in fullscreen. The dashboard uses that behavior for each shortcut.

All configuration lives in a single YAML file, so no code changes are needed to add or reorganize apps.

## Features

- **Fullscreen launcher**: every app opens fullscreen via the Tesla YouTube redirect
- **Per-app accent color**: extracted automatically from each app's logo
- **Spotlight effect**: radial gradient follows cursor/finger across each card
- **Category drag & drop**: reorder categories with persistent order via localStorage
- **Add custom apps** at runtime without touching the config
- **Language & Region support**: 13 interface languages, country filter to hide unavailable apps
- **EV charging calculator**: charge time, cost and energy for all Tesla models
- **Live clock** and **PWA ready**: installable to home screen
- **Zero JS for static content**: Svelte islands only where needed

## Technology Stack

- **Astro 6** - Static site generation
- **Svelte 5** - Interactive islands (clock, URL launcher)
- **Tailwind CSS 4 + DaisyUI 5** - Styling
- **Bun** - Runtime and package manager
- **Docker + nginx** - Self-hosting

## License

MIT License - Open Source
