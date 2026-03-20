# Evri Parcel Tracker

A lightweight static website for tracking Evri (formerly Hermes) parcels, deployable on **GitHub Pages**.

## Features

- Enter any Evri tracking number and press **Track parcel**
- Opens Evri's official tracking page (`www.evri.com/track-a-parcel`) in a new tab with the tracking number pre-filled
- Remembers the last 5 tracking numbers in your browser (localStorage)
- Fully responsive — works on mobile and desktop
- No dependencies, no build step — pure HTML, CSS, and JavaScript

## Usage

1. Open the site (or run `index.html` locally in a browser)
2. Enter your Evri tracking number (16-character code from your delivery email or calling card, e.g. `H038GA0001116311`)
3. Click **Track parcel** — Evri's tracking page opens in a new tab showing the latest delivery status

## Deploy to GitHub Pages

1. Push this repository to GitHub (the `main` branch, or whichever branch you prefer)
2. Go to **Settings → Pages**
3. Set **Source** to the branch that contains `index.html` (e.g. `main`, root `/`)
4. Click **Save** — your site will be live at `https://<username>.github.io/<repo-name>/`

## Files

| File | Description |
|---|---|
| `index.html` | Page structure and markup |
| `style.css` | Responsive styles (Evri brand colours) |
| `script.js` | Form logic, validation, localStorage history |

## Notes

Due to browser security restrictions (CORS / Content-Security-Policy), it is not possible for a static website to directly fetch and display live tracking data from `www.evri.com`.  
The site therefore opens Evri's tracking page in a new tab with the number already entered via the `?trackingNumber=` query parameter, so you see the full official tracking result immediately.
