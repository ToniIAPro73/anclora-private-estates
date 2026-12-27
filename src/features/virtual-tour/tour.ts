export type TourView = {
  id: string
  direction: string
  src: string
  consultation?: { x: number; y: number }
}

export type TourStop = { id: string; defaultView: number; views: TourView[] }

const image = (name: string) => '/virtual-tour/recorrido-01/' + name

export const TOUR_STOPS: TourStop[] = [
  { id: 'P01', defaultView: 1, views: [
    { id: 'Cam_P01_L45', direction: '−45° NO', src: image('R01_P01_L45_blender_ia.jpg') },
    { id: 'Cam_P01_Inicio', direction: '0° N', src: image('R01_P01_C_000_blender_ia.jpg') },
    { id: 'Cam_P01_R45', direction: '+45° NE', src: image('R01_P01_R45_blender_ia.jpg') },
  ] },
  { id: 'P02', defaultView: 1, views: [
    { id: 'Cam_P02_L45', direction: '−45° NO', src: image('R01_P02_L45_blender_ia.jpg') },
    { id: 'Cam_P02_Intermedio', direction: '0° N', src: image('R01_P02_C_000_blender_ia.jpg') },
    { id: 'Cam_P02_R90', direction: '+90° E', src: image('R01_P02_R90_blender_ia.jpg') },
  ] },
  { id: 'P03', defaultView: 1, views: [
    { id: 'Cam_P03_L45', direction: '−45° NO', src: image('R01_P03_L45_blender_ia.jpg') },
    { id: 'Cam_P03_Terraza', direction: '0° N', src: image('R01_P03_C_000_blender_ia.jpg'),
      consultation: { x: 61, y: 70 } },
    { id: 'Cam_P03_R45', direction: '+45° NE', src: image('R01_P03_R45_blender_ia.jpg') },
    { id: 'Cam_P03_B180', direction: '180° S', src: image('R01_P03_B180_blender_ia.jpg') },
  ] },
]

export function nextView(current: number, delta: number, count: number) {
  return Math.max(0, Math.min(count - 1, current + delta))
}

// Pan is expressed as a percentage of the unscaled image dimensions.
export function clampPan(pan: { x: number; y: number }, zoom: number) {
  const limit = Math.max(0, (zoom - 1) * 50)
  const clamp = (value: number) => limit === 0 ? 0 : Math.max(-limit, Math.min(limit, value))
  return { x: clamp(pan.x), y: clamp(pan.y) }
}
