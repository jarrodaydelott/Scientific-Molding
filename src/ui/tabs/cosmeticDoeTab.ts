import { COSMETIC_SOP_HTML } from "../../studies/cosmeticSopText.js";
import { buildCosmeticDoeCsv, computeCosmeticDoeV11 } from "../../studies/cosmeticDoeV11.js";
import type { CosmeticDoeInputs } from "../../types/project.js";
import { el, numberInput, textInput } from "../forms.js";
import type { UiContext } from "../context.js";

function patchInputs(
  store: UiContext["store"],
  fn: (i: CosmeticDoeInputs) => void,
): void {
  store.patch((d) => fn(d.studies.cosmeticDoe.inputs));
}

export function renderCosmeticDoeTab(root: HTMLElement, ctx: UiContext): void {
  const { store, rerender } = ctx;
  root.replaceChildren();
  const { inputs, outputs } = store.getState().studies.cosmeticDoe;

  const wrap = el("div", "cosmetic-doe");

  const sop = el("details", "sop");
  sop.open = false;
  const sum = el("summary");
  sum.textContent = "Operator SOP — Challenge Protocol (v1.1)";
  sop.appendChild(sum);
  const body = el("div", "body");
  body.innerHTML = COSMETIC_SOP_HTML;
  sop.appendChild(body);
  wrap.appendChild(sop);

  const panel = el("section", "panel");
  const h = el("h2");
  h.textContent = "Cosmetic window inputs";
  panel.appendChild(h);

  const tbl = el("table", "data");
  const thead = el("thead");
  const hr = el("tr");
  for (const t of ["Factor", "Scientific Nominal (0)", "Low / fail-low", "High / fail-high", "Defects & notes"]) {
    const th = el("th");
    th.textContent = t;
    hr.appendChild(th);
  }
  thead.appendChild(hr);
  tbl.appendChild(thead);
  const tbody = el("tbody");

  const row3 = (
    label: string,
    nom: number,
    setNom: (n: number) => void,
    lo: number,
    setLo: (n: number) => void,
    hi: number,
    setHi: (n: number) => void,
  ) => {
    const tr = el("tr");
    tr.appendChild(Object.assign(el("td"), { textContent: label }));
    const tdN = el("td");
    tdN.appendChild(numberInput(nom, (v) => setNom(v ?? 0)));
    tr.appendChild(tdN);
    const tdLo = el("td");
    tdLo.appendChild(numberInput(lo, (v) => setLo(v ?? 0)));
    tr.appendChild(tdLo);
    const tdHi = el("td");
    tdHi.appendChild(numberInput(hi, (v) => setHi(v ?? 0)));
    tr.appendChild(tdHi);
    tr.appendChild(el("td"));
    tbody.appendChild(tr);
  };

  row3(
    "A Mold °F",
    inputs.nomMold,
    (n) => patchInputs(store, (i) => { i.nomMold = n; }),
    inputs.minMold,
    (n) => patchInputs(store, (i) => { i.minMold = n; }),
    inputs.maxMold,
    (n) => patchInputs(store, (i) => { i.maxMold = n; }),
  );
  row3(
    "B Melt °F",
    inputs.nomMelt,
    (n) => patchInputs(store, (i) => { i.nomMelt = n; }),
    inputs.minMelt,
    (n) => patchInputs(store, (i) => { i.minMelt = n; }),
    inputs.maxMelt,
    (n) => patchInputs(store, (i) => { i.maxMelt = n; }),
  );
  row3(
    "C Fill in/sec",
    inputs.nomFill,
    (n) => patchInputs(store, (i) => { i.nomFill = n; }),
    inputs.minFill,
    (n) => patchInputs(store, (i) => { i.minFill = n; }),
    inputs.maxFill,
    (n) => patchInputs(store, (i) => { i.maxFill = n; }),
  );

  {
    const tr = el("tr");
    tr.appendChild(Object.assign(el("td"), { textContent: "D Pack psi" }));
    const tdN = el("td");
    tdN.appendChild(
      numberInput(inputs.nomPack, (v) => patchInputs(store, (i) => { i.nomPack = v ?? 0; })),
    );
    tr.appendChild(tdN);
    const tdLo = el("td");
    tdLo.appendChild(
      numberInput(inputs.failLowPack, (v) => patchInputs(store, (i) => { i.failLowPack = v ?? 0; })),
    );
    tr.appendChild(tdLo);
    const tdHi = el("td");
    tdHi.appendChild(
      numberInput(inputs.failHighPack, (v) => patchInputs(store, (i) => { i.failHighPack = v ?? 0; })),
    );
    tr.appendChild(tdHi);
    const tdM = el("td");
    tdM.style.display = "flex";
    tdM.style.flexDirection = "column";
    tdM.style.gap = "4px";
    tdM.appendChild(
      textInput(inputs.defectHighPack, (v) => patchInputs(store, (i) => { i.defectHighPack = v; }), {
        type: "text",
      }),
    );
    tdM.appendChild(
      textInput(inputs.notesHighPack, (v) => patchInputs(store, (i) => { i.notesHighPack = v; })),
    );
    tdM.appendChild(
      textInput(inputs.defectLowPack, (v) => patchInputs(store, (i) => { i.defectLowPack = v; })),
    );
    tdM.appendChild(
      textInput(inputs.notesLowPack, (v) => patchInputs(store, (i) => { i.notesLowPack = v; })),
    );
    tr.appendChild(tdM);
    tbody.appendChild(tr);
  }

  {
    const tr = el("tr");
    tr.appendChild(Object.assign(el("td"), { textContent: "E Cool sec" }));
    const tdN = el("td");
    tdN.appendChild(
      numberInput(inputs.nomCool, (v) => patchInputs(store, (i) => { i.nomCool = v ?? 0; })),
    );
    tr.appendChild(tdN);
    const tdFail = el("td");
    tdFail.appendChild(
      numberInput(inputs.failLowCool, (v) => patchInputs(store, (i) => { i.failLowCool = v ?? 0; })),
    );
    tr.appendChild(tdFail);
    tr.appendChild(el("td"));
    const tdM = el("td");
    tdM.style.display = "flex";
    tdM.style.flexDirection = "column";
    tdM.style.gap = "4px";
    tdM.appendChild(
      textInput(inputs.defectLowCool, (v) => patchInputs(store, (i) => { i.defectLowCool = v; })),
    );
    tdM.appendChild(
      textInput(inputs.notesLowCool, (v) => patchInputs(store, (i) => { i.notesLowCool = v; })),
    );
    tr.appendChild(tdM);
    tbody.appendChild(tr);
  }

  tbl.appendChild(tbody);
  panel.appendChild(tbl);

  const tb = el("div", "toolbar no-print");
  const gen = el("button", "primary");
  gen.type = "button";
  gen.textContent = "Generate DOE Boundaries";
  gen.addEventListener("click", () => {
    const cur = store.getState().studies.cosmeticDoe.inputs;
    const out = computeCosmeticDoeV11(cur);
    store.patch((d) => {
      d.studies.cosmeticDoe.outputs = out;
    });
    rerender();
  });
  tb.appendChild(gen);

  const csv = el("button", "secondary");
  csv.type = "button";
  csv.textContent = "Download CSV";
  csv.addEventListener("click", () => {
    const st = store.getState().studies.cosmeticDoe;
    if (!st.outputs) {
      alert("Generate DOE boundaries first.");
      return;
    }
    const blob = new Blob([buildCosmeticDoeCsv(st.inputs, st.outputs)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Cosmetic_DOE_Window.csv";
    a.click();
    URL.revokeObjectURL(url);
  });
  tb.appendChild(csv);
  panel.appendChild(tb);

  if (outputs?.packWindowError) {
    const err = el("div", "bad");
    err.textContent = outputs.packWindowError;
    panel.appendChild(err);
  }

  wrap.appendChild(panel);

  if (outputs) {
    const outPanel = el("section", "panel");
    const h2 = el("h2");
    h2.textContent = "DOE outputs (−1 / 0 / +1)";
    outPanel.appendChild(h2);
    const ot = el("table", "data");
    const othead = el("thead");
    const ohr = el("tr");
    for (const t of ["Factor", "Low (−1)", "Nominal (0)", "High (+1)"]) {
      const th = el("th");
      th.textContent = t;
      ohr.appendChild(th);
    }
    othead.appendChild(ohr);
    ot.appendChild(othead);
    const ob = el("tbody");
    const orow = (
      name: string,
      low: number,
      nom: number,
      high: number,
      shift: boolean,
    ) => {
      const tr = el("tr");
      if (shift) tr.classList.add("shift");
      tr.appendChild(Object.assign(el("td"), { textContent: name }));
      for (const v of [low, nom, high]) {
        const c = el("td");
        c.textContent = String(v);
        tr.appendChild(c);
      }
      ob.appendChild(tr);
    };
    orow("A Mold °F", outputs.doeLowMold, outputs.sciNomMold, outputs.doeHighMold, false);
    orow("B Melt °F", outputs.doeLowMelt, outputs.sciNomMelt, outputs.doeHighMelt, false);
    orow("C Fill in/sec", outputs.doeLowFill, outputs.sciNomFill, outputs.doeHighFill, outputs.shiftFlags.fill);
    orow("D Pack psi", outputs.doeLowPack, outputs.sciNomPack, outputs.doeHighPack, outputs.shiftFlags.pack);
    orow("E Cool sec", outputs.doeLowCool, outputs.sciNomCool, outputs.doeHighCool, outputs.shiftFlags.cool);
    ot.appendChild(ob);
    outPanel.appendChild(ot);
    const logicNotes = el("div", "hint");
    logicNotes.id = "logicNotes";
    if (outputs.shiftFlags.fill || outputs.shiftFlags.pack || outputs.shiftFlags.cool) {
      logicNotes.textContent =
        "Shifted nominal vs scientific nominal: fill/pack exceed 2% threshold, or cool differs (legacy rules).";
    }
    outPanel.appendChild(logicNotes);
    const rob = el("div");
    rob.className =
      outputs.robustness.tier === "robust"
        ? "robust"
        : outputs.robustness.tier === "marginal"
          ? "marginal"
          : outputs.robustness.tier === "fragile"
            ? "fragile"
            : "";
    rob.innerHTML =
      outputs.robustness.messageHtml ||
      `Pack robustness: spread ${outputs.robustness.spreadPsi} psi (${outputs.robustness.percentOfNominal.toFixed(1)}% of nominal).`;
    outPanel.appendChild(rob);
    wrap.appendChild(outPanel);
  }

  root.appendChild(wrap);
}
