import type { AppStore } from "../state/store.js";

export interface UiContext {
  store: AppStore;
  rerender: () => void;
}
