---
title: "Aceplay"
summary: "Modern Go reimplementation of acestream-launcher: play Ace Stream links directly from your browser or terminal with an elegant TUI"
short: "Go reimplementation of acestream-launcher"
date: "Feb 18 2026"
draft: false
tags:
- Go
- CLI
- Linux
- Streaming
- AUR
languages: [Go]
repoUrl: https://github.com/crstian19/aceplay
icon: 'icon-[ph--play-circle-duotone]'
# Fallback GitHub counts, refreshed from the API at build time and in the browser.
stars: 7
forks: 0
commits: 132
releases: 30
logo: ./logo.webp
---

<!-- Source for bun run logo: <img src="https://raw.githubusercontent.com/crstian19/aceplay/main/logo.png"> -->

On Linux, Aceplay starts `acestream-engine` if needed, connects to the stream and opens your player. The terminal shows progress at each step. The package is available in the Arch User Repository.

## Features

- **Auto engine management**: starts `acestream-engine` if not running, no manual daemon handling
- **Multiple players**: mpv, vlc, ffplay, and more; configurable via CLI flags or config file
- **HLS mode**: alternative streaming mode for compatible sources
- **Desktop notifications**: integration with libnotify
- **Single compiled binary**: no runtime dependencies

## Technology Stack

- **Go** - Performance and single binary distribution
- **Charm / Lipgloss** - Elegant terminal UI

## License

MIT License - Open Source
