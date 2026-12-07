# Ace200

**Learn smarter. Ace 200 Level.**

A free study app for 200-level Computer Science students at LASUSTECH. Ace200 covers the hardest courses: MTH201, CSC203, COS201 and IFT211. It breaks each topic into small lessons, shows practical demos, and lets students test themselves with practice questions.

**Live app:** [ace200.vercel.app]

## Features

- **Bite-sized lessons:** each topic is split into short parts that are easy to finish
- **Practical demos and visuals:** see how the concept works instead of only reading about it
- **Practice questions:** test yourself right after each lesson
- **AI tutor:** ask questions while you study (free tier, usage capped)
- **Daily streaks:** a flame that grows as you keep studying
- **Installable web app:** works like an app on a phone (PWA with service worker)

## Built with

- HTML, CSS and vanilla JavaScript
- Serverless API routes (`/api`) for the tutor and stats
- Deployed on Vercel

## Project structure

```
index.html        main app page
app.js            app logic
data.js           course content
past.js           practice and past questions
visuals.js        interactive demos
analytics.js      usage tracking
admin.html        admin stats page
api/              serverless functions
sw.js             service worker (offline and install support)
```

## Run locally

```
git clone https://github.com/TheCreativeTimi/Ace200.git
cd Ace200
npx vercel dev
```

## Design

Deep navy and ACE orange palette, Montserrat headings and Inter body text. The logo is a flame with a negative-space "A".

## Author

Made by **Oluwanifemi Ashafa (Nifemi)**, 200-level Computer Science student at LASUSTECH and founder of Timi Graphics.

Portfolio: [timigraphics.vercel.app](https://timigraphics.vercel.app) · GitHub: [@TheCreativeTimi](https://github.com/TheCreativeTimi)
