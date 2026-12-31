---
title: "Living Cards"
summary: "Animated Home Assistant dashboard cards that show what your home is doing: the drum fills while the washer runs and the blind on screen follows the real one"
short: "Animated Home Assistant dashboard cards"
date: "Dec 28 2026"
draft: false
tags:
- Home Assistant
- JavaScript
- Lovelace
- Dashboard
- Smart Home
languages: [JavaScript]
repoUrl: https://github.com/crstian19/ha-living-cards
icon: 'icon-[simple-icons--homeassistant]'
# Fallback GitHub counts, refreshed from the API at build time and in the browser.
stars: 0
forks: 0
commits: 15
releases: 2
---

![Washing machine, light panels and air fryer cards, animated](https://raw.githubusercontent.com/crstian19/ha-living-cards/main/assets/animation.webp)

Home Assistant dashboard cards that show what your home is doing. The drum fills with water while the washer runs, the blind on screen follows the real one, and the desk goes up when you do.

## Features

- **One file, no dependencies**: no card-mod, no templates
- **Animations carry meaning**: a card moves when the device does, and everything stops with *reduce motion*
- **Made for phones**: scrolling the page over a slider never moves your blinds
- **Light and dark**, in **English and Spanish**, following your Home Assistant settings

## Cards

Appliances, heating, blinds, air purifiers, metrics, presence, batteries, weather forecast, plants, robot vacuums, media, 3D printers, doors, electric cars (battery, body, charging and climate), Nanoleaf panels, standing desks and an animated dehumidifier orb.

## Install

With HACS, as a custom repository, or by hand with a single JavaScript file. Needs Home Assistant 2026.5 or newer.

The repository also ships an agent skill that installs the cards and adapts them to your home:

```bash
npx skills add crstian19/ha-living-cards -g
```

## License

MIT - Open Source
