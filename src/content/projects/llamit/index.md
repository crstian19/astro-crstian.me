---
title: "Llamit"
summary: "AI-powered VS Code extension for generating semantic commit messages using local Ollama LLM"
short: "AI-powered VS Code extension for generating commit messages"
date: "Feb 07 2026"
draft: false
tags:
- TypeScript
- Go
- VS Code
- AI
- Ollama
- Git
- DevOps
languages: [TypeScript, Go]
repoUrl: https://github.com/crstian19/llamit
icon: 'icon-[simple-icons--ollama]'
demoUrl: https://llamit.crstian.me
# Fallback GitHub counts, refreshed from the API at build time and in the browser.
stars: 13
forks: 0
commits: 125
releases: 19
logo: ./logo.webp
# VS Code extension; its downloads (Open VSX + VS Code Marketplace) are read at build time.
vscodeExtension: Crstian.llamit
downloads: 16627
---

<!-- Source for bun run logo: <img src="https://cdn.crstian.me/llamit.jpg"> -->

## How it works

The VS Code extension sends the staged Git diff to a Go command line tool. That tool calls Ollama on your machine and retries failed requests. You review the suggested message in the source control panel.

The code stays on your computer. You need a running local model to generate messages. The extension supports Windows, macOS and Linux.

## License

MIT License - Open Source
