import type { TabId } from "../types/project.js";
import { TAB_REGISTRY } from "../tabs/registry.js";
import type { AppStore } from "../state/store.js";
import { openProjectJson, saveProject, saveProjectAs } from "../io/fileIO.js";
import { el, textInput } from "./forms.js";
import type { UiContext } from "./context.js";

export function mountShell(container: HTMLElement, store: AppStore): void {
  const rerender = () => render();

  const ctx: UiContext = { store, rerender };

  const top = el("header", "app-topbar no-print");
  const title = el("h1");
  title.textContent = "Scientific Molding Workbook";
  top.appendChild(title);

  const nameInput = textInput(
    store.getState().project.name,
    (v) => {
      store.patch((d) => {
        d.project.name = v;
      });
      rerender();
    },
    { className: "project-name" },
  );
  nameInput.setAttribute("aria-label", "Project name");
  top.appendChild(nameInput);

  const dirty = el("span", "dirty-pill");
  dirty.dataset.clean = (!store.isDirty()).toString();
  dirty.textContent = store.isDirty() ? "Unsaved changes" : "Saved";
  top.appendChild(dirty);

  const actions = el("div", "toolbar-actions toolbar no-print");
  const btnOpen = el("button", "secondary");
  btnOpen.type = "button";
  btnOpen.textContent = "Open";
  btnOpen.addEventListener("click", async () => {
    try {
      await openProjectJson(store);
    } catch (e) {
      alert((e as Error).message || String(e));
    }
    rerender();
  });
  const btnSave = el("button", "secondary");
  btnSave.type = "button";
  btnSave.textContent = "Save";
  btnSave.addEventListener("click", async () => {
    try {
      await saveProject(store);
    } catch (e) {
      alert((e as Error).message || String(e));
    }
    rerender();
  });
  const btnSaveAs = el("button", "secondary");
  btnSaveAs.type = "button";
  btnSaveAs.textContent = "Save As…";
  btnSaveAs.addEventListener("click", async () => {
    try {
      await saveProjectAs(store);
    } catch (e) {
      alert((e as Error).message || String(e));
    }
    rerender();
  });
  actions.appendChild(btnOpen);
  actions.appendChild(btnSave);
  actions.appendChild(btnSaveAs);
  top.appendChild(actions);

  const tabs = el("nav", "app-tabs no-print");
  const main = el("main", "app-main");

  function render(): void {
    dirty.dataset.clean = (!store.isDirty()).toString();
    dirty.textContent = store.isDirty() ? "Unsaved changes" : "Saved";
    if (nameInput.value !== store.getState().project.name) {
      nameInput.value = store.getState().project.name;
    }

    tabs.replaceChildren();
    for (const tab of TAB_REGISTRY) {
      const b = el("button");
      b.type = "button";
      b.textContent = tab.label;
      b.dataset.active = (tab.id === store.activeTab).toString();
      b.addEventListener("click", () => {
        store.setActiveTab(tab.id);
        render();
      });
      tabs.appendChild(b);
    }

    main.replaceChildren();
    const tab = TAB_REGISTRY.find((t) => t.id === store.activeTab);
    if (tab) {
      const mount = el("div", "tab-panel");
      mount.dataset.tabId = tab.id as TabId;
      tab.render(mount, ctx);
      main.appendChild(mount);
    }
  }

  container.replaceChildren();
  container.appendChild(top);
  container.appendChild(tabs);
  container.appendChild(main);

  store.subscribe(render);
  render();
}
