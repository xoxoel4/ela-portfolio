# Ela Punongbayan — Interactive Web Portfolio

Standalone, zero-dependency interactive portfolio built in the **Elevated Pink + Zig-Zag Editorial** aesthetic.

## Features Included
- Live top scroll-progress bar + subtle cursor-reactive ambient glow
- Sticky frosted-glass navigation bar with smooth section jumping
- Scroll-triggered staggered reveal animations (with `prefers-reduced-motion` accessibility support)
- One-click **Category Filter** (`All / Social & Pubmats / Editorial & Print / Brand Identity`)
- Interactive **7-Category Short-Form Video Reel Switcher** (`Stylized AI`, `Product Commercials`, `UGC`, `3D Character Ads`, `Health & Wellness`, `AI Skits`, `Educational Motion`)
- Click-to-inspect accessible native `<dialog>` lightbox modals + one-click email copy

## Adding Your Real Images & Videos
1. Create an `assets/` folder inside `projects/ela-portfolio/` and drop in your exported `.png`/`.jpg` graphics and `.mp4` reels.
2. Replace the placeholder tiles in `index.html` with `<img src="assets/your-image.jpg" alt="..." loading="lazy">` or `<video src="assets/reel1.mp4" muted loop playsinline controls>`.

## Free Deployment (2 Minutes)
- **Netlify Drop:** Drag the `ela-portfolio/` folder onto https://app.netlify.com/drop for an instant live URL.
- **GitHub Pages:** Push `ela-portfolio/` to a repo named `elpngbyn.github.io` and enable GitHub Pages in repo Settings.
