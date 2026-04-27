import { AppStore } from "../state/store.js";
import { mountShell } from "./shell.js";

export function mountApp(root: HTMLElement | null): void {
  if (!root) throw new Error("#app root missing");
  const store = new AppStore();
  window.addEventListener("beforeunload", (e) => {
    if (store.isDirty()) {
      e.preventDefault();
      e.returnValue = "";
    }
  });
  mountShell(root, store);
}
