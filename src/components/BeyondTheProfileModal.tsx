"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { BEYOND_CHAPTERS, INTRO_VOICE_OVER, SceneHotspot } from "./beyond/storyData";
import type { ProjectedHotspot, StageId } from "./beyond/BeyondCanvas3D";
import { beyondAudio } from "./beyond/ambientAudio";

const BeyondCanvas3D = dynamic(() => import("./beyond/BeyondCanvas3D"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-[#050812] flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-cyan-400/30 border-t-cyan-400 animate-spin" />
    </div>
  ),
});

interface BeyondTheProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INTRO_SUBTITLE = "A Glimpse Into My World.";

export default function BeyondTheProfileModal({
  isOpen,
  onClose,
}: BeyondTheProfileModalProps) {
  const [stage, setStage] = useState<StageId>("intro");
  const [activeHotspot, setActiveHotspot] = useState<SceneHotspot | null>(null);
  const [projectedHotspots, setProjectedHotspots] = useState<ProjectedHotspot[]>([]);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(() => beyondAudio.isEnabled());
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const touchStartXRef = useRef<number | null>(null);
  const lastProjectionRef = useRef<string>("");

  const currentChapterIndex = useMemo(() => {
    if (stage === "intro") return -1;
    return BEYOND_CHAPTERS.findIndex((c) => c.id === stage);
  }, [stage]);

  const currentChapter = currentChapterIndex >= 0 ? BEYOND_CHAPTERS[currentChapterIndex] : null;

  useEffect(() => {
    if (!isOpen) return;
    const updateMedia = () => {
      setIsMobile((window.innerWidth || 1024) < 768);
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    };
    updateMedia();
    window.addEventListener("resize", updateMedia);
    return () => window.removeEventListener("resize", updateMedia);
  }, [isOpen]);

  // Lock body scroll & restore exact homepage scroll position on close
  useEffect(() => {
    if (!isOpen) return;
    const savedScrollY = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    setStage("intro");
    setActiveHotspot(null);
    setAudioEnabled(beyondAudio.isEnabled());

    return () => {
      document.body.style.overflow = prevOverflow;
      window.scrollTo({ top: savedScrollY, behavior: "instant" as ScrollBehavior });
    };
  }, [isOpen]);

  // Sync music mood & gentle voice-over whenever chapter changes, and wait for Intro speech to finish
  useEffect(() => {
    if (!isOpen) return;

    if (stage !== "intro") {
      if (!audioEnabled) return;
      beyondAudio.setMood(stage);
      const chap = BEYOND_CHAPTERS.find((c) => c.id === stage);
      const timer = setTimeout(() => {
        if (chap) beyondAudio.speak(chap.voiceOver);
      }, 450);
      return () => clearTimeout(timer);
    }

    // Intro stage: coordinate minimum 5.8s title choreography + full INTRO_VOICE_OVER completion
    let minDurationPassed = false;
    let voiceFinished = !audioEnabled;
    let advanced = false;

    const tryAdvance = () => {
      if (advanced) return;
      if (minDurationPassed && voiceFinished) {
        advanced = true;
        setStage("roots");
      }
    };

    const minTimer = setTimeout(
      () => {
        minDurationPassed = true;
        tryAdvance();
      },
      reducedMotion ? 2600 : 5800
    );

    const maxCeilingTimer = setTimeout(() => {
      if (!advanced) {
        advanced = true;
        setStage("roots");
      }
    }, 11500);

    if (audioEnabled) {
      beyondAudio.setMood("intro");
      beyondAudio.speak(INTRO_VOICE_OVER, () => {
        setTimeout(() => {
          voiceFinished = true;
          tryAdvance();
        }, 450);
      });
    }

    return () => {
      clearTimeout(minTimer);
      clearTimeout(maxCeilingTimer);
    };
  }, [isOpen, stage, audioEnabled, reducedMotion]);

  const goToStage = useCallback((next: StageId) => {
    setActiveHotspot(null);
    beyondAudio.stopSpeech();
    setStage(next);
  }, []);

  const goNext = useCallback(() => {
    if (stage === "intro") {
      goToStage("roots");
      return;
    }
    if (currentChapterIndex >= 0 && currentChapterIndex < BEYOND_CHAPTERS.length - 1) {
      goToStage(BEYOND_CHAPTERS[currentChapterIndex + 1].id);
    }
  }, [stage, currentChapterIndex, goToStage]);

  const goPrev = useCallback(() => {
    if (currentChapterIndex > 0) {
      goToStage(BEYOND_CHAPTERS[currentChapterIndex - 1].id);
    }
  }, [currentChapterIndex, goToStage]);

  const handleClose = useCallback(() => {
    beyondAudio.dispose();
    setAudioEnabled(false);
    onClose();
  }, [onClose]);

  const toggleAudio = useCallback(() => {
    if (audioEnabled) {
      beyondAudio.mute();
      setAudioEnabled(false);
    } else {
      const started = beyondAudio.start(stage);
      setAudioEnabled(started);
      if (started) {
        const script =
          stage === "intro"
            ? INTRO_VOICE_OVER
            : BEYOND_CHAPTERS.find((c) => c.id === stage)?.voiceOver || "";
        if (script) beyondAudio.speak(script);
      }
    }
  }, [audioEnabled, stage]);

  const handleReplay = useCallback(() => {
    setActiveHotspot(null);
    beyondAudio.stopSpeech();
    setStage("intro");
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose, goNext, goPrev]);

  const handleHotspotProjection = useCallback((items: ProjectedHotspot[]) => {
    const sig = items.map((i) => `${i.id}:${i.xPct.toFixed(1)},${i.yPct.toFixed(1)},${i.visible}`).join("|");
    if (sig !== lastProjectionRef.current) {
      lastProjectionRef.current = sig;
      setProjectedHotspots(items);
    }
  }, []);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        data-testid="beyond-the-profile-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.45 }}
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null || !e.changedTouches[0]) return;
          const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
          touchStartXRef.current = null;
          if (Math.abs(deltaX) > 65) {
            if (deltaX < 0) goNext();
            else goPrev();
          }
        }}
        className="fixed inset-0 z-[70] bg-[#050812] text-slate-100 overflow-hidden select-none"
        role="dialog"
        aria-modal="true"
        aria-label="Beyond the Profile Interactive 3D Experience"
      >
        {/* Photo-Driven 2.5D Depth + Volumetric Cinema VFX Engine */}
        <BeyondCanvas3D
          stage={stage}
          activeHotspot={activeHotspot}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          onHotspotPositionsUpdate={handleHotspotProjection}
        />

        {/* Cinema Letterbox Framing + Soft Documentary Vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-3 sm:h-5 bg-black/80 pointer-events-none z-10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-3 sm:h-5 bg-black/85 pointer-events-none z-10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#040711]/95 via-transparent to-[#040711]/65"
        />

        {/* TOP BAR */}
        <header className="relative z-20 flex items-center justify-between px-4 sm:px-8 pt-6 pb-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-testid="beyond-back-btn"
              onClick={handleClose}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-950/75 hover:bg-slate-900/95 backdrop-blur-md border border-cyan-400/30 text-xs font-semibold text-slate-100 shadow-lg transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
              <span>Back to Portfolio</span>
            </button>

            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-heading tracking-[0.2em] uppercase text-cyan-200/85 drop-shadow">
              <Sparkles className="w-3 h-3 text-cyan-300" />
              Beyond the Profile
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Music & Voice-Over Control */}
            <button
              type="button"
              data-testid="beyond-audio-btn"
              onClick={toggleAudio}
              aria-label={audioEnabled ? "Mute soundtrack and voice-over" : "Enable soundtrack and voice-over"}
              title={audioEnabled ? "Mute Music & Voice" : "Play Music & Voice"}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full backdrop-blur-md border text-xs font-semibold transition-all cursor-pointer shadow-lg ${
                audioEnabled
                  ? "bg-cyan-500/25 border-cyan-300/60 text-cyan-100"
                  : "bg-slate-950/75 hover:bg-slate-900/90 border-white/15 text-slate-300"
              }`}
            >
              {audioEnabled ? <Volume2 className="w-3.5 h-3.5 text-cyan-300" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{audioEnabled ? "Sound & Voice On" : "Sound Off"}</span>
            </button>

            {stage !== "intro" && (
              <button
                type="button"
                data-testid="beyond-replay-btn"
                onClick={handleReplay}
                aria-label="Replay experience"
                title="Replay Experience"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-950/75 hover:bg-slate-900/95 backdrop-blur-md border border-white/15 text-xs font-semibold text-slate-200 transition-all cursor-pointer shadow-lg"
              >
                <RotateCcw className="w-3.5 h-3.5 text-violet-300" />
                <span className="hidden sm:inline">Replay</span>
              </button>
            )}
          </div>
        </header>

        {/* CINEMATIC OPENING SEQUENCE */}
        <AnimatePresence>
          {stage === "intro" && (
            <motion.div
              key="beyond-intro-sequence"
              data-testid="beyond-intro-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.03 }}
              transition={{ duration: 0.7 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
            >
              <motion.p
                initial={{ opacity: 0, letterSpacing: "0.4em" }}
                animate={{ opacity: 0.9, letterSpacing: "0.32em" }}
                transition={{ duration: 1.2, delay: 0.35 }}
                className="text-[11px] sm:text-xs font-heading uppercase text-cyan-300 mb-4"
              >
                Siva Premchand Reddy • Documentary Chapter
              </motion.p>

              <div className="overflow-hidden">
                <motion.h2
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 1.0, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
                  className="text-3xl sm:text-5xl md:text-6xl font-extrabold font-heading tracking-tight bg-gradient-to-r from-white via-cyan-200 to-blue-400 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(34,211,238,0.28)]"
                >
                  BEYOND THE PROFILE
                </motion.h2>
              </div>

              <p className="mt-4 text-sm sm:text-lg text-slate-300 font-body tracking-wide flex flex-wrap justify-center">
                {INTRO_SUBTITLE.split("").map((ch, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.25,
                      delay: reducedMotion ? 0.2 : 1.55 + idx * 0.04,
                    }}
                    className={ch === " " ? "w-1.5" : ""}
                  >
                    {ch === " " ? "\u00A0" : ch}
                  </motion.span>
                ))}
              </p>

              <motion.button
                type="button"
                data-testid="beyond-skip-intro"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.85, duration: 0.5 }}
                onClick={() => goToStage("roots")}
                className="pointer-events-auto mt-10 px-5 py-2.5 rounded-full bg-slate-900/80 hover:bg-slate-800/95 backdrop-blur-md border border-cyan-400/40 text-xs font-heading font-semibold text-cyan-200 shadow-lg shadow-cyan-500/20 hover:scale-105 transition-all cursor-pointer"
              >
                Skip Intro →
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* INTERACTIVE PHOTO LANDMARK HOTSPOTS */}
        {currentChapter && (
          <div className="absolute inset-0 z-10 pointer-events-none">
            {currentChapter.hotspots.map((hs) => {
              const proj = projectedHotspots.find((p) => p.id === hs.id);
              const isSelected = activeHotspot?.id === hs.id;
              if (!proj || !proj.visible) return null;

              return (
                <button
                  key={hs.id}
                  type="button"
                  data-testid={`beyond-hotspot-${hs.id}`}
                  onClick={() => setActiveHotspot(isSelected ? null : hs)}
                  style={{
                    left: `${proj.xPct}%`,
                    top: `${isMobile ? Math.min(54, proj.yPct) : proj.yPct}%`,
                  }}
                  className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full backdrop-blur-md border text-[10px] sm:text-[11px] font-heading font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer shadow-lg ${
                    isSelected
                      ? "bg-cyan-500/30 border-cyan-300 text-white scale-105 shadow-cyan-500/35"
                      : "bg-slate-950/75 hover:bg-slate-900/95 border-cyan-400/45 text-cyan-100 hover:scale-105"
                  }`}
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-300" />
                  </span>
                  <span>{hs.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* SELECTED DISCOVERY CARD */}
        <AnimatePresence>
          {activeHotspot && (
            <motion.div
              key={activeHotspot.id}
              data-testid="beyond-discovery-card"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.28 }}
              className="fixed right-4 left-4 sm:left-auto sm:right-8 bottom-40 sm:bottom-32 z-30 sm:w-80 p-4 rounded-2xl bg-slate-950/88 backdrop-blur-xl border border-cyan-400/40 shadow-2xl shadow-cyan-500/20"
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-heading font-bold uppercase tracking-widest text-cyan-300">
                  {activeHotspot.tag}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveHotspot(null)}
                  aria-label="Close discovery card"
                  className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <h4 className="font-heading text-sm font-bold text-white mb-1.5">
                {activeHotspot.title}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed mb-2.5">
                {activeHotspot.description}
              </p>
              <div className="text-[11px] font-medium text-cyan-200/90 pt-2 border-t border-white/10">
                {activeHotspot.detail}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* CHAPTER NARRATIVE OVERLAY + BOTTOM NAVIGATION */}
        {currentChapter && (
          <footer className="absolute inset-x-0 bottom-0 z-20 px-4 sm:px-8 pb-6 pt-16 bg-gradient-to-t from-[#040711]/95 via-[#040711]/75 to-transparent pointer-events-none flex flex-col gap-3.5">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentChapter.id}
                data-testid={`beyond-chapter-${currentChapter.id}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-xl"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[10px] font-heading font-bold tracking-[0.22em] uppercase text-cyan-300">
                    {currentChapter.code}
                  </span>
                  <span className="w-6 h-px bg-cyan-400/50" />
                  <span className="text-xs font-medium text-slate-200">
                    {currentChapter.subtitle}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-4xl font-extrabold font-heading tracking-tight text-white drop-shadow">
                  {currentChapter.title}
                </h3>

                <p className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed max-w-lg drop-shadow">
                  {currentChapter.narrative}
                </p>

                {currentChapter.quote && (
                  <p className="mt-2 text-xs sm:text-sm font-heading font-semibold bg-gradient-to-r from-cyan-300 via-blue-300 to-violet-300 bg-clip-text text-transparent">
                    &ldquo;{currentChapter.quote}&rdquo;
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Scene Navigation Bar */}
            <div className="pointer-events-auto flex items-center justify-between gap-3 pt-2 border-t border-white/15">
              <button
                type="button"
                data-testid="beyond-prev-btn"
                onClick={goPrev}
                disabled={currentChapterIndex === 0}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-heading font-semibold border transition-all ${
                  currentChapterIndex === 0
                    ? "bg-slate-900/50 border-white/5 text-slate-600 cursor-not-allowed"
                    : "bg-slate-900/80 hover:bg-slate-800 border-white/20 text-slate-100 cursor-pointer"
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-2" aria-label="Chapter progress">
                {BEYOND_CHAPTERS.map((chap, idx) => {
                  const isCurrent = chap.id === currentChapter.id;
                  return (
                    <button
                      key={chap.id}
                      type="button"
                      data-testid={`beyond-step-${chap.id}`}
                      onClick={() => goToStage(chap.id)}
                      aria-label={`Jump to ${chap.title}`}
                      className="group flex items-center gap-1.5 cursor-pointer py-1"
                    >
                      <span
                        className={`h-2 rounded-full transition-all duration-300 ${
                          isCurrent
                            ? "w-8 bg-gradient-to-r from-cyan-400 to-blue-500 shadow-[0_0_12px_rgba(34,211,238,0.55)]"
                            : idx < currentChapterIndex
                            ? "w-2.5 bg-cyan-500/60 group-hover:bg-cyan-400"
                            : "w-2.5 bg-slate-700 group-hover:bg-slate-500"
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-slate-300 ml-1">
                  <Compass className="w-3 h-3 text-cyan-400" />
                  0{currentChapterIndex + 1} / 0{BEYOND_CHAPTERS.length}
                </span>
              </div>

              {currentChapterIndex < BEYOND_CHAPTERS.length - 1 ? (
                <button
                  type="button"
                  data-testid="beyond-next-btn"
                  onClick={goNext}
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full text-xs font-heading font-bold bg-gradient-to-r from-blue-600 via-cyan-500 to-sky-400 hover:from-blue-500 hover:to-cyan-300 text-white shadow-lg shadow-cyan-500/25 cursor-pointer transition-all"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="beyond-finish-btn"
                  onClick={handleClose}
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full text-xs font-heading font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25 cursor-pointer transition-all"
                >
                  <span>Back to Portfolio</span>
                  <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                </button>
              )}
            </div>
          </footer>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
