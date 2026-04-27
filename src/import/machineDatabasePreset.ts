/**
 * Aptyx Machine database REV A — canonical header tokens (trimmed, case-insensitive match).
 * Excel may encode superscripts differently; matching is normalized in `normalizeHeaderKey`.
 */

export const APTYX_REV_A_LOGICAL_FIELDS = [
  "machine_num",
  "mfg_year",
  "serial_number",
  "machine_type",
  "ir",
  "screw_dia_mm",
  "screw_dia_in",
  "max_plastic_pressure",
  "inj_stroke_in",
  "barrel_volume_in3",
  "barrel_volume_cm3",
  "shot_size_oz",
  "dryer",
  "dryer_lbs",
  "clamp_tonnage",
  "die_ht_min",
  "die_ht_max",
  "clamp_type",
  "tie_bar_width_in",
  "tie_bar_height_in",
  "platen_width",
  "platen_height",
  "clamp_stroke",
  "ejector_stroke",
  "ko",
  "robot",
  "air_blow",
  "core_pull",
  "hydraulic_or_elec",
  "state",
  "location",
  "orientation",
] as const;

export type LogicalMachineField = (typeof APTYX_REV_A_LOGICAL_FIELDS)[number];

/** Preset: alternate header spellings → logical id. */
export const APTYX_REV_A_HEADER_ALIASES: Record<string, LogicalMachineField> = {
  machine_num: "machine_num",
  machinenum: "machine_num",
  mfgyear: "mfg_year",
  "serial number": "serial_number",
  serialnumber: "serial_number",
  machine_type: "machine_type",
  ir: "ir",
  "screw dia (mm)": "screw_dia_mm",
  screwdiamm: "screw_dia_mm",
  "screw dia  (in)": "screw_dia_in",
  "screw dia (in)": "screw_dia_in",
  screwdiain: "screw_dia_in",
  maxplasticpressure: "max_plastic_pressure",
  "max plastic pressure": "max_plastic_pressure",
  "inj. stroke (in)": "inj_stroke_in",
  injstrokein: "inj_stroke_in",
  barrelvolumein3: "barrel_volume_in3",
  "barrel volume_in³": "barrel_volume_in3",
  "barrel volume_in3": "barrel_volume_in3",
  barrelvolumecm3: "barrel_volume_cm3",
  "barrel volume_cm³": "barrel_volume_cm3",
  "barrel volume_cm3": "barrel_volume_cm3",
  shotsizeoz: "shot_size_oz",
  "shot size_oz": "shot_size_oz",
  dryer: "dryer",
  "dryer lbs": "dryer_lbs",
  dryerlbs: "dryer_lbs",
  clamp_tonnage: "clamp_tonnage",
  clamptonnage: "clamp_tonnage",
  "die ht. min": "die_ht_min",
  diehtmin: "die_ht_min",
  "die ht. max": "die_ht_max",
  diehtmax: "die_ht_max",
  clamptype: "clamp_type",
  "clamp type": "clamp_type",
  tiebarwidthin: "tie_bar_width_in",
  "tiebarwidth_in": "tie_bar_width_in",
  tiebarheightin: "tie_bar_height_in",
  "tiebarheight_in": "tie_bar_height_in",
  platenwidth: "platen_width",
  platenheight: "platen_height",
  clampstroke: "clamp_stroke",
  "clamp stroke": "clamp_stroke",
  ejectorstroke: "ejector_stroke",
  "ejector stroke": "ejector_stroke",
  ko: "ko",
  robot: "robot",
  airblow: "air_blow",
  "air blow": "air_blow",
  corepull: "core_pull",
  "core pull": "core_pull",
  hydraulicorelec: "hydraulic_or_elec",
  "hydraulic or elec": "hydraulic_or_elec",
  state: "state",
  location: "location",
  orientation: "orientation",
};

export function normalizeHeaderKey(h: string): string {
  return h
    .trim()
    .toLowerCase()
    .replace(/\u00b3/g, "3")
    .replace(/\u00b2/g, "2")
    .replace(/³/g, "3")
    .replace(/²/g, "2")
    .replace(/\s+/g, " ");
}

/** Map raw header → logical field using preset + optional user overrides. */
export function buildColumnMap(
  headers: string[],
  customMap: Record<string, string> | null,
): Record<string, LogicalMachineField | string> {
  const out: Record<string, LogicalMachineField | string> = {};
  const custom = customMap ?? {};
  for (const raw of headers) {
    const key = raw.trim();
    if (custom[key]) {
      out[key] = custom[key];
      continue;
    }
    const norm = normalizeHeaderKey(key).replace(/ /g, "");
    const spaced = normalizeHeaderKey(key);
    const alias =
      APTYX_REV_A_HEADER_ALIASES[spaced] ??
      APTYX_REV_A_HEADER_ALIASES[norm] ??
      APTYX_REV_A_HEADER_ALIASES[normalizeHeaderKey(key)];
    if (alias) out[key] = alias;
  }
  return out;
}

export function rowToLogicalObject(
  row: Record<string, string>,
  headerToLogical: Record<string, LogicalMachineField | string>,
): Record<string, string> {
  const logical: Record<string, string> = {};
  for (const [header, value] of Object.entries(row)) {
    const lf = headerToLogical[header];
    if (lf && typeof lf === "string") {
      logical[lf] = value;
    }
  }
  return logical;
}

export function getMachineNum(row: Record<string, string>): string {
  return (row.machine_num ?? row.Machine_num ?? "").trim();
}
