# Integration notes

## Local review
Use Node 22.18 or newer, run `npm ci`, then `npm run dev`. Open
`http://localhost:3014/visita-virtual?lang=es`. The home page also links to the tour.
Run `npm run lint`, `npm test` and `npx tsc --noEmit -p tsconfig.app.json` for local checks.

## Configuration
The viewer works without a Nexus connection. To enable submissions configure the
existing public Turnstile site key in `VITE_TURNSTILE_SITE_KEY`, the target
organization in `VITE_NEXUS_ORG_ID`, and either
`VITE_ANCLORA_NEXUS_PUBLIC_LEAD_URL` or `VITE_ANCLORA_NEXUS_BASE_URL`.
Partner requests use the base URL and `/api/public/access-requests` with
`product=synergi`. The commercial endpoint is
`/api/public/intake/commercial-leads` when only the base URL is provided.
Keep verification secrets on the server. Missing configuration disables sending.

## Contract review
The payload follows the landing's current commercial intent mapping, with
`source=private_estates_web` and a proposed `source_detail` containing the stop
and camera identifiers. Property investors are routed as buyers, following the
landing. Partner requests follow the Synergi flow. Validate accepted source
values, organization, source detail, CORS, Turnstile action and both endpoint
schemas against Nexus before enabling real submissions. No real leads were
submitted in local testing.

## Visual assets
The ten JPEG files are unmodified approved exterior images from the 3D source
snapshot. Blender scenes and historical files remain in the 3D repository.
The terrace hotspot uses normalized coordinates on the central view. The
`DESIGN.md` in this directory describes the design for Stitch handoff.
