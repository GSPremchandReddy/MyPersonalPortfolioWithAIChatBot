"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

type LocomotionMode = "idle" | "walk" | "run";
type RandomAction = "none" | "wave" | "jump" | "flip" | "code" | "curious";

const POSE_URLS = [
  "/assets/images/avatar-idle.png",
  "/assets/images/avatar-wave.png",
  "/assets/images/avatar-run.png",
  "/assets/images/avatar-jump.png",
  "/assets/images/avatar-back.png",
];

const ACTION_POOL: { type: RandomAction; text: string; duration: number }[] = [
  { type: "wave", text: "Hey there! 👋", duration: 2400 },
  { type: "flip", text: "360° 3D Turn! ✨", duration: 1200 },
  { type: "jump", text: "Let's build! 🚀", duration: 1150 },
  { type: "code", text: "Coding LWC & Apex ⚡", duration: 2600 },
  { type: "curious", text: "Exploring my work? ☁️", duration: 2200 },
];

/**
 * Pixar-style 3D Mini-Prem companion using 5 pre-keyed multi-angle 3D poses
 * (idle, wave, run, jump, back) for true 360° 3D turnaround, 2D screen chasing,
 * 3D floor pedestal ring, and orbiting depth particles.
 */
export default function CursorAvatarBuddy() {
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [pos, setPos] = useState({ x: 96, y: 520 });
  const [facing, setFacing] = useState<1 | -1>(1);
  const [mode, setMode] = useState<LocomotionMode>("idle");
  const [randomAction, setRandomAction] = useState<RandomAction>("wave");
  const [caption, setCaption] = useState("Hey there! 👋");
  const [showBubble, setShowBubble] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const [strideBob, setStrideBob] = useState(0);
  const [walkStepFrame, setWalkStepFrame] = useState<0 | 1>(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [flipAngle, setFlipAngle] = useState(0);
  const [jumpLift, setJumpLift] = useState(0);
  const [orbitAngle, setOrbitAngle] = useState(0);

  const posRef = useRef({ x: 96, y: 520 });
  const targetRef = useRef({ x: 96, y: 520 });
  const modeRef = useRef<LocomotionMode>("idle");
  const actionRef = useRef<RandomAction>("wave");
  const actionStartRef = useRef<number>(0);
  const actionTimerRef = useRef<NodeJS.Timeout | null>(null);
  const idleCooldownRef = useRef<number>(0);

  const triggerAction = (forced?: (typeof ACTION_POOL)[number]) => {
    const pick = forced || ACTION_POOL[Math.floor(Math.random() * ACTION_POOL.length)];
    if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    actionRef.current = pick.type;
    actionStartRef.current = performance.now();
    setRandomAction(pick.type);
    setCaption(pick.text);
    setShowBubble(true);

    actionTimerRef.current = setTimeout(() => {
      actionRef.current = "none";
      setRandomAction("none");
      setFlipAngle(0);
      setJumpLift(0);
      if (modeRef.current === "idle") setShowBubble(false);
    }, pick.duration);
  };

  useEffect(() => {
    setMounted(true);
    // Preload all 5 multi-angle 3D poses so swaps are instant
    POSE_URLS.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => {
    if (!mounted || dismissed) return;
    const hasTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (hasTouch || prefersReduced) return;

    const clampX = (x: number) => Math.max(76, Math.min(window.innerWidth - 135, x));
    const clampY = (y: number) => Math.max(160, Math.min(window.innerHeight - 18, y));

    const startX = 96;
    const startY = clampY(window.innerHeight - 24);
    posRef.current = { x: startX, y: startY };
    targetRef.current = { x: startX, y: startY };
    setPos({ x: startX, y: startY });

    triggerAction(ACTION_POOL[0]);

    const handleMouseMove = (e: MouseEvent) => {
      const offsetX = e.clientX > window.innerWidth * 0.78 ? -84 : -68;
      const offsetY = e.clientY > window.innerHeight - 90 ? 0 : 72;
      targetRef.current = {
        x: clampX(e.clientX + offsetX),
        y: clampY(e.clientY + offsetY),
      };
    };

    window.addEventListener("mousemove", handleMouseMove);

    let rafId = 0;
    let lastTime = performance.now();
    let stride = 0;

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      setOrbitAngle((a) => (a + dt * 1.9) % (Math.PI * 2));

      const dx = targetRef.current.x - posRef.current.x;
      const dy = targetRef.current.y - posRef.current.y;
      const dist = Math.hypot(dx, dy);

      let nextMode: LocomotionMode = "idle";
      let speed = 0;
      if (dist > 175) {
        nextMode = "run";
        speed = 310;
      } else if (dist > 28) {
        nextMode = "walk";
        speed = 140;
      }

      if (nextMode !== modeRef.current) {
        modeRef.current = nextMode;
        setMode(nextMode);
        if (nextMode === "run") {
          setCaption("On my way! 🏃");
          setShowBubble(true);
        } else if (nextMode === "idle" && actionRef.current === "none") {
          setShowBubble(false);
        }
      }

      if (nextMode !== "idle" && dist > 0.001) {
        const ux = dx / dist;
        const uy = dy / dist;
        const step = Math.min(dist, speed * dt);

        posRef.current.x += ux * step;
        posRef.current.y += uy * step;
        setPos({ x: posRef.current.x, y: posRef.current.y });

        if (Math.abs(dx) > 6) {
          setFacing(dx >= 0 ? 1 : -1);
        }

        stride += dt * (nextMode === "run" ? 16 : 9);
        setStrideBob(Math.abs(Math.sin(stride)) * (nextMode === "run" ? -8 : -4));
        setWalkStepFrame(Math.sin(stride) >= 0 ? 1 : 0);

        if (actionRef.current !== "none") {
          actionRef.current = "none";
          setRandomAction("none");
          setFlipAngle(0);
          setJumpLift(0);
        }
        idleCooldownRef.current = now + 1300;
      } else {
        setStrideBob(0);

        if (actionRef.current === "flip") {
          const p = Math.min(1, (now - actionStartRef.current) / 1100);
          setFlipAngle(p * 360);
          setJumpLift(Math.sin(p * Math.PI) * -28);
        } else if (actionRef.current === "jump") {
          const p = Math.min(1, (now - actionStartRef.current) / 1050);
          setFlipAngle(0);
          setJumpLift(Math.sin(p * Math.PI) * -36);
        } else {
          setFlipAngle(0);
          setJumpLift(0);
        }

        if (actionRef.current === "none" && now > idleCooldownRef.current) {
          idleCooldownRef.current = now + 4500 + Math.random() * 2400;
          triggerAction();
        }
      }

      const normX = Math.max(-1, Math.min(1, dx / 280));
      const normY = Math.max(-1, Math.min(1, dy / 280));
      setTilt({ rx: -normY * 12, ry: normX * 18 });

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(rafId);
      if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    };
  }, [mounted, dismissed]);

  if (!mounted) return null;

  if (dismissed) {
    return (
      <button
        type="button"
        onClick={() => setDismissed(false)}
        className="fixed bottom-5 left-5 z-30 hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-panel border border-violet-500/30 text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow-lg hover:scale-105 transition-transform cursor-pointer"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        3D Mini Prem
      </button>
    );
  }

  const isShowingBack = randomAction === "flip" && flipAngle > 90 && flipAngle < 270;
  const isJumping = randomAction === "jump" || randomAction === "flip";

  let activePoseSrc = "/assets/images/avatar-idle.png";
  if (isShowingBack) {
    activePoseSrc = "/assets/images/avatar-back.png";
  } else if (isJumping) {
    activePoseSrc = "/assets/images/avatar-jump.png";
  } else if (mode === "run") {
    activePoseSrc = "/assets/images/avatar-run.png";
  } else if (mode === "walk") {
    activePoseSrc = walkStepFrame === 1 ? "/assets/images/avatar-run.png" : "/assets/images/avatar-idle.png";
  } else if (randomAction === "wave") {
    activePoseSrc = "/assets/images/avatar-wave.png";
  }

  // Orbiting 3D particles (pass behind z=0 and in front z=20)
  const orb1X = Math.cos(orbitAngle) * 52;
  const orb1Z = Math.sin(orbitAngle);
  const orb2X = Math.cos(orbitAngle + Math.PI) * 52;
  const orb2Z = Math.sin(orbitAngle + Math.PI);

  return (
    <div
      style={{ transform: `translate3d(${pos.x - 68}px, ${pos.y - 154}px, 0)` }}
      className="fixed top-0 left-0 z-30 hidden md:flex flex-col items-center pointer-events-none select-none will-change-transform"
    >
      {/* Speech Bubble */}
      <AnimatePresence mode="wait">
        {(isHovered || showBubble) && (
          <motion.div
            key={caption}
            initial={{ opacity: 0, y: 6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.92 }}
            transition={{ duration: 0.22 }}
            className="mb-1 px-3 py-1 rounded-xl glass-panel border border-violet-500/30 text-[11px] font-bold text-slate-800 dark:text-slate-100 shadow-lg whitespace-nowrap"
          >
            {caption}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive 3D Stage */}
      <div
        style={{ perspective: 750 }}
        className="relative pointer-events-auto flex flex-col items-center"
        onMouseEnter={() => {
          setIsHovered(true);
          if (modeRef.current === "idle") triggerAction(ACTION_POOL[0]);
        }}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Dismiss button on hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              onClick={() => setDismissed(true)}
              aria-label="Hide 3D character"
              className="absolute -top-1 -right-1 z-30 w-5 h-5 rounded-full bg-slate-900/90 text-slate-300 hover:text-white border border-white/15 flex items-center justify-center shadow cursor-pointer"
            >
              <X className="w-3 h-3" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Orbiting 3D Particles (front/back z-index sorting for real 3D depth) */}
        <span
          aria-hidden="true"
          style={{
            transform: `translate3d(${orb1X}px, ${70 + Math.sin(orbitAngle * 2) * 8}px, 0) scale(${0.85 + orb1Z * 0.25})`,
            zIndex: orb1Z >= 0 ? 25 : 5,
            opacity: 0.55 + orb1Z * 0.35,
          }}
          className="absolute w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee] pointer-events-none"
        />
        <span
          aria-hidden="true"
          style={{
            transform: `translate3d(${orb2X}px, ${84 + Math.cos(orbitAngle * 2) * 8}px, 0) scale(${0.85 + orb2Z * 0.25})`,
            zIndex: orb2Z >= 0 ? 25 : 5,
            opacity: 0.55 + orb2Z * 0.35,
          }}
          className="absolute w-2 h-2 rounded-full bg-violet-500 shadow-[0_0_10px_#8b5cf6] pointer-events-none"
        />

        {/* Floating Hologram Code Badge during "code" action */}
        <AnimatePresence>
          {randomAction === "code" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: [0, -4, 0] }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.4 }}
              className="absolute -right-10 top-10 z-30 px-2 py-1 rounded-lg bg-slate-950/90 border border-cyan-400/50 text-[9px] font-mono font-bold text-cyan-300 shadow-lg shadow-cyan-500/20"
            >
              &lt;LWC /&gt;
            </motion.div>
          )}
        </AnimatePresence>

        {/* Running Dust Puffs */}
        {mode === "run" && (
          <div className={`absolute bottom-2 ${facing === 1 ? "left-1" : "right-1"} flex gap-1 pointer-events-none z-20`}>
            <motion.span
              animate={{ opacity: [0.65, 0], scale: [0.6, 1.5], x: facing === 1 ? -14 : 14 }}
              transition={{ duration: 0.45, repeat: Infinity }}
              className="w-2.5 h-2.5 rounded-full bg-slate-400/55 dark:bg-cyan-300/40 blur-[1px]"
            />
            <motion.span
              animate={{ opacity: [0.5, 0], scale: [0.5, 1.2], x: facing === 1 ? -20 : 20 }}
              transition={{ duration: 0.5, repeat: Infinity, delay: 0.15 }}
              className="w-2 h-2 rounded-full bg-slate-400/45 dark:bg-violet-300/35 blur-[1px]"
            />
          </div>
        )}

        {/* 3D Character Button */}
        <button
          type="button"
          onClick={() => triggerAction()}
          aria-label="Click Mini Prem for a 3D action"
          title="Click Mini Prem for a random 3D action!"
          style={{
            transformStyle: "preserve-3d",
            transform:
              mode !== "idle"
                ? `translate3d(0, ${strideBob}px, 0) scaleX(${facing}) rotate(${mode === "run" ? 7 : 3}deg)`
                : randomAction === "flip"
                ? `translate3d(0, ${jumpLift}px, 0) rotateY(${flipAngle}deg) scaleX(${isShowingBack ? -1 : 1})`
                : randomAction === "jump"
                ? `translate3d(0, ${jumpLift}px, 0) scale(1.06)`
                : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) rotate(${randomAction === "curious" ? 6 : 0}deg)`,
            transition: mode !== "idle" || randomAction === "flip" || randomAction === "jump" ? "none" : "transform 0.16s ease-out",
          }}
          className="relative z-10 w-32 h-36 flex items-end justify-center cursor-pointer focus:outline-none"
        >
          <img
            src={activePoseSrc}
            alt="3D Mini Prem Avatar"
            draggable={false}
            className="max-h-36 w-auto object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.42)] pointer-events-none"
          />
        </button>

        {/* 3D Holographic Floor Pedestal Ring + Ground Shadow */}
        <div className="relative flex items-center justify-center -mt-2 pointer-events-none">
          <div
            style={{ transform: "rotateX(72deg)" }}
            className="w-20 h-20 rounded-full border-2 border-cyan-400/35 shadow-[0_0_16px_rgba(34,211,238,0.25)] -my-8"
          />
          <div
            className={`absolute w-14 h-2.5 rounded-full bg-black/45 blur-[3px] transition-all duration-200 ${
              isJumping ? "scale-50 opacity-20" : "scale-100 opacity-45"
            }`}
          />
        </div>
      </div>
    </div>
  );
}
