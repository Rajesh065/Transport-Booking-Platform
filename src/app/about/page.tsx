import React from "react";
import { Bus, ShieldCheck, Globe2, Clock } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 space-y-12">
      <div className="max-w-3xl space-y-4">
        <span className="text-xs font-mono uppercase tracking-wider text-[#0D9488] font-semibold">
          About Meridian Transit
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0F2942]">
          Precision Transit Operations &amp; Charter Mobility
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">
          Meridian Transit connects regional mobility hubs, motorcoach operators, and
          enterprise travel teams on a unified, auditable dispatch and booking platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Bus, title: "Modern Motorcoach Fleet", desc: "Prevost, MCI Executive, and Sprinter units maintained on strict hub cycles." },
          { icon: Clock, title: "98.4% On-Time Velocity", desc: "Real-time terminal check-ins and corridor-level dispatch oversight." },
          { icon: ShieldCheck, title: "Server-Verified Tariffs", desc: "Every seat fare, charter quote, discount cap, and commission is verified server-side." },
          { icon: Globe2, title: "Regional Hub Network", desc: "Coordinated intercity corridors across New York, Boston, Washington DC, and Chicago." },
        ].map((item) => (
          <div key={item.title} className="p-6 rounded-xl bg-white border border-slate-200">
            <item.icon className="w-6 h-6 text-[#0D9488] mb-3" />
            <h2 className="font-semibold text-[#0F2942]">{item.title}</h2>
            <p className="text-sm text-slate-600 mt-2">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
