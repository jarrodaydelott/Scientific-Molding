import type { TabId } from "../types/project.js";
import type { UiContext } from "../ui/context.js";
import { renderStartTab } from "../ui/tabs/startTab.js";
import { renderViscosityTab } from "../ui/tabs/viscosityTab.js";
import { renderCavityBalanceTab } from "../ui/tabs/cavityBalanceTab.js";
import { renderGateFreezeTab } from "../ui/tabs/gateFreezeTab.js";
import { renderPressureDropTab } from "../ui/tabs/pressureDropTab.js";
import { renderCosmeticDoeTab } from "../ui/tabs/cosmeticDoeTab.js";
import { renderSummaryTab } from "../ui/tabs/summaryTab.js";

export interface TabDescriptor {
  id: TabId;
  label: string;
  render: (root: HTMLElement, ctx: UiContext) => void;
}

/** Extension point: add a study folder + one line here. */
export const TAB_REGISTRY: TabDescriptor[] = [
  { id: "start", label: "Start", render: renderStartTab },
  { id: "viscosity", label: "Viscosity & linearity", render: renderViscosityTab },
  { id: "cavityBalance", label: "Cavity balance", render: renderCavityBalanceTab },
  { id: "gateFreeze", label: "Gate freeze", render: renderGateFreezeTab },
  { id: "pressureDrop", label: "Pressure drop", render: renderPressureDropTab },
  { id: "cosmeticDoe", label: "Cosmetic / DOE", render: renderCosmeticDoeTab },
  { id: "summary", label: "Summary", render: renderSummaryTab },
];
