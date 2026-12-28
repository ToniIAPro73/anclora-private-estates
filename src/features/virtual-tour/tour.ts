export type TourView = {
  id: string
  direction: string
  src: string
  consultation?: { x: number; y: number }
}

export type TourStop = { id: string; defaultView: number; views: TourView[] }

const image = (name: string) => '/virtual-tour/recorrido-01/' + name
const interior = (name: string) => '/virtual-tour/recorrido-02/' + name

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
  { id: 'P04', defaultView: 0, views: [
    { id: 'Cam_P04_Puerta', direction: '0° O', src: interior('R02_P04_C_000_blender_ia.jpg') },
    { id: 'Cam_P04_R180_Pergola', direction: '180° E', src: interior('R02_P04_R180_Pergola_blender_ia.jpg') },
  ] },
  { id: 'P05', defaultView: 0, views: [
    { id: 'Cam_P05_Zaguan_Int', direction: '0° O', src: interior('R02_P05_Zaguan_Int_blender_ia.jpg') },
    { id: 'Cam_P05_Recepcion', direction: '−90° S', src: interior('R02_P05_Recepcion_blender_ia.jpg'),
      consultation: { x: 50, y: 66 } },
    { id: 'Cam_P05_Zaguan_Mar', direction: '180° E', src: interior('R02_P05_Zaguan_Mar_blender_ia.jpg') },
  ] },
  { id: 'P06', defaultView: 0, views: [
    { id: 'Cam_P06_Despacho', direction: '0° O', src: interior('R02_P06_Despacho_blender_ia.jpg'),
      consultation: { x: 50, y: 70 } },
    { id: 'Cam_P06_Ventana_Mar', direction: '180° E', src: interior('R02_P06_Ventana_Mar_blender_ia.jpg') },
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
