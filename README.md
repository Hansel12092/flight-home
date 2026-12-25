# Flight home

A small Christmas game made as a gift. A paper plane leaves one home and crosses the sea to another. Each present it catches opens a photo and a dedication. The sky goes from a snowy afternoon, through a night of northern lights, to Christmas morning, and all the photos are waiting at the door.

## How to play

- Hold the screen, the mouse button or the space bar to climb.
- Let go to glide down.
- You cannot crash or lose. A present you miss comes around again.
- After landing, all the photos are shown together, below the letter if there is one.

## What is inside

| File | What it does |
| --- | --- |
| `index.html` | The page |
| `game.js` | The game |
| `style.css` | The look |
| `gift.js` | The photos, dedications and letter, locked with a password |

There is nothing to install or build. Open `index.html` in a browser.

## Put your own gift in

Replace `gift.js` with the one saved by the photo page.

The photo page asks for a password and encrypts the photos, names, cities, dedications and letter (AES-256-GCM, key from PBKDF2-SHA-256 with 600,000 rounds). The game asks for the same password before it starts. Anyone can download the encrypted file and try guesses, so use a long password of random words, and never commit it here.

The game also accepts an unlocked `gift.js` and then opens without a password. Do not publish one with real photos.
