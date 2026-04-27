/** Small DOM helpers — UI layer only. */

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  attrs?: Record<string, string>,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  }
  if (text != null) node.textContent = text;
  return node;
}

export function textInput(
  value: string,
  onChange: (v: string) => void,
  extra?: Partial<{ id: string; type: string; readonly: boolean; className: string }>,
): HTMLInputElement {
  const input = document.createElement("input");
  input.type = extra?.type ?? "text";
  input.value = value;
  if (extra?.id) input.id = extra.id;
  if (extra?.readonly) input.readOnly = true;
  if (extra?.className) input.className = extra.className;
  input.addEventListener("input", () => onChange(input.value));
  return input;
}

export function numberInput(
  value: number | null,
  onChange: (v: number | null) => void,
): HTMLInputElement {
  const input = document.createElement("input");
  input.type = "number";
  input.step = "any";
  input.value = value == null ? "" : String(value);
  input.addEventListener("input", () => {
    const t = input.value.trim();
    if (t === "") onChange(null);
    else {
      const n = Number(t);
      onChange(Number.isFinite(n) ? n : null);
    }
  });
  return input;
}

export function dateInput(value: string, onChange: (v: string) => void): HTMLInputElement {
  const input = document.createElement("input");
  input.type = "date";
  input.value = value;
  input.addEventListener("change", () => onChange(input.value));
  return input;
}

export function textarea(
  value: string,
  onChange: (v: string) => void,
): HTMLTextAreaElement {
  const ta = document.createElement("textarea");
  ta.value = value;
  ta.addEventListener("input", () => onChange(ta.value));
  return ta;
}
