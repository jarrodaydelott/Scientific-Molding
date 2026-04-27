import { parseMachineCsvText, parseMachineWorkbookArrayBuffer } from "../../import/excelImport.js";
import { getMachineNum } from "../../import/machineDatabasePreset.js";
import { dateInput, el, numberInput, textInput } from "../forms.js";
import { computeBarrelCapacityPercent, computeTotalWeightGr } from "../metrics.js";
import type { UiContext } from "../context.js";

export function renderStartTab(root: HTMLElement, ctx: UiContext): void {
  const { store, rerender } = ctx;
  root.replaceChildren();
  const state = store.getState();
  const { start } = state.project;
  const md = state.machineDatabase;

  const wrap = el("div", "start-page");
  const headerPanel = el("section", "panel");
  {
    const h2 = el("h2");
    h2.textContent = "Project header";
    headerPanel.appendChild(h2);
  }

  const grid = el("div", "form-grid");

  const add = (label: string, control: HTMLElement) => {
    const l = el("label", "");
    l.textContent = label;
    grid.appendChild(l);
    grid.appendChild(control);
  };

  const patchStart = (fn: (s: typeof start) => void) => {
    store.patch((d) => fn(d.project.start));
  };

  add("Part Name", textInput(start.partName, (v) => patchStart((s) => { s.partName = v; })));
  add("Item #", textInput(start.itemNumber, (v) => patchStart((s) => { s.itemNumber = v; })));
  add("Rev", textInput(start.rev, (v) => patchStart((s) => { s.rev = v; })));
  add("Customer", textInput(start.customer, (v) => patchStart((s) => { s.customer = v; })));
  add("Base #", textInput(start.baseNumber, (v) => patchStart((s) => { s.baseNumber = v; })));
  add("Tool #", textInput(start.toolNumber, (v) => patchStart((s) => { s.toolNumber = v; })));
  add("Machine #", textInput(start.machineNumber, (v) => patchStart((s) => { s.machineNumber = v; })));
  add("Tool Size", textInput(start.toolSize, (v) => patchStart((s) => { s.toolSize = v; })));
  add("Mach Clamp", textInput(start.machClamp, (v) => patchStart((s) => { s.machClamp = v; })));
  add("Tonnage", numberInput(start.tonnage, (v) => patchStart((s) => { s.tonnage = v; })));

  add("Sample Date", dateInput(start.sampleDate, (v) => patchStart((s) => { s.sampleDate = v; })));
  add("Person Sampling", textInput(start.personSampling, (v) => patchStart((s) => { s.personSampling = v; })));
  add("Aptyx Material #", textInput(start.aptyxMaterialNumber, (v) => patchStart((s) => { s.aptyxMaterialNumber = v; })));
  add("Material Description", textInput(start.materialDescription, (v) => patchStart((s) => { s.materialDescription = v; })));
  add("Material Lot #", textInput(start.materialLotNumber, (v) => patchStart((s) => { s.materialLotNumber = v; })));
  add("Part Weight (gr)", numberInput(start.partWeightGr, (v) => patchStart((s) => { s.partWeightGr = v; })));
  add("Runner Weight (gr)", numberInput(start.runnerWeightGr, (v) => patchStart((s) => { s.runnerWeightGr = v; })));

  const totalGr = computeTotalWeightGr(start.partWeightGr, start.runnerWeightGr);
  const totalEl = textInput(
    totalGr == null ? "" : String(round2(totalGr)),
    () => {},
    { readonly: true, className: "readonly" },
  );
  add("Total Weight (gr)", totalEl);

  add(
    "Machine Shot Size (cm³)",
    numberInput(start.machineShotSizeCm3, (v) => patchStart((s) => { s.machineShotSizeCm3 = v; })),
  );
  add(
    "Melt density (g/cm³) — optional",
    numberInput(start.meltDensityGPerCm3, (v) => patchStart((s) => { s.meltDensityGPerCm3 = v; })),
  );

  const { percent, hint } = computeBarrelCapacityPercent({
    totalWeightGr: totalGr,
    machineShotSizeCm3: start.machineShotSizeCm3,
    meltDensityGPerCm3: start.meltDensityGPerCm3,
  });
  const pctLabel = el("div", "");
  if (percent != null) {
    pctLabel.textContent = `${round1(percent)}%`;
    if (percent > 100) pctLabel.className = "bad";
    else pctLabel.className = "";
  } else {
    pctLabel.textContent = "—";
    pctLabel.className = "hint";
  }
  const pctWrap = el("div", "");
  pctWrap.appendChild(pctLabel);
  if (hint) {
    const h = el("div", "hint");
    h.textContent = hint;
    pctWrap.appendChild(h);
  }
  add("% of Machine Barrel Capacity", pctWrap);

  headerPanel.appendChild(grid);
  wrap.appendChild(headerPanel);

  const machinePanel = el("section", "panel");
  {
    const h2m = el("h2");
    h2m.textContent = "Machine database";
    machinePanel.appendChild(h2m);
  }

  const tb = el("div", "toolbar no-print");
  const fileInput = el("input", "") as HTMLInputElement;
  fileInput.type = "file";
  fileInput.accept = ".xlsx,.xls,.csv";
  fileInput.addEventListener("change", async () => {
    const f = fileInput.files?.[0];
    if (!f) return;
    try {
      const name = f.name.toLowerCase();
      let parsed;
      if (name.endsWith(".csv")) {
        const text = await f.text();
        parsed = parseMachineCsvText(text, f.name, md.customColumnMap);
      } else {
        const buf = await f.arrayBuffer();
        parsed = parseMachineWorkbookArrayBuffer(buf, f.name, md.customColumnMap);
      }
      store.patch((d) => {
        d.machineDatabase.rows = parsed.rows;
        d.machineDatabase.sourceFileName = f.name;
        d.machineDatabase.selectedKey = null;
      });
    } catch (err) {
      alert((err as Error).message || String(err));
    }
    rerender();
  });
  tb.appendChild(fileInput);

  const presetBtn = el("button", "secondary");
  presetBtn.type = "button";
  presetBtn.textContent = "Use Aptyx REV A column preset";
  presetBtn.addEventListener("click", () => {
    store.patch((d) => {
      d.machineDatabase.customColumnMap = null;
    });
    rerender();
  });
  tb.appendChild(presetBtn);

  const applyMachineBtn = el("button", "primary");
  applyMachineBtn.type = "button";
  applyMachineBtn.textContent = "Apply from machine";
  applyMachineBtn.addEventListener("click", () => {
    const row = md.rows.find((r) => getMachineNum(r) === (md.selectedKey ?? ""));
    if (!row) {
      alert("Select a machine row first.");
      return;
    }
    const ton = parseFloat(String(row.clamp_tonnage ?? "").replace(/,/g, ""));
    const shot = parseFloat(String(row.barrel_volume_cm3 ?? "").replace(/,/g, ""));
    const hyd = String(row.hydraulic_or_elec ?? "").trim();
    const ctype = String(row.clamp_type ?? "").trim();
    const machClamp = [hyd, ctype].filter(Boolean).join(" — ");
    const dmin = String(row.die_ht_min ?? "").trim();
    const dmax = String(row.die_ht_max ?? "").trim();
    let toolSize = "";
    if (dmin || dmax) toolSize = `${dmin}${dmin && dmax ? "–" : ""}${dmax} (die Ht.)`;

    store.patch((d) => {
      d.project.start.machineNumber = getMachineNum(row);
      d.project.start.tonnage = Number.isFinite(ton) ? ton : d.project.start.tonnage;
      d.project.start.machineShotSizeCm3 = Number.isFinite(shot) ? shot : d.project.start.machineShotSizeCm3;
      d.project.start.machClamp = machClamp || d.project.start.machClamp;
      if (toolSize) d.project.start.toolSize = toolSize;
      d.project.machineSnapshot = { ...row };
    });
    rerender();
  });
  tb.appendChild(applyMachineBtn);

  machinePanel.appendChild(tb);

  const mapLabel = el("label", "");
  mapLabel.textContent =
    "Custom column map (JSON object: file header → logical id). Empty = preset only. Re-import after edits.";
  const mapTa = document.createElement("textarea");
  mapTa.rows = 3;
  mapTa.value = md.customColumnMap ? JSON.stringify(md.customColumnMap, null, 2) : "";
  mapTa.addEventListener("change", () => {
    const raw = mapTa.value.trim();
    store.patch((d) => {
      if (!raw) d.machineDatabase.customColumnMap = null;
      else {
        try {
          d.machineDatabase.customColumnMap = JSON.parse(raw) as Record<string, string>;
        } catch {
          alert("Invalid JSON for column map.");
        }
      }
    });
    rerender();
  });
  machinePanel.appendChild(mapLabel);
  machinePanel.appendChild(mapTa);

  if (md.sourceFileName) {
    const meta = el("div", "hint");
    meta.textContent = `Loaded: ${md.sourceFileName} (${md.rows.length} rows)`;
    machinePanel.appendChild(meta);
  }

  if (md.rows.length > 0) {
    const tableWrap = el("div", "");
    const table = el("table", "data");
    const thead = el("thead");
    const hr = el("tr");
    const cols = ["machine_num", "machine_type", "clamp_tonnage", "barrel_volume_cm3", "state", "location"];
    for (const c of cols) {
      const th = el("th");
      th.textContent = c;
      hr.appendChild(th);
    }
    thead.appendChild(hr);
    table.appendChild(thead);
    const tbody = el("tbody");
    for (const r of md.rows) {
      const tr = el("tr");
      const key = getMachineNum(r);
      tr.dataset.selected = key === md.selectedKey ? "true" : "false";
      tr.addEventListener("click", () => {
        store.patch((d) => {
          d.machineDatabase.selectedKey = key;
        });
        rerender();
      });
      for (const c of cols) {
        const td = el("td");
        td.textContent = String(r[c] ?? "");
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    machinePanel.appendChild(tableWrap);
  }

  wrap.appendChild(machinePanel);

  const snap = state.project.machineSnapshot;
  if (snap && Object.keys(snap).length > 0) {
    const det = el("div", "panel");
    const h2s = el("h2");
    h2s.textContent = "Machine details (snapshot)";
    det.appendChild(h2s);
    const pre = el("pre", "readonly");
    pre.style.whiteSpace = "pre-wrap";
    pre.style.fontSize = "12px";
    pre.textContent = JSON.stringify(snap, null, 2);
    det.appendChild(pre);
    wrap.appendChild(det);
  }
  root.appendChild(wrap);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
