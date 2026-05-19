/** Shape stored in the `data` jsonb column of the items table (quest items only). */
export interface QuestItemDef {
  description: string
  iconId:      string | null
  imageId:     string | null
}
