# TerpPark

TerpPark is a browser-based parking map for the University of Maryland, College Park. It helps students, faculty, staff, and visitors explore campus parking lots and check parking status for a selected date, time, and permit type.

Built as part of INST362 group project, but built and developed by Andy D. Gunawan.

## Try the app

**[Open TerpPark in your browser](https://inst-362-terp-park-mu.vercel.app/)**

The live app is hosted on Vercel. You can try it without installing the project locally.

## Learn more

Visit our [TerpPark project website](https://sites.google.com/view/inst362-0104-group5/home) to learn more about this project.

## App preview

[![TerpPark in a web browser, showing campus parking lots, permit filters, time controls, and the parking-status legend](assets/terppark-preview.jpg)](https://inst-362-terp-park-mu.vercel.app/)

Click the preview to open the live app.

## Features

- **Interactive campus map:** Pan and zoom to explore parking lots around UMD.
- **Lot search:** Find a lot by its code or name.
- **Permit filters:** Choose Visitor / No Permit or a UMD permit category, including student commuter, resident, overnight storage, faculty/staff, and other special permits.
- **Assigned-lot selection:** Permit holders can select their assigned lots.
- **Date and time controls:** Choose a parking date, adjust the time slider, or return to the current time with Now.
- **Parking-status legend:** Identify normally unrestricted, restricted, unknown / verify, paid parking, and event-restricted areas.

## How to use it

1. Open the [live app](https://inst-362-terp-park-mu.vercel.app/).
2. Choose whether you are a visitor or a permit holder. If you have a permit, select its category and your assigned lots.
3. Search for a parking lot or explore the map.
4. Select the date and time you plan to park.
5. Use the lot colors and legend to understand the displayed parking status.

Confirm posted signs and current university parking rules before parking. A lot's displayed status does not guarantee an empty space.

## Built with

| Technology | Purpose |
| --- | --- |
| React | Application interface |
| Vite | Development server and production builds |
| Leaflet and React Leaflet | Interactive map |
| Papa Parse | CSV parsing |
| JavaScript and CSS | Application logic and styling |
| Vercel | Hosting the live web app |

## Run locally

### 1. Install dependencies

Install Node.js and npm, then clone the repository:

```bash
git clone https://github.com/agunawa5-stack/INST362TerpPark.git
cd INST362TerpPark/terppark
npm ci
```

### 2. Configure your CARTO key

To run your own copy, request a CARTO Basemaps API key from [CARTO’s website](https://carto.com/basemaps/apikey/).

TerpPark was built using CARTO’s Voyager basemap. You can use another compatible CARTO basemap style by updating the tile URL in `src/App.jsx` and keeping your CARTO Basemaps API key configured.

To find other map styles and learn more, visit the [CARTO Basemaps documentation](https://github.com/CartoDB/basemap-styles).

Inside the `terppark` folder, create a file named `.env.local`, next to `package.json`. Add:

```dotenv
VITE_CARTO_KEY=your_carto_key_here
```

Replace `your_carto_key_here` with your own key. The app reads this exact variable name in `src/App.jsx` and uses it in the CARTO map tile URL.

Keep `.env.local` out of Git. Because this is a browser app, the key is included in client-side requests; use a key intended for browser use with the appropriate access restrictions, rather than a private administrative credential.

### 3. Start the app

```bash
npm run dev
```

Open the local address printed in your terminal. Run the npm commands inside the `terppark` folder, where the app's `package.json` is located. Restart the development server after adding or changing `.env.local`.

For your own Vercel deployment, also set `VITE_CARTO_KEY` in the project's environment variables before building and deploying. Visitors using the existing live-app link do not need to configure their own key.

### Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally after building |
| `npm run lint` | Run Oxlint |

## Project structure

```text
INST362TerpPark/
├── README.md          # Project overview and live-app link
├── assets/            # README screenshot
└── terppark/          # React application
    ├── public/
    ├── src/
    ├── .env.local     # Your local CARTO key; do not commit
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Map credits

The live map displays attribution to Leaflet, OpenStreetMap contributors, and CARTO.
