import type { AssetType } from '../db/schema/assets'

export interface AssetDimension {
  displayW: number
  displayH: number
  storeW:   number
  storeH:   number
}

export const ASSET_DIMENSIONS: Record<AssetType, AssetDimension | null> = {
  item_icon:       { displayW:  28, displayH:  28, storeW:  56, storeH:  56 },
  item_image:      null, // TBD — detail panel not yet designed
  class_sprite:    { displayW: 128, displayH: 128, storeW: 256, storeH: 256 },
  class_portrait:  { displayW: 182, displayH: 404, storeW: 364, storeH: 808 },
  enemy:           { displayW: 128, displayH: 128, storeW: 256, storeH: 256 },
}
