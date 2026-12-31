---
title: "Gluetun Exporter"
summary: "Track VPN outages, IP changes and traffic in Prometheus."
flow: ["Gluetun", "Exporter", "Prometheus", "Grafana"]
date: "Mar 22 2026"
draft: false
featured: 1
tags:
- Go
- Prometheus
- Monitoring
- Docker
- Gluetun
- VPN
- DevOps
languages: [Go]
repoUrl: https://github.com/crstian19/gluetun-exporter
icon: 'icon-[simple-icons--wireguard]'
# Fallback GitHub counts, refreshed from the API at build time and in the browser.
stars: 3
forks: 1
commits: 47
releases: 7
logo: ./logo.webp
# Container image; its total downloads are read from the GHCR package page at build time.
dockerImage: ghcr.io/crstian19/gluetun-exporter
pulls: 14435
---

<!-- Source for bun run logo: <img src="https://raw.githubusercontent.com/crstian19/gluetun-exporter/main/gluetun-exporter-logo.png"> -->

## Where the numbers come from

Gluetun's control API reports whether the VPN is connected and which public IP it uses. To see how much traffic passes through the tunnel, the exporter also reads `/proc/net/dev`.

That choice affects deployment. The exporter needs to share Gluetun's network namespace to see the VPN interface. Prometheus collects both sets of metrics and the included Grafana dashboard displays them.

## What it exposes

- **VPN status**: connected/disconnected gauge
- **Public IP info**: current IP, country, city, and organization as labels
- **Port forwarding**: forwarded port status for OpenVPN providers
- **Network traffic**: RX/TX bytes, packets, errors, and drops from the VPN interface

## Technology Stack

- **Go** - Performance and efficiency
- **Prometheus** - Metrics exposition
- **Docker** - Multi-arch images (`amd64` / `arm64`)
- **Grafana** - Pre-built dashboard

## License

MIT License - Open Source
