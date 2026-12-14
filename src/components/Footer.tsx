"use client";

import Link from "next/link";
import { Linkedin, Instagram } from "@/components/BrandIcons";

export default function Footer() {
  return (
    <footer className="py-12 border-t border-slate-200/20 dark:border-white/5 bg-slate-100/30 dark:bg-[#07070A]/50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
        {/* Brand */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <span className="font-heading font-extrabold text-lg text-slate-800 dark:text-slate-200">
            Siva Premchand Reddy G.
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium font-sans">
            Salesforce Developer & Administrator
          </span>
        </div>

        {/* Quote */}
        <p className="text-xs text-slate-500 dark:text-slate-400 italic text-center max-w-xs md:max-w-none">
          &ldquo;Growth comes from consistency, not comfort.&rdquo;
        </p>

        {/* Footer actions */}
        <div className="flex flex-col items-center md:items-end gap-3.5">
          <div className="flex gap-4">
            <a
              href="https://www.linkedin.com/in/siva-premchand-reddy-goluguri-b534621ba"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-violet-500 dark:text-slate-400 dark:hover:text-violet-400 transition-colors"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href="https://www.instagram.com/premchandreddy_?igsh=MXBicWdrc3NkeGRpYg=="
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-pink-500 dark:text-slate-400 dark:hover:text-pink-400 transition-colors"
              aria-label="Instagram"
            >
              <Instagram className="w-4 h-4" />
            </a>
          </div>
          <span className="text-[10px] font-semibold text-slate-450 dark:text-slate-500 tracking-wider">
            &copy; {new Date().getFullYear()} Prem.dev. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
