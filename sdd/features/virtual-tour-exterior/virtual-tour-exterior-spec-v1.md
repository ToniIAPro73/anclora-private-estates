# Virtual tour exterior · Specification v1

## Scope
Integrate the approved exterior photographic tour into APE at /visita-virtual. Preserve all ten original images across P01–P03. Use React and the existing brand and localization conventions. The Blender project remains the visual source of truth.

## Acceptance criteria
- Visitors can open the tour from the home page and return home.
- Visitors can select a stop and a view, zoom, pan when zoomed and reset the view. Controls work with keyboard and touch.
- The terrace includes a spatially anchored consultation hotspot. A persistent consultation button is available in every view.
- A dialog offers buyer, seller, property investor and partner inquiries. Each uses the corresponding public intake contract and explicit privacy consent.
- Submissions require configured Turnstile and a valid destination. Failures remain visible and never produce a simulated success.
- The dialog supports keyboard dismissal and focus restoration. Reduced motion is respected.
- No Blender source files or historical backups are included in web assets.

## Integration limits
The partner flow requests Synergi access, following the landing implementation. Validate Nexus schemas, production configuration and the public copy before release. This prototype does not implement free navigation in a 3D scene.
