# house

A 3D walkthrough of a three-bedroom apartment, built from its floor plan: https://alharbi-a.github.io/house/

- `index.html`: the viewer (three.js), controls and tour
- `plan.js`: walls, doors, windows and furniture, traced from the plan at 35.7 px per metre
- `day.webp`, `eve.webp`: precomputed daylight and evening lighting. These must be rebaked when `plan.js` geometry changes.
- `three.min.js`: three.js 0.160.1 (MIT, see `three-LICENSE.txt`)
