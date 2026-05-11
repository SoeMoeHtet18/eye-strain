# EyeStrain

A 20-20-20 rule timer to reduce digital eye strain. Built with React, Vite, and Tailwind CSS.

Every 20 minutes, the app prompts you to look at something 20 feet away for 20 seconds.

## Features

-   **20-20-20 Timer** – automated work/break cycles with visual countdown
-   **Break overlay** – full-screen reminder when it's time to rest your eyes
-   **System awareness** – auto-pauses when you step away, resets if you're gone too long
-   **Meeting mode** – extends the current work session by 30 minutes
-   **Daily metrics** – tracks focus vs. rest balance throughout the day
-   **Streak tracking** – consecutive completed cycles
-   **Sound notifications** – chime at phase transitions (with mute toggle)
-   **PWA ready** – installable on desktop and mobile

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Docker

```bash
docker build -t eyestrain .
docker run -p 8080:80 eyestrain
```

Open http://localhost:8080.
