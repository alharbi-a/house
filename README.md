# house

A 3D walkthrough of a three-bedroom apartment, built from its floor plan and a video of the finished rooms: https://alharbi-a.github.io/house/

- `index.html`: the viewer (three.js), controls and tour
- `plan.js`: walls, doors, windows and furniture, traced from the plan at 35.7 px per metre
- `services.js`: sockets, switches, air conditioning, water points and safety devices from the electrical and mechanical plans, each marked as seen or not seen in the video
- `products.js`: the real products, with sizes, prices, the date each price was seen, and shop links
- `day*.webp`, `eve*.webp`: precomputed daylight and evening lighting, one pair for each furniture view
- `tools/bake.js`: makes the lighting. `tools/check.js`: checks that furniture fits and every room can be reached
- `three.min.js`: three.js 0.160.1 (MIT, see `three-LICENSE.txt`)

## Furniture views

Switch between them at the top of the page, or link straight to one:

- `#real`: products sold in Riyadh, drawn to their listed sizes. Tap a piece for its price and shop link, or open Prices for the full list.
- `#drawn`: the furniture on the original drawing
- `#none`: the apartment as handed over: no kitchen, no curtains. The bathrooms were not filmed, so they follow the plan

Add `+sockets` to any of them, such as `#none+sockets`, to open with the Sockets & AC layer on. It marks every socket and service, and Count lists them by room.

## Changing furniture

Edit `products.js` (what it is) and `furnish()` in `plan.js` (where it goes), then run:

    node tools/check.js
    node tools/bake.js real

A price change needs no bake. A change to walls, doors or windows needs `real`, `none` and `drawn`. The baker needs a C compiler and Python with numpy and Pillow, and takes a few minutes per view. `drawn` keeps the original lighting files unless you set `FORCE=1`.
