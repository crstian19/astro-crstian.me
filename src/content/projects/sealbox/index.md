---
title: "sealbox"
summary: "Self-hosted one-time secret sharing with end-to-end encryption: the link opens exactly once, and secret requests use post-quantum hybrid encryption"
date: "Dec 16 2026"
draft: false
featured: 1
tags:
- Go
- SvelteKit
- Encryption
- Valkey
- Helm
- Self-hosted
languages: [Go, TypeScript, Svelte]
repoUrl: https://github.com/crstian19/sealbox
demoUrl: https://sealbox.fyi
icon: 'icon-[ph--lock-key-duotone]'
# Fallback GitHub counts, refreshed from the API at build time and in the browser.
stars: 0
forks: 0
commits: 865
releases: 9
dockerImage: ghcr.io/crstian19/sealbox
pulls: 331
logo: ./logo.webp
---

<p align="center">
  <img src="https://raw.githubusercontent.com/crstian19/sealbox/main/assets/lockup-horizontal-badge.svg" alt="sealbox" width="320">
</p>

Self-hosted, open-source one-time secret sharing. You paste a secret or drop in a few files, sealbox encrypts them in your browser, and the link opens exactly once before the server burns it. A separate "request a secret" flow uses post-quantum hybrid encryption (X-Wing: ML-KEM-768 + X25519).

It is before 1.0: the crypto is built from standard pieces, but the protocol that joins them has not been audited by anyone outside the project yet.

## Key Features

- **End-to-end encrypted**: the key lives in the link's `#fragment` and never reaches the server
- **Branding is in the core**: name, logo, colours and custom CSS, not a paid tier
- **One Go binary** with the web UI baked in. Valkey or Redis for the secrets, S3 or local disk for the files
- **Terminal client**: `sealbox-cli` derives every key on your machine, so it does not have to trust the server's JavaScript
- **Made for AI agents**: every command takes `--json`, and `sealbox-cli mcp` can hand a credential to a tool without the secret entering the model's context
- **Container image and Helm chart** included

## Run it

```bash
docker compose up --build
```

sealbox answers on `http://localhost:8080`. The full documentation is at [docs.sealbox.fyi](https://docs.sealbox.fyi).

## License

AGPL-3.0
