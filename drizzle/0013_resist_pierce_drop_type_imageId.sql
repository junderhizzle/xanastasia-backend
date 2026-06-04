-- 1. Add resist_pierce to all enemy resistances (default 0)
UPDATE enemies
SET data = jsonb_set(data, '{resistances,resist_pierce}', '0', true)
WHERE data->'resistances' IS NOT NULL
  AND NOT (data->'resistances' ? 'resist_pierce');

-- 2. Add resist_pierce to every character's baseResistances in all save records
--    Each save has data.party = CharacterState[]
UPDATE saves
SET data = jsonb_set(
  data,
  '{party}',
  (
    SELECT jsonb_agg(
      CASE
        WHEN (char_entry->'baseResistances') IS NOT NULL
          AND NOT (char_entry->'baseResistances' ? 'resist_pierce')
        THEN jsonb_set(char_entry, '{baseResistances,resist_pierce}', '0', true)
        ELSE char_entry
      END
    )
    FROM jsonb_array_elements(data->'party') AS char_entry
  )
)
WHERE data->'party' IS NOT NULL;

-- 3. Add type: 'material' to any enemy drop entries missing the type discriminator
UPDATE enemies
SET data = jsonb_set(
  data,
  '{drops}',
  (
    SELECT jsonb_agg(
      CASE
        WHEN NOT (drop_entry ? 'type')
        THEN drop_entry || '{"type":"material"}'::jsonb
        ELSE drop_entry
      END
    )
    FROM jsonb_array_elements(data->'drops') AS drop_entry
  )
)
WHERE data->'drops' IS NOT NULL
  AND jsonb_array_length(data->'drops') > 0;

-- 4. Add imageId: null to equipment records that don't have it yet
UPDATE equipment
SET data = data || '{"imageId":null}'::jsonb
WHERE NOT (data ? 'imageId');

-- 5. Remove imageId from town node records (TownNodeDef no longer carries it)
UPDATE overworld_nodes
SET data = data - 'imageId'
WHERE data ? 'imageId'
  AND data->>'nodeType' = 'town';
