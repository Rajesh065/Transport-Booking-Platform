"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface RuleRow {
  key: string;
  value: string;
  description: string;
}

export function OwnerRulesClient({ initialRules }: { initialRules: RuleRow[] }) {
  const [rules, setRules] = useState<RuleRow[]>(initialRules);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const router = useRouter();

  async function saveRule(key: string, valueStr: string) {
    setSavingKey(key);
    setMsg(null);
    const num = Number(valueStr);
    const res = await fetch("/api/admin/rules", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value: num }),
    });
    if (res.ok) {
      setMsg(`Updated ${key} to ${num}%`);
      router.refresh();
    } else {
      const data = await res.json();
      setMsg(data.error ?? "Failed to update rule");
    }
    setSavingKey(null);
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#0F2942]">Global Tariff &amp; Commission Rules</h2>
          <p className="text-xs text-slate-500">
            Server-enforced tax, cancellation fee, discount cap, and dispatcher commission rules
          </p>
        </div>
        {msg && <span className="text-xs font-mono text-[#0D9488]">{msg}</span>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rules.map((r) => (
          <div key={r.key} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-xs font-bold text-[#0F2942]">{r.key}</div>
              <div className="text-xs text-slate-500 mt-0.5">{r.description}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="number"
                step="0.5"
                value={r.value}
                onChange={(e) =>
                  setRules((prev) =>
                    prev.map((item) =>
                      item.key === r.key ? { ...item, value: e.target.value } : item
                    )
                  )
                }
                className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm font-mono tabular-nums bg-white"
              />
              <button
                type="button"
                disabled={savingKey === r.key}
                onClick={() => saveRule(r.key, r.value)}
                className="px-3 py-1.5 rounded-lg bg-[#0D9488] text-white text-xs font-medium hover:bg-[#0F766E] disabled:opacity-60"
              >
                {savingKey === r.key ? "..." : "Save"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
