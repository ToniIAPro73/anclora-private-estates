# Design System: Anclora Private Estates · Virtual Tour

## 1. Visual Theme & Atmosphere
An architectural photography exhibition with generous space, restrained controls and a clear sequence of three exterior viewpoints. The approved Mediterranean images are the primary visual content. Aim for low density, an asymmetric title and action header, and restrained motion. The images represent a fictional estate.

## 2. Color Palette & Roles
- Deep navy #07252F — page canvas and dialog backdrop.
- Surface navy #0B313F — control surfaces and dialog.
- Anclora gold #D4AF37 — primary action and active states.
- Light gold #E6C96E — focus indicator and small accents.
- Soft white #F5F5F0 — text.
- Muted white rgba(245,245,240,0.72) — supporting copy.
- Border rgba(245,245,240,0.18) — dividers.
Use the existing APE brand tokens. Gold is the only accent.

## 3. Typography Rules
- Display — Cardo, normal weight, clamp(2rem, 4vw, 4rem).
- Body — Inter, 1rem, line height 1.55.
- Metadata — monospace, 0.75rem, for stop identifiers and direction.
- The canonical APE brand typography takes precedence over generic font preferences.

## 4. Component Stylings
- Primary action — gold fill, navy text, 44px minimum height, visible focus ring.
- Secondary controls — transparent navy surface, 1px border, 44px targets.
- Viewpoint selector — numbered stops with a clear active state and a text label.
- Image hotspot — small gold marker at a fixed image coordinate, with an accessible text alternative outside the image.
- Consultation dialog — single column, labeled inputs, privacy consent and inline status messages.
- Loading and error states — reserve the image aspect ratio and offer a retry.

## 5. Layout Principles
Use a full-width header with a home link and language selection. Place the title on the left and the consultation action on the right. The image retains its 16:9 aspect ratio. Controls sit below it in an asymmetric layout. At widths below 768px, stack the controls and keep all actions reachable without horizontal scrolling. Hotspots move with the image and are clipped when zoomed outside the viewport.

## 6. Motion & Interaction
Use short opacity and transform transitions for changes of view. Respect reduced motion. Zoom and pan respond directly to input. Avoid automatic movement while a visitor is reading or completing a form. Focus must remain in the open dialog and return to its trigger on close.

## 7. Anti-Patterns
Avoid neon, decorative gradients over photography, generic stock imagery, excessive animation, persistent pulsing, heavy cards and large labels obscuring the estate. Do not promise free 3D navigation. Preserve the approved photographic originals.
