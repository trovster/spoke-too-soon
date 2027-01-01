# Artwork

The master mark and wordmark are in `brand/`. The default wordmark font is Arial Black. Run `npm run artwork` with librsvg, ImageMagick and Python 3 with Pillow installed. The icons and transparent logo are checked in. The 42 launch screens are generated for deployment by the workflow. If the device list changes, use the link tags printed by `python3 scripts/startup-images.py` to update the head of `index.html`.

The social image is rendered by the game. Run `VITE_ARTWORK=1 npm run dev`, open the development URL in a landscape window and choose **Save social card**. Place the exported JPEG at `public/assets/img/og-image.jpg`. The exporter ignores saved progress, draws the opening bedroom without controls and adds the logo and tagline. Check that the result is 1200 × 630 and under 300 KB.

The splash, launch screens and web manifest share the background colour `#1b1935`. The window skyline, posters, signs, rugs and contact shadows use local canvas textures.
