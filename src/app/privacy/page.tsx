import React from "react";

export default function PrivacyPage() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl border border-slate-200 space-y-4">
        <h1 className="text-3xl font-bold text-[#0F2942]">Privacy Policy</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Meridian Transit collects only the operational, passenger, and corporate account
          information required to execute intercity seat reservations, charter quotes, and
          fleet dispatch workflows.
        </p>
        <p className="text-sm text-slate-600 leading-relaxed">
          Passwords are hashed using per-user salted scrypt, and session tokens are stored
          in HTTP-only cookies backed by revocable database session records.
        </p>
      </div>
    </div>
  );
}
