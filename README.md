# Rising Sun

A small personal web app that shows a few locations (currently Tokyo and
Amsterdam), each with the local time, the temperature and today's sunrise
and sunset. It's a PWA, so it can be added to an iPhone home screen. It is
a prototype for a later native iOS app.

## Running it

```bash
npm install
npm run dev       # http://localhost:3000
npm run dev:lan   # reachable from a phone on the same network
npm run build     # production build
```

## Weather data

Weather data comes from [Open-Meteo](https://open-meteo.com/) (free, no API
key, non-commercial use only).
