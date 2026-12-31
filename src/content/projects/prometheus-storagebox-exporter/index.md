---
title: "Prometheus Storage Box Exporter"
summary: "Prometheus exporter for Hetzner Storage Box with comprehensive storage, access, and snapshot metrics"
short: "Prometheus exporter for Hetzner Storage Box"
date: "Dec 07 2025"
draft: false
tags:
- Go
- Prometheus
- Monitoring
- Docker
- Kubernetes
- Hetzner
- DevOps
languages: [Go]
repoUrl: https://github.com/crstian19/prometheus-storagebox-exporter
icon: 'icon-[simple-icons--prometheus]'
# Fallback GitHub counts, refreshed from the API at build time and in the browser.
stars: 53
forks: 2
commits: 191
releases: 22
logo: ./logo.webp
# Container image; its total downloads are read from the GHCR package page at build time.
dockerImage: ghcr.io/crstian19/prometheus-storagebox-exporter
pulls: 27512
---

<!-- Source for bun run logo: <img src="https://cdn.crstian.me/storage-box-exporter-logo.png"> -->

Snapshots and files share a storage quota. The exporter reports their usage separately so you can see which is filling the box. You can cache readings to limit requests, at the cost of showing older values until the cache expires.

## Features

### Comprehensive Metrics
- **15+ metrics** covering disk quota, usage (data vs snapshots), access configuration (SSH, Samba, WebDAV, ZFS), snapshot plans, and delete protection
- Real-time monitoring of Storage Box status
- Detailed usage and capacity metrics

### Multi-Platform Architecture
- **Docker images** optimized for multiple architectures (amd64, arm64)
- Automatic platform detection
- Lightweight image (less than 50MB memory usage)

### Kubernetes Integration
- Pre-configured manifests ready for production
- Integrated health checks
- Configuration via ConfigMaps and Secrets

### Grafana Visualization
- **Pre-built dashboard** with 21 panels
- Complete visualization of Storage Box status
- Trend metrics and alerts

### Production-Ready Features
- Bearer token authentication
- Optional caching with TTL and size limits
- Structured logging
- Comprehensive error handling
- Health checks for orchestrators

## Endpoints

- **Metrics**: `http://localhost:9509/metrics`
- **Health Check**: `http://localhost:9509/health`

## Technology Stack

- **Go** - Performance and efficiency
- **Prometheus** - Metrics system
- **Docker** - Containerization
- **Grafana** - Data visualization
- **Kubernetes** - Orchestration

## License

MIT License - Open Source
