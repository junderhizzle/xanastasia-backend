// ─── WheelEffectType ─────────────────────────────────────────────────────────
// Modifiers applied to the Trial of Fate mechanic.
// Used by dungeon wheel_effect nodes and (future) ability effects.
// Keep in sync with xanastasia/src/types/wheel-effect.ts

export type WheelEffectType =
  | 'speedup'         // needle fixed at 1.5× speed                          (negative)
  | 'slowdown'        // needle fixed at 0.5× speed                          (positive)
  | 'accelerator'     // needle ramps 1.0×→1.5× linearly across the cycle    (negative)
  | 'decelerator'     // needle ramps 1.0×→0.5× linearly across the cycle    (positive)
  | 'shrink_windows'  // hit and perfect windows are narrower                 (negative)
  | 'grow_windows'    // hit and perfect windows are wider                    (positive)
  | 'perfect_only'    // success-tier hits score as miss; only perfect counts (negative)
  | 'imperfect'       // perfect windows removed; max outcome is success      (negative)
  | 'all_perfect'     // all hits in any window register as perfect           (positive)
  | 'blind'           // zones hidden until needle approaches                 (negative)
  | 'chained'         // first miss ends the trial immediately                (negative)
  | 'doubletap'       // no perfect windows; each zone hittable twice;        (mixed)
                      // rhythmNodes unchanged in ring_result denominator
