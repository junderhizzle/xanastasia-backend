-- Migrate town overworld nodes to the new TownNodeDef shape:
--   REMOVE: craftableConsumables, craftableGems, questIds
--   ADD:    description (default ''), npcIds (default [])
--   KEEP:   imageId (now explicitly part of TownNodeDef)
UPDATE overworld_nodes
SET data = (
  (data - 'craftableConsumables' - 'craftableGems' - 'questIds')
  || jsonb_build_object(
       'description', COALESCE(data->>'description', ''),
       'npcIds',      COALESCE(data->'npcIds', '[]'::jsonb),
       'imageId',     data->'imageId'
     )
)
WHERE data->>'nodeType' = 'town';
