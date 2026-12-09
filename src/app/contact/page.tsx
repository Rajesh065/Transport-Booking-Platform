import React from "react";
import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <span className="text-xs font-mono uppercase tracking-wider text-[#0D9488] font-semibold">
            Contact Operations
          </span>
          <h1 className="text-3xl font-bold text-[#0F2942]">Get in Touch with Dispatch</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Need a custom multi-coach charter, corporate travel account, or corridor schedule inquiry?
            Our regional dispatch desks operate 24/7.
          </p>
          <div className="space-y-3 pt-2 text-sm text-slate-700">
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#0D9488]" />
              <span className="font-mono">ops@meridiantransit.io</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#0D9488]" />
              <span className="font-mono">+1 (212) 555-0100</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-[#0D9488]" />
              <span>340 W 31st St, Manhattan Penn Central Hub, NYC</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="font-bold text-[#0F2942]">Send an Inquiry</h2>
          <input
            type="text"
            placeholder="Your Name"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
          <input
            type="email"
            placeholder="Work Email"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
          <textarea
            rows={4}
            placeholder="Describe your corridor, group size, or dispatch question..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
          <button
            type="button"
            className="w-full py-2.5 rounded-lg bg-[#0F2942] text-white text-sm font-medium hover:bg-[#1A3B5C]"
          >
            Submit Inquiry
          </button>
        </div>
      </div>
    </div>
  );
}
