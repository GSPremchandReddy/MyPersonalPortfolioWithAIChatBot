"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Compass, Download, Sparkles, Zap } from "lucide-react";
import RecruiterModeModal from "@/components/RecruiterModeModal";
import { beyondAudio } from "@/components/beyond/ambientAudio";
import { INTRO_VOICE_OVER } from "@/components/beyond/storyData";

const BeyondTheProfileModal = dynamic(() => import("@/components/BeyondTheProfileModal"), {
  ssr: false,
});

const roles = [
  "Salesforce Developer",
  "Service Cloud & Omni-Channel Engineer",
  "Lightning Web Components (LWC) Specialist",
  "Omnistudio Developer",
  "Salesforce Administrator",
  "FSL Solutions Builder"
];

export default function Hero() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRecruiterModeOpen, setIsRecruiterModeOpen] = useState(false);
  const [isBeyondOpen, setIsBeyondOpen] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    const currentRole = roles[roleIndex];
    
    const tick = () => {
      if (!isDeleting) {
        setDisplayedText(currentRole.substring(0, displayedText.length + 1));
        if (displayedText === currentRole) {
          timer = setTimeout(() => setIsDeleting(true), 2000);
        } else {
          timer = setTimeout(tick, 100);
        }
      } else {
        setDisplayedText(currentRole.substring(0, displayedText.length - 1));
        if (displayedText === "") {
          setIsDeleting(false);
          setRoleIndex((prev) => (prev + 1) % roles.length);
          timer = setTimeout(tick, 300);
        } else {
          timer = setTimeout(tick, 50);
        }
      }
    };

    timer = setTimeout(tick, 100);
    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, roleIndex]);

  const handleScroll = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -80;
      const y = el.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center pt-24 pb-12 overflow-hidden mesh-bg"
    >
      <div className="grid-overlay" />

      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/4 left-1/10 w-72 h-72 rounded-full bg-violet-500/10 dark:bg-violet-600/10 blur-3xl animate-pulse-slow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 rounded-full bg-cyan-500/10 dark:bg-cyan-600/10 blur-3xl animate-pulse-slow pointer-events-none" style={{ animationDelay: "2s" }} />

      <div className="max-w-7xl mx-auto px-6 md:px-12 z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Text Content */}
        <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center self-center lg:self-start gap-2 px-4 py-1.5 rounded-full glass-panel text-xs font-semibold text-violet-600 dark:text-violet-400 mb-6 border border-violet-500/20 shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            Available for New Opportunities
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight font-heading"
          >
            Hi, I am <br className="sm:hidden" />
            <span className="bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-400 bg-clip-text text-transparent drop-shadow-sm">
              Siva Premchand Reddy
            </span>
          </motion.h1>

          {/* Typewriter Subheading */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="h-16 flex items-center justify-center lg:justify-start mt-4"
          >
            <p className="text-xl sm:text-2xl font-semibold text-slate-700 dark:text-slate-200">
              I am a{" "}
              <span className="text-violet-600 dark:text-violet-400 border-r-2 border-violet-600 dark:border-violet-400 pr-1 animate-pulse">
                {displayedText}
              </span>
            </p>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed font-sans"
          >
            Salesforce Developer at IDEEO (Ex-Tech Mahindra) specializing in Lightning Web Components (LWC), Apex, OmniStudio, Service Cloud Omni-Channel, and SLA Stabilization. Committed to clean code, modular architecture, and turning complex logic into seamless experiences.
          </motion.p>

          {/* Core Mindset / Quote */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-6 p-4 rounded-2xl glass-card max-w-lg mx-auto lg:mx-0 border-l-4 border-l-violet-600 italic text-sm text-slate-600 dark:text-slate-300"
          >
            &ldquo;Growth comes from consistency, not comfort.&rdquo;
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-8 flex flex-col sm:flex-row flex-wrap gap-4 items-center justify-center lg:justify-start"
          >
            <button
              onClick={() => setIsRecruiterModeOpen(true)}
              className="w-full sm:w-auto px-8 py-4 rounded-full font-heading text-sm font-bold bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 hover:from-violet-700 hover:to-cyan-600 text-white shadow-xl shadow-violet-500/30 hover:shadow-violet-500/45 hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/50 relative overflow-hidden group"
            >
              <span className="absolute inset-0 bg-white/20 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity" />
              <Zap className="w-4 h-4 fill-current text-cyan-300 animate-bounce" />
              <span>Recruiter Mode (5 Min)</span>
              <Sparkles className="w-4 h-4 text-violet-200" />
            </button>

            <button
              type="button"
              data-testid="beyond-the-profile-cta"
              onClick={() => {
                // Unlock Web Audio & Voice-Over directly inside the user's click gesture
                beyondAudio.start("intro");
                beyondAudio.speak(INTRO_VOICE_OVER);
                setIsBeyondOpen(true);
              }}
              className="w-full sm:w-auto px-8 py-4 rounded-full font-heading text-sm font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-500 hover:from-blue-700 hover:to-cyan-600 text-white shadow-xl shadow-cyan-500/25 hover:shadow-cyan-500/45 hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400/50 relative overflow-hidden group"
            >
              <span className="absolute inset-0 bg-white/20 animate-pulse opacity-0 group-hover:opacity-100 transition-opacity" />
              <Compass
                className="w-4 h-4 text-cyan-200 animate-spin"
                style={{ animationDuration: "10s" }}
              />
              <span>Beyond the Profile</span>
            </button>

            <button
              onClick={() => handleScroll("projects")}
              className="w-full sm:w-auto px-8 py-4 rounded-full font-heading text-sm font-semibold glass-panel border border-slate-300/40 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5 text-slate-800 dark:text-slate-200 shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            >
              View My Work
              <ArrowRight className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => handleScroll("resume")}
              className="w-full sm:w-auto px-8 py-4 rounded-full font-heading text-sm font-semibold glass-panel border border-slate-300/30 dark:border-white/10 hover:bg-slate-100/50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-500/30"
            >
              Get Resume
              <Download className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        {/* Profile Image with 3D Float Visual */}
        <div className="lg:col-span-5 flex justify-center items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, type: "spring", bounce: 0.25 }}
            className="relative w-72 h-72 sm:w-80 sm:h-80 md:w-96 md:h-96"
          >
            {/* Ambient Background Glow */}
            <div className="absolute -inset-4 bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-400 rounded-full blur-2xl opacity-40 animate-pulse-slow" />

            {/* Glowing Border Rings */}
            <div className="absolute inset-0 rounded-full border border-violet-500/30 animate-spin" style={{ animationDuration: "12s" }} />
            <div className="absolute inset-2 rounded-full border border-dashed border-cyan-400/30 animate-spin" style={{ animationDuration: "18s", animationDirection: "reverse" }} />

            {/* Image Container with Glass-border */}
            <div className="absolute inset-4 rounded-full overflow-hidden border-4 border-white/10 dark:border-white/5 shadow-2xl glass-card flex items-center justify-center">
              <Image
                src="/assets/images/1000493349.jpg"
                alt="Siva Premchand Reddy"
                fill
                priority
                className="object-cover object-center scale-105 hover:scale-110 transition-transform duration-700"
                sizes="(max-width: 768px) 288px, (max-width: 1200px) 320px, 384px"
              />
            </div>

            {/* Float badges */}
            <motion.div
              className="absolute -top-2 -right-2 glass-panel p-3.5 rounded-2xl shadow-lg border border-white/20 flex items-center justify-center"
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="text-xl">💻</span>
            </motion.div>

            <motion.div
              className="absolute -bottom-2 -left-2 glass-panel p-3 rounded-2xl shadow-lg border border-white/20 flex flex-col items-center justify-center text-center"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            >
              <span className="font-heading text-sm font-bold text-slate-800 dark:text-white">3+ Years</span>
              <span className="text-[9px] text-slate-500 dark:text-slate-400 font-semibold tracking-wider">EXPERIENCE</span>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Recruiter Mode Guided Experience Modal */}
      <RecruiterModeModal
        isOpen={isRecruiterModeOpen}
        onClose={() => setIsRecruiterModeOpen(false)}
      />

      {/* Lazy-Loaded Full-Screen 3D Documentary Journey */}
      {isBeyondOpen && (
        <BeyondTheProfileModal
          isOpen={isBeyondOpen}
          onClose={() => {
            beyondAudio.dispose();
            setIsBeyondOpen(false);
          }}
        />
      )}
    </section>
  );
}
