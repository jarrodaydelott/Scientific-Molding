import { computeConflictHints } from "../../summary/conflicts.js";
import { computeBarrelCapacityPercent, computeTotalWeightGr } from "../metrics.js";
import { el, numberInput, textarea } from "../forms.js";
import type { UiContext } from "../context.js";

export function renderSummaryTab(root: HTMLElement, ctx: UiContext): void {
  const { store } = ctx;
  root.replaceChildren();
  const st = store.getState();
  const { start } = st.project;
  const sum = st.summary;

  const wrap = el("div", "summary-sheet");
  wrap.dataset.tabSummary = "true";

  const h1 = el("h1");
  h1.textContent = "Recommended process sheet";
  h1.style.fontSize = "1.25rem";
  wrap.appendChild(h1);

  const hdr = el("section", "panel");
  hdr.appendChild(Object.assign(el("h2"), { textContent: "Project context" }));
  const dl = el("dl");
  dl.style.display = "grid";
  dl.style.gridTemplateColumns = "160px 1fr";
  dl.style.gap = "4px 12px";
  const addl = (k: string, v: string) => {
    const dt = el("dt");
    dt.style.fontWeight = "600";
    dt.textContent = k;
    const dd = el("dd");
    dd.style.margin = "0";
    dd.textContent = v;
    dl.appendChild(dt);
    dl.appendChild(dd);
  };
  addl("Part", start.partName || "—");
  addl("Item / Rev", `${start.itemNumber || "—"} / ${start.rev || "—"}`);
  addl("Customer", start.customer || "—");
  addl("Tool #", start.toolNumber || "—");
  addl("Machine #", start.machineNumber || "—");
  addl("Material", `${start.aptyxMaterialNumber || "—"} ${start.materialDescription ? `— ${start.materialDescription}` : ""}`);
  addl("Lot", start.materialLotNumber || "—");
  const tw = computeTotalWeightGr(start.partWeightGr, start.runnerWeightGr);
  addl("Total weight (g)", tw == null ? "—" : String(Math.round(tw * 100) / 100));
  const bp = computeBarrelCapacityPercent({
    totalWeightGr: tw,
    machineShotSizeCm3: start.machineShotSizeCm3,
    meltDensityGPerCm3: start.meltDensityGPerCm3,
  });
  addl("% Barrel", bp.percent == null ? "—" : `${Math.round(bp.percent * 10) / 10}%`);
  hdr.appendChild(dl);
  wrap.appendChild(hdr);

  const hints = computeConflictHints({
    gateHoldPressure: st.studies.gateFreeze.recommendedHoldPressure,
    cosmeticNominalPackPsi: st.studies.cosmeticDoe.outputs?.sciNomPack ?? null,
    viscosityPackNotes: st.studies.viscosity.recommendedParameters,
  });
  if (hints.length > 0) {
    const hp = el("section", "panel");
    hp.appendChild(Object.assign(el("h2"), { textContent: "Conflict hints" }));
    const ul = el("ul");
    for (const h of hints) {
      const li = el("li");
      li.textContent = h.message;
      ul.appendChild(li);
    }
    hp.appendChild(ul);
    wrap.appendChild(hp);
  }

  const sec = (title: string, body: string) => {
    const p = el("section", "panel");
    p.appendChild(Object.assign(el("h2"), { textContent: title }));
    const pre = el("pre");
    pre.style.whiteSpace = "pre-wrap";
    pre.style.fontFamily = "inherit";
    pre.style.fontSize = "13px";
    pre.textContent = body.trim() || "—";
    p.appendChild(pre);
    wrap.appendChild(p);
  };

  sec("Viscosity — conclusion / recommendations", `${st.studies.viscosity.conclusion}\n\n${st.studies.viscosity.recommendedParameters}`);
  sec("Cavity balance", `${st.studies.cavityBalance.conclusion}\n\n${st.studies.cavityBalance.recommendedParameters}`);
  sec(
    "Gate freeze",
    `${st.studies.gateFreeze.conclusion}\n\nHold: ${st.studies.gateFreeze.recommendedHoldPressure}\nTime: ${st.studies.gateFreeze.recommendedHoldTime}`,
  );
  sec("Pressure drop", `${st.studies.pressureDrop.conclusion}\n\n${st.studies.pressureDrop.recommendedParameters}`);

  const cos = el("section", "panel");
  cos.appendChild(Object.assign(el("h2"), { textContent: "Cosmetic DOE (v1.1)" }));
  const pCos = el("p", "hint");
  pCos.textContent = "Cosmetic window per Challenge Protocol v1.1.";
  cos.appendChild(pCos);
  if (st.studies.cosmeticDoe.outputs) {
    const o = st.studies.cosmeticDoe.outputs;
    const t = el("table", "data");
    const thead = el("thead");
    const hr = el("tr");
    for (const x of ["Factor", "−1", "0", "+1"]) {
      const th = el("th");
      th.textContent = x;
      hr.appendChild(th);
    }
    thead.appendChild(hr);
    t.appendChild(thead);
    const tb = el("tbody");
    const row = (n: string, a: number, b: number, c: number) => {
      const tr = el("tr");
      for (const v of [n, a, b, c]) {
        const td = el("td");
        td.textContent = String(v);
        tr.appendChild(td);
      }
      tb.appendChild(tr);
    };
    row("A Mold °F", o.doeLowMold, o.sciNomMold, o.doeHighMold);
    row("B Melt °F", o.doeLowMelt, o.sciNomMelt, o.doeHighMelt);
    row("C Fill", o.doeLowFill, o.sciNomFill, o.doeHighFill);
    row("D Pack psi", o.doeLowPack, o.sciNomPack, o.doeHighPack);
    row("E Cool sec", o.doeLowCool, o.sciNomCool, o.doeHighCool);
    t.appendChild(tb);
    cos.appendChild(t);
    const rob = el("p");
    rob.innerHTML =
      o.robustness.messageHtml ||
      `Pack robustness: ${o.robustness.spreadPsi} psi spread (${o.robustness.percentOfNominal.toFixed(1)}% of nominal)`;
    cos.appendChild(rob);
  } else {
    cos.appendChild(Object.assign(el("p"), { textContent: "Generate boundaries on the Cosmetic / DOE tab." }));
  }
  wrap.appendChild(cos);

  const trace = el("section", "panel");
  trace.appendChild(Object.assign(el("h2"), { textContent: "Traceability & capability" }));
  const g = el("div", "form-grid");
  const patchSum = (fn: (x: typeof sum) => void) => store.patch((d) => fn(d.summary));
  const addField = (label: string, node: HTMLElement) => {
    g.appendChild(Object.assign(el("label"), { textContent: label }));
    g.appendChild(node);
  };
  addField("Regulatory / validation notes", textarea(sum.regulatoryNotes, (v) => patchSum((x) => { x.regulatoryNotes = v; })));
  addField("Change control ID", textarea(sum.changeControlId, (v) => patchSum((x) => { x.changeControlId = v; })));
  addField("IQ / OQ / PQ reference", textarea(sum.iqOqPqRef, (v) => patchSum((x) => { x.iqOqPqRef = v; })));
  addField("Dryer", textarea(sum.dryerNotes, (v) => patchSum((x) => { x.dryerNotes = v; })));
  addField("Moisture measurement", textarea(sum.moistureNotes, (v) => patchSum((x) => { x.moistureNotes = v; })));
  addField("Dimensions (LSL / USL)", textarea(sum.dimensionLslUsl, (v) => patchSum((x) => { x.dimensionLslUsl = v; })));
  addField(
    "Sample n",
    numberInput(sum.sampleN, (v) => patchSum((x) => { x.sampleN = v; })),
  );
  addField("Cpk / Ppk notes", textarea(sum.cpkPpkNotes, (v) => patchSum((x) => { x.cpkPpkNotes = v; })));
  addField("Cooling / thermal stability", textarea(sum.coolingThermalNotes, (v) => patchSum((x) => { x.coolingThermalNotes = v; })));
  addField(
    "Manual conflict resolution / sign-off",
    textarea(sum.manualConflictResolution, (v) => patchSum((x) => { x.manualConflictResolution = v; })),
  );
  trace.appendChild(g);
  wrap.appendChild(trace);

  root.appendChild(wrap);
}
