"use client";

import React, { useEffect, useState } from "react";
import { TICKET_CATEGORIES } from "@/lib/constants";

interface TicketRow {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  status: string;
  description: string;
}

export default function SupportCenterPage() {
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<string>("REFUND");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function loadTickets() {
    const res = await fetch("/api/tickets");
    if (res.ok) {
      const data = await res.json();
      setTickets(data.tickets ?? []);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, category, description, priority: "MEDIUM" }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Support ticket ${data.ticket.ticketNumber} submitted.`);
      setSubject("");
      setDescription("");
      loadTickets();
    } else {
      setMsg(data.error ?? "Please sign in to submit a support ticket.");
    }
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2942]">Support Center</h1>
        <p className="text-sm text-slate-600">
          Submit refund, delay, or charter assistance tickets directly to Transit Ops.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="font-bold text-[#0F2942]">New Support Request</h2>
          {msg && (
            <div className="p-3 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs">
              {msg}
            </div>
          )}
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject (e.g. Refund request for cancelled trip)"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white font-mono"
          >
            {TICKET_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your issue..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#0D9488] text-white text-sm font-medium hover:bg-[#0F766E]"
          >
            Submit Ticket
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-bold text-[#0F2942]">Your Support Tickets</h2>
          {tickets.length === 0 ? (
            <p className="text-sm text-slate-500">No tickets found.</p>
          ) : (
            tickets.map((t) => (
              <div key={t.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-[#0F2942]">{t.ticketNumber}</span>
                  <span className="text-[#0D9488]">{t.status}</span>
                </div>
                <div className="font-semibold text-sm mt-1">{t.subject}</div>
                <p className="text-xs text-slate-600 mt-1">{t.description}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
