# Iyanuoluwadamilare — 6th Wedding Anniversary Keepsake Website

A cinematic, romantic, and elegant digital keepsake celebrating the 6th wedding anniversary of Oluwadamilare and Iyanu (**29 August 2020 — 2026**).

## Project Purpose
This website serves as a digital anniversary gift and keepsake, commemorating six years of love, faith, friendship, and shared purpose. It is designed to be hosted statically on GitHub Pages and shared with family and friends.

## Technologies Used
- **HTML5**: Semantic markup, OpenGraph & Twitter Card metadata, accessibility landmarks.
- **CSS3**: Custom properties (CSS variables), responsive editorial grid, glassmorphic navigation, smooth transitions, and Ken Burns motion keyframes.
- **Vanilla JavaScript**: Lightweight particle system, interactive accessible lightbox, Ken Burns story reel controller, and Web Share API with clipboard fallback.
- **Google Fonts**: `Cinzel`, `Plus Jakarta Sans`, and `Great Vibes`.

## Project Structure
```
iyanuoluwadamilare-anniversary/
├── index.html              # Main HTML entry point
├── css/
│   ├── style.css           # Core design system & layout styles
│   ├── animations.css      # Scroll reveal and keyframe animations
│   └── lightbox.css        # Accessible modal photo viewer styles
├── js/
│   ├── main.js             # Navigation, share API & toast notifications
│   ├── motion-story.js     # Animated Ken Burns photo reel
│   ├── lightbox.js         # Accessible photo lightbox modal
│   └── particles.js        # Ambient golden stardust canvas system
├── assets/
│   ├── images/
│   │   ├── originals/      # Preserved high-resolution source photos
│   │   ├── optimized/      # Web-optimized high-res images
│   │   ├── thumbs/         # Fast-loading gallery thumbnails
│   │   └── og-preview.jpg  # OpenGraph / social sharing preview card
│   ├── icons/              # Custom vector graphics & motifs
│   └── favicon.svg/.png    # Website icons
├── scripts/
│   ├── optimize_images.ps1 # Image processing script
│   └── generate_og.ps1     # Social preview card generator
├── .gitignore
└── README.md
```

## How to Preview Locally

You can preview the website locally using any static web server:

### Option 1: Python Built-in Server
```bash
python -m http.server 8000
```
Then navigate to `http://localhost:8000` in your web browser.

### Option 2: Node.js (npx)
```bash
npx serve .
```

### Option 3: VS Code / IDE Live Server
Right-click `index.html` and select **"Open with Live Server"**.

## Editing Content Later
- **Love Letter Content**: Located inside `index.html` within the `<section id="love-letter">` block.
- **Anniversary Blessing**: Located inside `index.html` within the `<section id="blessing">` block.
- **Photographs**: Add or replace images in `assets/images/optimized/` and update the corresponding `src` attributes in `index.html`.

## Deployment Information
This site is built as a pure static web application and is ready to be hosted on GitHub Pages from the `main` branch root directory without requiring external build pipelines or dependencies.
