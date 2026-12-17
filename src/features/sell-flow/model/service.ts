import { apiCamera, apiSell, type CameraService, type SellService } from '../api/sellApi'
import { placeholderCamera, placeholderSell } from '../api/placeholderSell'

const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'

/** The real API on the live site; placeholder drafts in development and tests. */
export const sellService: SellService = live ? apiSell : placeholderSell

/** The live Samwab camera (backend E54), from the API or the placeholder. */
export const cameraService: CameraService = live ? apiCamera : placeholderCamera
