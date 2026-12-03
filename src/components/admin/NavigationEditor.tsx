"use client";
import { useState } from "react";
import { parseNavigation, type NavItem } from "@/components/navigation";

export function NavigationEditor({ initial }: { initial: NavItem[] }) {
  const [items, setItems] = useState(initial);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const field = "min-w-0 w-full rounded border border-sga-red/40 p-2";
  const button = "rounded border border-sga-red px-3 py-2 font-semibold";
  function update(i: number, patch: Partial<NavItem>) {
    setItems(old => old.map((item, index) => index === i ? { ...item, ...patch } : item));
  }
  async function save() {
    const valid = parseNavigation(items);
    if (!valid) { setMessage("Enter a label and valid link for each item, or add children to a dropdown."); return; }
    setSaving(true); setMessage("");
    try {
      const data = new FormData();
      data.set("section", "navigation");
      data.set("navigation", JSON.stringify(valid));
      const response = await fetch("/api/admin/content", { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(await response.text());
      window.location.assign("/it-panel/configuration?saved=navigation#edit-navigation");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save."); }
    finally { setSaving(false); }
  }
  return <article id="edit-navigation" className="border-l-8 border-sga-red p-6 shadow-md">
    <h2 className="text-4xl font-semibold uppercase">Header navigation</h2>
    <p className="mt-3">Edit menu labels and destinations. Use /path for internal pages or a complete URL for external pages. Leave a parent link empty for a dropdown-only heading. Removing a parent removes its children.</p>
    <fieldset disabled={saving} className="mt-5 grid gap-4">
      {items.map((item, i) => <div key={i} className="grid gap-3 rounded border border-sga-red/25 p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <label>Menu text<input className={field} value={item.label} maxLength={120} onChange={e => update(i, { label: e.target.value })} /></label>
          <label>Menu link (optional with children)<input className={field} value={item.href ?? ""} onChange={e => update(i, { href: e.target.value })} /></label>
        </div>
        {(item.items ?? []).map((child, j) => <div key={j} className="ml-4 grid gap-2 border-l-2 border-sga-red/30 pl-3 md:grid-cols-[1fr_1fr_auto]">
          <label>Child text<input className={field} value={child.label} maxLength={120} onChange={e => update(i, { items: item.items?.map((c,k) => k === j ? { ...c, label: e.target.value } : c) })} /></label>
          <label>Child link<input className={field} value={child.href} onChange={e => update(i, { items: item.items?.map((c,k) => k === j ? { ...c, href: e.target.value } : c) })} /></label>
          <button type="button" className={button} onClick={() => update(i, { items: item.items?.filter((_,k) => k !== j) })}>Remove child</button>
        </div>)}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} disabled={(item.items?.length ?? 0) >= 40} onClick={() => update(i, { items: [...(item.items ?? []), { label: "", href: "" }] })}>Add child</button>
          <button type="button" className={button} onClick={() => { if (window.confirm("Remove this menu item and all its children?")) setItems(old => old.filter((_,k) => k !== i)); }}>Remove menu item</button>
        </div>
      </div>)}
      <div className="flex flex-wrap gap-3">
        <button type="button" className={button} disabled={items.length >= 20} onClick={() => setItems(old => [...old, { label: "", href: "" }])}>Add menu item</button>
        <button type="button" className="rounded bg-sga-red px-4 py-2 font-semibold text-white" onClick={save}>{saving ? "Saving…" : "Save navigation"}</button>
      </div>
    </fieldset>
    <p role="status" className="mt-3">{message}</p>
  </article>;
}
