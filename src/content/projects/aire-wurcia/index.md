---
title: "aire.wurcia"
summary: "How clean the air in Murcia really is: days above the WHO guideline, the rules the city and the region have missed, and a guided way to file a complaint"
short: "How clean the air in Murcia really is"
date: "Dec 29 2026"
draft: false
tags:
- Astro
- TypeScript
- Three.js
- Open Data
- Air Quality
languages: [TypeScript, Astro]
repoUrl: https://github.com/crstian19/aire-wurcia
demoUrl: https://aire.wurcia.com
icon: 'icon-[ph--wind-duotone]'
# Fallback GitHub counts, refreshed from the API at build time and in the browser.
stars: 0
forks: 1
commits: 26
releases: 0
logo: ./logo.webp
---

![Home page: 117 days of unhealthy air in 2026, one dot per day](https://raw.githubusercontent.com/crstian19/aire-wurcia/main/.github/home.webp)

A website about the air people breathe in Murcia, Spain. It counts the days above the WHO guideline, lists the rules the city and the region have missed, and helps residents file a formal complaint.

In 2025 the San Basilio station measured more than 15 µg/m³ of fine particles (PM2.5), the WHO daily guideline, on 137 of 363 days. The WHO accepts 3 or 4 days a year.

The site is in Spanish, at [aire.wurcia.com](https://aire.wurcia.com).

## Features

- **One dot per day**: every day of the year against the WHO guideline, back to 2025
- **Rules and deadlines**: the air quality plans and legal limits, and which of them the city and the region have missed
- **File a complaint**: ready-made letters and the steps to file them. The form runs in the browser and sends or stores nothing
- **3D lungs**: an illustration that gathers dust in proportion to what was measured, and steps down on slow devices
- **Updated every day** by a GitHub Actions workflow, with checks that refuse incomplete data

## Where the data comes from

- **European Environment Agency**: hourly station data, verified and provisional
- **Region of Murcia monitoring network**: fills the days the EEA lacks
- **Copernicus CAMS, through Open-Meteo**: modelled Saharan dust

A day needs at least 18 valid hours to count, and days without them show as "no data" rather than clean. The method is explained on the site at `/metodo/`.

## License

MIT for the code. The lungs model is derived from BodyParts3D (CC BY 4.0).
