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
  { type: "flip", text: "360° 3D Turn! ✨", duration: 1300 },
  { type: "jump", text: "Let's build! 🚀", duration: 1200 },
  { type: "code", text: "Coding LWC & Apex ⚡", duration: 2600 },
  { type: "flip", text: "3D Trailblazer! 🌟", duration: 1300 },
  { type: "curious", text: "Tap or move around! ☁️", duration: 2200 },
];

/**
 * Interactive 3D-perspective Mini-Prem companion for ALL desktop & mobile browsers.
 * Uses the 5 multi-angle character images with:
 * - Universal mouse + touch tracking (horizontal, vertical & diagonal)
 * - Compact mobile sizing & Chrome/Safari visualViewport-safe bounds
 * - 3D depth scaling, multi-layer extrusion thickness & 360° turnaround spin
 */
export default function CursorAvatarBuddy() {
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [pos, setPos] = useState({ x: 52, y: 420 });
  const [isMobileView, setIsMobileView] = useState(false);
  const [depthScale, setDepthScale] = useState(1);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [mode, setMode] = useState<LocomotionMode>("idle");
  const [randomAction, setRandomAction] = useState<RandomAction>("wave");
  const [caption, setCaption] = useState("Hey there! 👋");
  const [showBubble, setShowBubble] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const [strideBob, setStrideBob] = useState(0);
  const [walkStepFrame, setWalkStepFrame] = useState<0 | 1>(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, rz: 0 });
  const [flipAngle, setFlipAngle] = useState(0);
  const [jumpLift, setJumpLift] = useState(0);
  const [jumpScale, setJumpScale] = useState(1);
  const [orbitAngle, setOrbitAngle] = useState(0);

  const posRef = useRef({ x: 52, y: 420 });
  const targetRef = useRef({ x: 52, y: 420 });
  const cursorRef = useRef({ x: 140, y: 380 });
  const modeRef = useRef<LocomotionMode>("idle");
  const actionRef = useRef<RandomAction>("wave");
  const actionStartRef = useRef<number>(0);
  const actionTimerRef = useRef<NodeJS.Timeout | null>(null);
  const idleCooldownRef = useRef<number>(0);
  const smoothTiltRef = useRef({ rx: 0, ry: 0, rz: 0 });
  const isHoveredRef = useRef(false);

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
      setJumpScale(1);
      if (modeRef.current === "idle") setShowBubble(false);
    }, pick.duration);
  };

  useEffect(() => {
    setMounted(true);
    POSE_URLS.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => {
    if (!mounted || dismissed) return;

    const getBounds = () => {
      const vw = document.documentElement.clientWidth || window.innerWidth || 375;
      const winH = window.innerHeight || document.documentElement.clientHeight || 667;
      const visH = window.visualViewport?.height || winH;
      const vh = Math.min(winH, visH);
      const isMobile = vw < 768;
      return {
        vw,
        vh,
        isMobile,
        minX: isMobile ? 38 : 72,
        maxX: isMobile ? Math.max(46, vw - 46) : Math.max(120, vw - 135),
        minY: isMobile ? 105 : 165,
        maxY: Math.max(180, vh - 16),
      };
    };

    const clampTarget = (x: number, y: number) => {
      const b = getBounds();
      return {
        x: Math.max(b.minX, Math.min(b.maxX, x)),
        y: Math.max(b.minY, Math.min(b.maxY, y)),
      };
    };

    const computeDepthScale = (y: number) => {
      const b = getBounds();
      const span = Math.max(180, b.maxY - b.minY);
      const t = Math.max(0, Math.min(1, (y - b.minY) / span));
      return b.isMobile ? 0.85 + t * 0.17 : 0.78 + t * 0.3;
    };

    const b0 = getBounds();
    setIsMobileView(b0.isMobile);
    const startX = b0.isMobile ? 54 : 84;
    const startY = b0.maxY - (b0.isMobile ? 64 : 74);
    posRef.current = { x: startX, y: startY };
    targetRef.current = { x: startX, y: startY };
    cursorRef.current = { x: startX + 70, y: startY - 60 };
    setPos({ x: startX, y: startY });
    setDepthScale(computeDepthScale(startY));

    triggerAction(ACTION_POOL[0]);

    const updatePointer = (clientX: number, clientY: number) => {
      const b = getBounds();
      cursorRef.current = { x: clientX, y: clientY };
      // Freeze movement while pointer is directly hovering Mini Prem so clicking him or his close button is effortless
      if (isHoveredRef.current) return;
      const offsetX = b.isMobile
        ? clientX > b.vw * 0.65
          ? -44
          : 40
        : clientX > b.vw * 0.75
        ? -72
        : -54;
      const offsetY = clientY > b.vh - 90 ? 0 : b.isMobile ? 44 : 64;
      targetRef.current = clampTarget(clientX + offsetX, clientY + offsetY);
    };

    const shouldIgnoreControlTarget = (target: EventTarget | null) => {
      return target instanceof Element && Boolean(target.closest("[data-avatar-control='true']"));
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (shouldIgnoreControlTarget(e.target)) return;
      updatePointer(e.clientX, e.clientY);
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (shouldIgnoreControlTarget(e.target)) return;
      if (e.pointerType !== "mouse") {
        updatePointer(e.clientX, e.clientY);
      }
    };
    const handlePointerMove = (e: PointerEvent) => {
      if (shouldIgnoreControlTarget(e.target)) return;
      if (e.pointerType !== "mouse") {
        updatePointer(e.clientX, e.clientY);
      }
    };
    const handleTouchStart = (e: TouchEvent) => {
      if (shouldIgnoreControlTarget(e.target)) return;
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (shouldIgnoreControlTarget(e.target)) return;
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    };
    const handleResize = () => {
      const b = getBounds();
      setIsMobileView(b.isMobile);
      const clamped = clampTarget(posRef.current.x, posRef.current.y);
      posRef.current = clamped;
      targetRef.current = clampTarget(targetRef.current.x, targetRef.current.y);
      setPos(clamped);
      setDepthScale(computeDepthScale(clamped.y));
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("resize", handleResize);
    window.visualViewport?.addEventListener("resize", handleResize);

    let rafId = 0;
    let lastTime = performance.now();
    let stride = 0;

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      setOrbitAngle((a) => (a + dt * 2.2) % (Math.PI * 2));

      const dx = targetRef.current.x - posRef.current.x;
      const dy = targetRef.current.y - posRef.current.y;
      const dist = Math.hypot(dx, dy);

      let nextMode: LocomotionMode = "idle";
      let speed = 0;
      if (dist > 155) {
        nextMode = "run";
        speed = 310;
      } else if (dist > 24) {
        nextMode = "walk";
        speed = 145;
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

      let targetRx = 0;
      let targetRy = 0;
      let targetRz = 0;

      if (nextMode !== "idle" && dist > 0.001) {
        const ux = dx / dist;
        const uy = dy / dist;
        const step = Math.min(dist, speed * dt);

        posRef.current.x += ux * step;
        posRef.current.y += uy * step;
        setPos({ x: posRef.current.x, y: posRef.current.y });
        setDepthScale(computeDepthScale(posRef.current.y));

        if (Math.abs(dx) > 6) {
          setFacing(dx >= 0 ? 1 : -1);
        }

        stride += dt * (nextMode === "run" ? 16 : 9.5);
        setStrideBob(Math.abs(Math.sin(stride)) * (nextMode === "run" ? -9 : -4.5));
        setWalkStepFrame(Math.sin(stride) >= 0 ? 1 : 0);

        targetRy = ux * (nextMode === "run" ? 28 : 20);
        targetRx = (nextMode === "run" ? 14 : 7) + uy * 12;
        targetRz = ux * (nextMode === "run" ? 8 : 4);

        if (actionRef.current !== "none") {
          actionRef.current = "none";
          setRandomAction("none");
          setFlipAngle(0);
          setJumpLift(0);
          setJumpScale(1);
        }
        idleCooldownRef.current = now + 1100;
      } else {
        setStrideBob(0);

        if (actionRef.current === "flip") {
          const p = Math.min(1, (now - actionStartRef.current) / 1200);
          setFlipAngle(p * 360);
          const arc = Math.sin(p * Math.PI);
          setJumpLift(arc * -32);
          setJumpScale(1 + arc * 0.16);
        } else if (actionRef.current === "jump") {
          const p = Math.min(1, (now - actionStartRef.current) / 1100);
          setFlipAngle(0);
          const arc = Math.sin(p * Math.PI);
          setJumpLift(arc * -40);
          setJumpScale(1 + arc * 0.2);
        } else {
          setFlipAngle(0);
          setJumpLift(0);
          setJumpScale(1);
        }

        const lookDx = cursorRef.current.x - posRef.current.x;
        const lookDy = cursorRef.current.y - posRef.current.y;
        const normX = Math.max(-1, Math.min(1, lookDx / 180));
        const normY = Math.max(-1, Math.min(1, lookDy / 180));
        const swayY = Math.sin(now * 0.0024) * 10;
        const swayX = Math.cos(now * 0.0019) * 5;

        targetRy = normX * 26 + swayY;
        targetRx = -normY * 18 + swayX;
        targetRz = actionRef.current === "curious" ? 8 : Math.sin(now * 0.002) * 2;

        if (actionRef.current === "none" && now > idleCooldownRef.current) {
          idleCooldownRef.current = now + 3800 + Math.random() * 2000;
          triggerAction();
        }
      }

      const lerp = Math.min(1, dt * 10);
      smoothTiltRef.current.rx += (targetRx - smoothTiltRef.current.rx) * lerp;
      smoothTiltRef.current.ry += (targetRy - smoothTiltRef.current.ry) * lerp;
      smoothTiltRef.current.rz += (targetRz - smoothTiltRef.current.rz) * lerp;
      setTilt({ ...smoothTiltRef.current });

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("resize", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
      cancelAnimationFrame(rafId);
      if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    };
  }, [mounted, dismissed]);

  if (!mounted) return null;

  if (dismissed) {
    return (
      <button
        type="button"
        data-avatar-control="true"
        data-testid="mini-prem-toggle"
        onClick={() => {
          isHoveredRef.current = false;
          setIsHovered(false);
          setDismissed(false);
        }}
        className="fixed bottom-4 left-4 sm:bottom-5 sm:left-5 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-panel border border-violet-500/30 text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow-lg hover:scale-105 transition-transform cursor-pointer"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        Show 3D Prem
      </button>
    );
  }

  const dismissAvatar = () => {
    isHoveredRef.current = false;
    setIsHovered(false);
    setDismissed(true);
  };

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

  const orb1X = Math.cos(orbitAngle) * (isMobileView ? 24 : 44);
  const orb1Z = Math.sin(orbitAngle);
  const orb2X = Math.cos(orbitAngle + Math.PI) * (isMobileView ? 24 : 44);
  const orb2Z = Math.sin(orbitAngle + Math.PI);

  return (
    <>
      {/* Stationary quick-close pill (desktop + mobile) so you never have to chase him to close */}
      <button
        type="button"
        data-avatar-control="true"
        data-testid="mini-prem-close-pill"
        onClick={(e) => {
          e.stopPropagation();
          dismissAvatar();
        }}
        aria-label="Hide 3D Mini Prem"
        title="Quickly hide 3D Mini Prem"
        className="fixed bottom-4 left-4 sm:bottom-5 sm:left-5 z-[45] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full glass-panel border border-violet-500/30 hover:border-rose-400/50 text-[11px] font-bold text-slate-700 dark:text-slate-200 shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
      >
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
        <span>Mini Prem</span>
        <X className="w-3.5 h-3.5 text-slate-400 hover:text-rose-400" />
      </button>

      <div
        data-testid="mini-prem-buddy"
        style={{
          transform: `translate3d(${pos.x - (isMobileView ? 32 : 56)}px, ${pos.y - (isMobileView ? 84 : 134)}px, 0) scale(${depthScale})`,
          transformOrigin: "bottom center",
        }}
        className="fixed top-0 left-0 z-40 flex flex-col items-center pointer-events-none select-none will-change-transform"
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
              className="mb-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-xl glass-panel border border-violet-500/30 text-[9px] sm:text-[11px] font-bold text-slate-800 dark:text-slate-100 shadow-lg whitespace-nowrap"
            >
              {caption}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive 3D Perspective Stage */}
        <div
          style={{ perspective: 480, transformStyle: "preserve-3d" }}
          className="relative pointer-events-auto flex flex-col items-center"
          onMouseEnter={() => {
            isHoveredRef.current = true;
            setIsHovered(true);
            if (modeRef.current === "idle") triggerAction(ACTION_POOL[0]);
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
            setIsHovered(false);
          }}
        >
          {/* Direct Dismiss button on character (frozen while hovering on desktop, always tappable on mobile) */}
          <AnimatePresence>
            {(isHovered || isMobileView) && (
              <motion.button
                type="button"
                data-avatar-control="true"
                data-testid="mini-prem-inline-close"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.7 }}
                onPointerDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  dismissAvatar();
                }}
                aria-label="Hide 3D character"
                className="absolute -top-1.5 -right-1.5 z-30 w-5 h-5 rounded-full bg-slate-900/90 text-slate-300 hover:text-white border border-white/20 flex items-center justify-center shadow cursor-pointer"
              >
                <X className="w-3 h-3" />
              </motion.button>
            )}
          </AnimatePresence>

        {/* Orbiting 3D Particles */}
        <span
          aria-hidden="true"
          style={{
            transform: `translate3d(${orb1X}px, ${isMobileView ? 40 : 56 + Math.sin(orbitAngle * 2) * 10}px, ${orb1Z * 32}px) scale(${0.8 + orb1Z * 0.35})`,
            zIndex: orb1Z >= 0 ? 25 : 5,
            opacity: 0.55 + orb1Z * 0.35,
          }}
          className="absolute w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee] pointer-events-none"
        />
        <span
          aria-hidden="true"
          style={{
            transform: `translate3d(${orb2X}px, ${isMobileView ? 52 : 70 + Math.cos(orbitAngle * 2) * 10}px, ${orb2Z * 32}px) scale(${0.8 + orb2Z * 0.35})`,
            zIndex: orb2Z >= 0 ? 25 : 5,
            opacity: 0.55 + orb2Z * 0.35,
          }}
          className="absolute w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 rounded-full bg-violet-500 shadow-[0_0_12px_#8b5cf6] pointer-events-none"
        />

        {/* Floating Hologram Code Badge */}
        <AnimatePresence>
          {randomAction === "code" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.7, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: [0, -5, 0] }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.45 }}
              style={{ transform: "translateZ(36px)" }}
              className="absolute -right-6 sm:-right-10 top-6 sm:top-8 z-30 px-1.5 sm:px-2 py-0.5 rounded-lg bg-slate-950/90 border border-cyan-400/60 text-[8px] sm:text-[9px] font-mono font-bold text-cyan-300 shadow-lg shadow-cyan-500/25"
            >
              &lt;LWC /&gt;
            </motion.div>
          )}
        </AnimatePresence>

        {/* Running Dust Puffs */}
        {mode === "run" && (
          <div className={`absolute bottom-2 ${facing === 1 ? "left-1" : "right-1"} flex gap-1 pointer-events-none z-20`}>
            <motion.span
              animate={{ opacity: [0.65, 0], scale: [0.6, 1.5], x: facing === 1 ? -12 : 12 }}
              transition={{ duration: 0.45, repeat: Infinity }}
              className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-slate-400/55 dark:bg-cyan-300/40 blur-[1px]"
            />
            <motion.span
              animate={{ opacity: [0.5, 0], scale: [0.5, 1.2], x: facing === 1 ? -18 : 18 }}
              transition={{ duration: 0.5, repeat: Infinity, delay: 0.15 }}
              className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-slate-400/45 dark:bg-violet-300/35 blur-[1px]"
            />
          </div>
        )}

        {/* True 3D Layered Character Assembly */}
        <button
          type="button"
          onClick={() => triggerAction()}
          aria-label="Tap or click Mini Prem for a 3D action"
          title="Tap or click Mini Prem for a random 3D action!"
          style={{
            transformStyle: "preserve-3d",
            transform:
              randomAction === "flip"
                ? `translate3d(0, ${jumpLift}px, 26px) rotateY(${flipAngle}deg) scale(${jumpScale})`
                : randomAction === "jump"
                ? `translate3d(0, ${jumpLift}px, 30px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${jumpScale})`
                : mode !== "idle"
                ? `translate3d(0, ${strideBob}px, 14px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) rotateZ(${tilt.rz}deg)`
                : `translate3d(0, ${Math.sin(orbitAngle) * -3}px, 12px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) rotateZ(${tilt.rz}deg)`,
          }}
          className="relative z-10 w-16 h-20 sm:w-28 sm:h-32 md:w-32 md:h-36 flex items-end justify-center cursor-pointer focus:outline-none"
        >
          <div
            style={{
              transformStyle: "preserve-3d",
              transform:
                randomAction === "flip"
                  ? `scaleX(${isShowingBack ? -1 : 1})`
                  : mode !== "idle"
                  ? `scaleX(${facing})`
                  : "scaleX(1)",
            }}
            className="relative w-full h-full flex items-end justify-center"
          >
            {/* Deep Back Extrusion Slice */}
            <img
              src={activePoseSrc}
              alt=""
              aria-hidden="true"
              draggable={false}
              style={{ transform: "translateZ(-8px)", filter: "brightness(0.2)" }}
              className="absolute bottom-0 max-h-20 sm:max-h-32 md:max-h-36 w-auto object-contain opacity-65 pointer-events-none"
            />
            {/* Mid Rim-Light Extrusion Slice */}
            <img
              src={activePoseSrc}
              alt=""
              aria-hidden="true"
              draggable={false}
              style={{ transform: "translateZ(-4px)", filter: "brightness(0.45) drop-shadow(0 0 6px rgba(34,211,238,0.45))" }}
              className="absolute bottom-0 max-h-20 sm:max-h-32 md:max-h-36 w-auto object-contain opacity-80 pointer-events-none"
            />
            {/* Main Front Character */}
            <img
              src={activePoseSrc}
              alt="3D Mini Prem Avatar"
              draggable={false}
              style={{ transform: "translateZ(6px)" }}
              className="relative max-h-20 sm:max-h-32 md:max-h-36 w-auto object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.45)] pointer-events-none"
            />
          </div>
        </button>

        {/* 3D Perspective Floor Pedestal Ring + Ground Shadow */}
        <div className="relative flex items-center justify-center -mt-2 pointer-events-none">
          <div
            style={{ transform: `rotateX(74deg) rotateZ(${orbitAngle * 35}deg)` }}
            className="w-11 h-11 sm:w-20 sm:h-20 md:w-22 md:h-22 rounded-full border-2 border-dashed border-cyan-400/50 shadow-[0_0_18px_rgba(34,211,238,0.3)] -my-5 sm:-my-8 md:-my-9"
          />
          <div
            className={`absolute w-8 sm:w-12 md:w-14 h-2 sm:h-2.5 rounded-full bg-black/50 blur-[3px] transition-all duration-200 ${
              isJumping ? "scale-50 opacity-20" : "scale-100 opacity-45"
            }`}
          />
        </div>
      </div>
    </div>
    </>
  );
}
