import React from "react";
import Link from "next/link";
import { Bus } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full bg-[#0F2942] text-slate-300 border-t border-slate-800 mt-16">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0D9488] text-white flex items-center justify-center">
              <Bus className="w-4 h-4" />
            </div>
            <span className="font-bold text-white text-lg">Meridian Transit</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Precision intercity seat booking, fleet dispatch orchestration, and
            corporate charter quoting across major North American corridors.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
            Platform
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/solutions" className="hover:text-white transition-colors">
                Transport Modules
              </Link>
            </li>
            <li>
              <Link href="/corridors" className="hover:text-white transition-colors">
                Corridors &amp; Hubs
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-white transition-colors">
                Pricing &amp; Sandbox
              </Link>
            </li>
            <li>
              <Link href="/integrations" className="hover:text-white transition-colors">
                GPS &amp; Payment APIs
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
            Company
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/about" className="hover:text-white transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">
                Contact Dispatch
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-white transition-colors">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/support" className="hover:text-white transition-colors">
                Support Center
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
            Compliance &amp; Legal
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white transition-colors">
                Operations Sign In
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} Meridian Transit Operations. All rights reserved.</span>
          <span className="font-mono">DEMO SANDBOX ENVIRONMENT</span>
        </div>
      </div>
    </footer>
  );
}
