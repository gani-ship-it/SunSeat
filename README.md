# SunSeat — Smart Bus Sunlight & Seat Recommendation

> **Enjoy the journey. Not the sunlight.**

SunSeat helps bus passengers identify which side of an intercity bus and which individual seats receive less direct sunlight during their journey by combining real road geometry, local timezone solar azimuth/elevation math, roof overhang physics, and an interactive 3D cutaway coach visualization.

## Features

- **Welcome & Journey Input**: Choose starting location via GPS, interactive Leaflet map pin, or English autocomplete search; choose destination via map or search; set departure date, departure time, optional expected arrival time, bus seating layout (`2+2`, `2+1`, `2+3`), and shade/warmth preference.
- **Solar & Route Analysis Engine**: Segments the drivable route along road curves, computes solar azimuth and elevation via `SunCalc` in the departure timezone (including IST `UTC+05:30`), models roof overhang shading and window-to-aisle penetration depth, and optionally adjusts for Open-Meteo hourly cloud cover.
- **Interactive 3D Cutaway Coach**: Built with React Three Fiber, Three.js, Drei, and a custom `bus-shell.glb` coach model. Click any seat to inspect its comfort score, peak glare, and per-interval sunlight timeline, or switch to an accessible 2D seat grid.
- **Live Sun-Path Scrubber & Route Map**: Scrub across the trip timeline to watch the bus marker advance on the Leaflet map while the Solar Azimuth Dial and 3D sun indicator update in real time.
- **Vercel Ready**: Includes `/api/geocode`, `/api/route`, and `/api/weather` serverless functions plus SPA routing rewrites.

## Local Development

```bash
npm install
npm run generate:bus   # Generates public/models/bus-shell.glb
npm test               # Runs Vitest solar geometry unit tests
npm run dev            # Starts Vite dev server
```

## Environment Variables (Optional for Production)

Copy `.env.example` to `.env` if deploying with dedicated API keys:

- `ORS_API_KEY` — OpenRouteService API key (falls back to public OSRM/Photon if omitted)
- `GEOAPIFY_API_KEY` — Geoapify API key for autocomplete & reverse geocoding
"# SunSeat" 
