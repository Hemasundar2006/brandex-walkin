# BrandEx Media

Extract the complete ZIP and open index.html in a current browser. No installation or network connection is needed. To publish, serve this directory as a static site with MP4 byte-range support.

## Editing the site

- index.html contains the page, base CSS, flight timeline, navigation, service names and descriptions, rotation, video playback and enquiry forms.
- assets/brand.css contains the brand palette, font stacks and mobile video framing. The fonts use the system families specified on https://www.brandexmarketing.in/ with local fallbacks.
- assets/scene.js contains the custom WebGL 2 renderer, geometry, shaders and camera path. This project has no Three.js dependency.
- assets/textures.js contains the embedded scene textures for local browser access. The assets/frames folder provides the fallback flight sequence.
- The five service MP4 files are silent 1280 × 720 background edits. Each JPG is the matching poster. See FOOTAGE.txt for the source links. Reduced motion uses posters and skips rotation.

The contact form opens an email draft. It does not submit to a server.
