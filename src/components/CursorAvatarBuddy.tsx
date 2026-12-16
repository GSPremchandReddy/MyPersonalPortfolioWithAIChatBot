"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import confetti from "canvas-confetti";

type LocomotionMode = "idle" | "walk" | "run";
type RandomAction =
  | "none"
  | "wave"
  | "jump"
  | "flip"
  | "code"
  | "curious"
  | "rocket"
  | "dance"
  | "sprint_hop"
  | "superflip"
  | "sit"
  | "sleep"
  | "shake"
  | "think"
  | "work"
  | "watch"
  | "stretch"
  | "relax"
  | "explore"
  | "confused"
  | "wake";

// Enter sleep/power-nap ONLY after 15 seconds with zero cursor movement, touch, or clicks
const SLEEP_TIMEOUT_MS = 15000;

const POSE_URLS = [
  "/assets/images/avatar-idle.png",
  "/assets/images/avatar-wave.png",
  "/assets/images/avatar-run.png",
  "/assets/images/avatar-jump.png",
  "/assets/images/avatar-back.png",
  "/assets/images/avatar-sit.png",
  "/assets/images/avatar-think.png",
  "/assets/images/avatar-sleep.png",
  "/assets/images/avatar-work.png",
  "/assets/images/avatar-watch.png",
  "/assets/images/avatar-stretch.png",
  "/assets/images/avatar-relax.png",
  "/assets/images/avatar-explore.png",
  "/assets/images/avatar-confused.png",
];

// Curated single-action rotation played once smoothly upon arriving at each cursor/touch spot
const ARRIVAL_ACTIONS: { type: RandomAction; text: string; duration: number }[] = [
  { type: "work", text: "Coding LWC & Apex 💻", duration: 3100 },
  { type: "think", text: "Designing Architecture 💡", duration: 2900 },
  { type: "wave", text: "Hey there! 👋", duration: 2600 },
  { type: "explore", text: "Exploring New Ideas 🔍", duration: 2900 },
  { type: "sit", text: "Taking a Seat 🪑", duration: 3000 },
  { type: "watch", text: "Checking Sprint Time ⌚", duration: 2700 },
  { type: "stretch", text: "Stretch Break! 🙌", duration: 2500 },
  { type: "relax", text: "Chilling on the Cloud ☁️", duration: 3000 },
  { type: "confused", text: "Debugging Edge Case 🤔", duration: 2800 },
  { type: "jump", text: "Let's build! 🚀", duration: 1450 },
  { type: "flip", text: "360° 3D Turn! ✨", duration: 1450 },
  { type: "code", text: "Omni-Channel & Flows ⚡", duration: 2900 },
];

const CLICK_ACTION_POOL: { type: RandomAction; text: string; duration: number }[] = [
  ...ARRIVAL_ACTIONS,
  { type: "rocket", text: "Cloud Boost! 🚀", duration: 1650 },
  { type: "dance", text: "Happy Coding Vibe! 🕺", duration: 2400 },
  { type: "sprint_hop", text: "Ready for Sprint! ⚡", duration: 1750 },
];

const DOUBLE_CLICK_ACTIONS: { type: RandomAction; text: string; duration: number }[] = [
  { type: "superflip", text: "720° Mega Spin! 🌀", duration: 1750 },
  { type: "dance", text: "Salesforce Trailblazer! ✨", duration: 2500 },
  { type: "rocket", text: "Apex Turbo Boost! 🚀", duration: 1750 },
];

/**
 * Interactive 3D-perspective Mini-Prem companion for ALL desktop & mobile browsers.
 * - Direct-DOM 60fps transform updates (zero per-frame React re-render stutter)
 * - True left & right directional running (avatar-run.png faces right; scaleX(-1) on left moves)
 * - Smooth choreography: run/walk smoothly -> arrive -> perform one action -> rest calmly
 * - Enters Power Nap (Zzz) strictly after 15 seconds without cursor/touch/click activity
 */
export default function CursorAvatarBuddy() {
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [mode, setMode] = useState<LocomotionMode>("idle");
  const [randomAction, setRandomAction] = useState<RandomAction>("wave");
  const [caption, setCaption] = useState("Hey there! 👋");
  const [showBubble, setShowBubble] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isSleeping, setIsSleeping] = useState(false);
  const [danceFrame, setDanceFrame] = useState<0 | 1 | 2>(0);
  const [isFlipBack, setIsFlipBack] = useState(false);
  const [prevPoseSrc, setPrevPoseSrc] = useState<string | null>(null);

  // Direct DOM refs for butter-smooth 60fps transforms without React reconciliation lag
  const outerBuddyRef = useRef<HTMLDivElement | null>(null);
  const stageTransformRef = useRef<HTMLButtonElement | null>(null);
  const facingWrapRef = useRef<HTMLDivElement | null>(null);
  const orb1Ref = useRef<HTMLSpanElement | null>(null);
  const orb2Ref = useRef<HTMLSpanElement | null>(null);
  const pedestalRingRef = useRef<HTMLDivElement | null>(null);
  const groundShadowRef = useRef<HTMLDivElement | null>(null);

  const posRef = useRef({ x: 52, y: 420 });
  const targetRef = useRef({ x: 52, y: 420 });
  const cursorRef = useRef({ x: 140, y: 380 });
  const isMobileRef = useRef(false);
  const modeRef = useRef<LocomotionMode>("idle");
  const facingRef = useRef<1 | -1>(1);
  const curSpeedRef = useRef(0);
  const pendingArrivalActionRef = useRef(false);
  const arrivalActionIdxRef = useRef(0);
  const actionRef = useRef<RandomAction>("wave");
  const actionStartRef = useRef<number>(0);
  const actionTimerRef = useRef<NodeJS.Timeout | null>(null);
  const smoothTiltRef = useRef({ rx: 0, ry: 0, rz: 0 });
  const isHoveredRef = useRef(false);
  const doubleClickIdxRef = useRef(0);
  const lastTapAtRef = useRef(0);
  const lastDoubleTriggerRef = useRef(0);
  const lastInteractionRef = useRef(0);
  const isSleepingRef = useRef(false);
  const isFlipBackRef = useRef(false);
  const danceFrameRef = useRef<0 | 1 | 2>(0);
  const lastShakeAtRef = useRef(0);
  const justWokeAtRef = useRef(0);
  const orbitAngleRef = useRef(0);
  const lastPoseRef = useRef<string>("/assets/images/avatar-wave.png");
  const prevPoseTimerRef = useRef<NodeJS.Timeout | null>(null);

  const triggerAction = (forced?: (typeof CLICK_ACTION_POOL)[number]) => {
    const pick = forced || CLICK_ACTION_POOL[Math.floor(Math.random() * CLICK_ACTION_POOL.length)];
    if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    actionRef.current = pick.type;
    actionStartRef.current = performance.now();
    isFlipBackRef.current = false;
    setIsFlipBack(false);
    danceFrameRef.current = 0;
    setDanceFrame(0);
    setRandomAction(pick.type);
    setCaption(pick.text);
    setShowBubble(true);

    actionTimerRef.current = setTimeout(() => {
      actionRef.current = "none";
      isFlipBackRef.current = false;
      setIsFlipBack(false);
      danceFrameRef.current = 0;
      setDanceFrame(0);
      setRandomAction("none");
      if (modeRef.current === "idle") setShowBubble(false);
    }, pick.duration);
  };

  const triggerNextArrivalAction = () => {
    const idx = arrivalActionIdxRef.current % ARRIVAL_ACTIONS.length;
    arrivalActionIdxRef.current = idx + 1;
    triggerAction(ARRIVAL_ACTIONS[idx]);
  };

  const wakeFromSleep = (greet = false) => {
    lastInteractionRef.current = performance.now();
    if (!isSleepingRef.current) return;
    isSleepingRef.current = false;
    justWokeAtRef.current = Date.now();
    setIsSleeping(false);
    actionRef.current = "none";
    setRandomAction("none");
    if (greet) {
      triggerAction({ type: "wake", text: "Awake & Stretching! ⚡", duration: 1650 });
    } else {
      setShowBubble(false);
    }
  };

  const triggerShakeReaction = () => {
    const now = performance.now();
    if (now - lastShakeAtRef.current < 1800) return;
    lastShakeAtRef.current = now;
    lastInteractionRef.current = now;
    isSleepingRef.current = false;
    setIsSleeping(false);
    triggerAction({ type: "shake", text: "Whoa! Shook me! 🫨", duration: 1650 });
  };

  const triggerDoubleClickShow = () => {
    const now = Date.now();
    if (now - lastDoubleTriggerRef.current < 400) return;
    lastDoubleTriggerRef.current = now;
    lastInteractionRef.current = performance.now();
    const special = DOUBLE_CLICK_ACTIONS[doubleClickIdxRef.current % DOUBLE_CLICK_ACTIONS.length];
    doubleClickIdxRef.current += 1;
    triggerAction(special);

    if (typeof window !== "undefined") {
      try {
        const vw = window.innerWidth || 1280;
        const vh = window.innerHeight || 800;
        confetti({
          particleCount: 22,
          spread: 60,
          startVelocity: 22,
          scalar: 0.7,
          colors: ["#22d3ee", "#8b5cf6", "#38bdf8", "#fbbf24"],
          origin: {
            x: Math.max(0.05, Math.min(0.95, posRef.current.x / vw)),
            y: Math.max(0.1, Math.min(0.92, (posRef.current.y - 60) / vh)),
          },
          disableForReducedMotion: true,
        });
      } catch {
        // Ignore confetti failures
      }
    }
  };

  useEffect(() => {
    setMounted(true);
    POSE_URLS.forEach((src) => {
      const img = new Image();
      img.src = src;
      if (typeof img.decode === "function") {
        img.decode().catch(() => {});
      }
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
        minX: isMobile ? 38 : 68,
        maxX: isMobile ? Math.max(46, vw - 44) : Math.max(120, vw - 96),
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
    isMobileRef.current = b0.isMobile;
    setIsMobileView(b0.isMobile);
    const startX = b0.isMobile ? 54 : 84;
    const startY = b0.maxY - (b0.isMobile ? 64 : 74);
    posRef.current = { x: startX, y: startY };
    targetRef.current = { x: startX, y: startY };
    cursorRef.current = { x: startX + 70, y: startY - 60 };
    lastInteractionRef.current = performance.now();
    isSleepingRef.current = false;
    pendingArrivalActionRef.current = false;
    curSpeedRef.current = 0;

    if (outerBuddyRef.current) {
      const ox = b0.isMobile ? 32 : 56;
      const oy = b0.isMobile ? 84 : 134;
      outerBuddyRef.current.style.transform = `translate3d(${startX - ox}px, ${startY - oy}px, 0) scale(${computeDepthScale(startY)})`;
    }

    // Gentle initial welcome wave
    triggerAction({ type: "wave", text: "Hey there! 👋", duration: 2400 });

    // Rapid mouse shake detection for desktop shake reaction
    let prevMouseX = 0;
    let prevDir = 0;
    let reversals = 0;
    let windowStart = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      wakeFromSleep(false);
      const b = getBounds();
      cursorRef.current = { x: clientX, y: clientY };

      // Keep Mini Prem steady ONLY while cursor sits closely on top of him for clicking;
      // the moment the cursor moves beyond 48px away, resume tracking smoothly everywhere.
      const distFromChar = Math.hypot(
        clientX - posRef.current.x,
        clientY - (posRef.current.y - (b.isMobile ? 42 : 66))
      );
      if (isHoveredRef.current && distFromChar < 48) return;
      if (isHoveredRef.current && distFromChar >= 48) {
        isHoveredRef.current = false;
        setIsHovered(false);
      }

      const offsetX = b.isMobile
        ? clientX > b.vw * 0.65
          ? -38
          : 34
        : clientX > b.vw * 0.78
        ? -64
        : -44;
      const offsetY = clientY > b.vh - 90 ? 0 : b.isMobile ? 42 : 62;
      targetRef.current = clampTarget(clientX + offsetX, clientY + offsetY);
    };

    const shouldIgnoreControlTarget = (target: EventTarget | null) => {
      return target instanceof Element && Boolean(target.closest("[data-avatar-control='true']"));
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (shouldIgnoreControlTarget(e.target)) return;
      const nowMs = performance.now();
      const dx = e.clientX - prevMouseX;
      if (Math.abs(dx) > 32) {
        const dir = dx > 0 ? 1 : -1;
        if (dir !== prevDir && prevDir !== 0) {
          if (nowMs - windowStart > 650) {
            windowStart = nowMs;
            reversals = 1;
          } else {
            reversals += 1;
            if (reversals >= 4) {
              reversals = 0;
              triggerShakeReaction();
            }
          }
        } else if (nowMs - windowStart > 650) {
          windowStart = nowMs;
          reversals = 0;
        }
        prevDir = dir;
        prevMouseX = e.clientX;
      }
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

    // Mobile phone shake detection via accelerometer
    let lastAccel = { x: 0, y: 0, z: 0, init: false };
    const handleDeviceMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity || e.acceleration;
      if (!acc || acc.x === null || acc.y === null || acc.z === null) return;
      if (!lastAccel.init) {
        lastAccel = { x: acc.x, y: acc.y, z: acc.z, init: true };
        return;
      }
      const delta =
        Math.abs(acc.x - lastAccel.x) +
        Math.abs(acc.y - lastAccel.y) +
        Math.abs(acc.z - lastAccel.z);
      lastAccel = { x: acc.x, y: acc.y, z: acc.z, init: true };
      if (delta > 22) {
        triggerShakeReaction();
      }
    };

    const handleResize = () => {
      const b = getBounds();
      isMobileRef.current = b.isMobile;
      setIsMobileView(b.isMobile);
      posRef.current = clampTarget(posRef.current.x, posRef.current.y);
      targetRef.current = clampTarget(targetRef.current.x, targetRef.current.y);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("devicemotion", handleDeviceMotion);
    window.addEventListener("resize", handleResize);
    window.visualViewport?.addEventListener("resize", handleResize);

    let rafId = 0;
    let lastTime = performance.now();
    let stride = 0;

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      orbitAngleRef.current = (orbitAngleRef.current + dt * 2.0) % (Math.PI * 2);
      const orbit = orbitAngleRef.current;

      const dx = targetRef.current.x - posRef.current.x;
      const dy = targetRef.current.y - posRef.current.y;
      const dist = Math.hypot(dx, dy);

      // Hysteresis prevents jitter at destination: start moving if > 30px away, arrive smoothly at <= 8px
      const wasMoving = modeRef.current !== "idle";
      let nextMode: LocomotionMode = "idle";
      if (wasMoving ? dist > 8 : dist > 30) {
        nextMode = dist > 140 ? "run" : "walk";
      }

      if (nextMode !== modeRef.current) {
        const prevMode = modeRef.current;
        modeRef.current = nextMode;
        setMode(nextMode);

        if (nextMode !== "idle") {
          pendingArrivalActionRef.current = true;
          if (actionTimerRef.current) {
            clearTimeout(actionTimerRef.current);
            actionTimerRef.current = null;
          }
          if (actionRef.current !== "shake") {
            actionRef.current = "none";
            isFlipBackRef.current = false;
            setIsFlipBack(false);
            setRandomAction("none");
          }
          if (nextMode === "run") {
            setCaption("On my way! 🏃");
            setShowBubble(true);
          } else {
            setShowBubble(false);
          }
        } else if (prevMode !== "idle" && pendingArrivalActionRef.current) {
          // Arrived cleanly after moving -> play ONE curated action smoothly!
          pendingArrivalActionRef.current = false;
          curSpeedRef.current = 0;
          triggerNextArrivalAction();
        }
      }

      let targetRx = 0;
      let targetRy = 0;
      let targetRz = 0;
      let flipAngle = 0;
      let jumpLift = 0;
      let jumpScale = 1;
      let squashX = 1;
      let squashY = 1;
      let strideBob = 0;

      if (nextMode !== "idle" && dist > 0.001) {
        const ux = dx / dist;
        const uy = dy / dist;

        // Smooth velocity acceleration & natural deceleration into target
        const desiredSpeed = Math.min(nextMode === "run" ? 285 : 170, dist * 6.8);
        curSpeedRef.current += (desiredSpeed - curSpeedRef.current) * Math.min(1, dt * 10);
        const step = Math.min(dist, curSpeedRef.current * dt);

        posRef.current.x += ux * step;
        posRef.current.y += uy * step;

        // Directional facing: avatar-run.png naturally faces RIGHT (+1).
        // Flip to LEFT (-1) whenever moving left beyond a small deadzone.
        if (Math.abs(dx) > 4) {
          const nextFacing: 1 | -1 = dx >= 0 ? 1 : -1;
          if (nextFacing !== facingRef.current) {
            facingRef.current = nextFacing;
            setFacing(nextFacing);
          }
        }

        // Smooth cadence bob & subtle forward lean while running/walking
        stride += dt * (nextMode === "run" ? 14 : 9.5);
        strideBob = -Math.abs(Math.sin(stride)) * (nextMode === "run" ? 7.5 : 4.5);
        squashY = 1 + Math.abs(Math.sin(stride)) * 0.035;
        squashX = 1 / squashY;

        targetRy =
          actionRef.current === "shake"
            ? Math.cos(now * 0.036) * 26
            : ux * (nextMode === "run" ? 18 : 12);
        targetRx = (nextMode === "run" ? 10 : 6) + uy * 8;
        targetRz =
          actionRef.current === "shake"
            ? Math.sin(now * 0.045) * 18
            : ux * (nextMode === "run" ? 6 : 3.5);
      } else {
        // Stationary at destination -> animate active single pose or check 15s inactivity sleep
        if (actionRef.current === "flip") {
          const p = Math.min(1, (now - actionStartRef.current) / 1350);
          flipAngle = p * 360;
          const wrapped = ((flipAngle % 360) + 360) % 360;
          const backNow = wrapped > 90 && wrapped < 270;
          if (backNow !== isFlipBackRef.current) {
            isFlipBackRef.current = backNow;
            setIsFlipBack(backNow);
          }
          const arc = Math.sin(p * Math.PI);
          jumpLift = arc * -30;
          jumpScale = 1 + arc * 0.14;
        } else if (actionRef.current === "superflip") {
          const p = Math.min(1, (now - actionStartRef.current) / 1650);
          flipAngle = p * 720;
          const wrapped = ((flipAngle % 360) + 360) % 360;
          const backNow = wrapped > 90 && wrapped < 270;
          if (backNow !== isFlipBackRef.current) {
            isFlipBackRef.current = backNow;
            setIsFlipBack(backNow);
          }
          const arc = Math.sin(p * Math.PI);
          jumpLift = arc * -50;
          jumpScale = 1 + arc * 0.22;
        } else if (actionRef.current === "jump") {
          const p = Math.min(1, (now - actionStartRef.current) / 1300);
          const arc = Math.sin(p * Math.PI);
          jumpLift = arc * -38;
          jumpScale = 1 + arc * 0.18;
        } else if (actionRef.current === "rocket") {
          const p = Math.min(1, (now - actionStartRef.current) / 1550);
          if (p < 0.18) {
            jumpLift = 4;
            jumpScale = 0.96;
            squashX = 1.08;
            squashY = 0.9;
          } else {
            const launch = (p - 0.18) / 0.82;
            const arc = Math.sin(launch * Math.PI);
            jumpLift = arc * -50;
            jumpScale = 1 + arc * 0.2;
            squashX = 0.96;
            squashY = 1.06;
          }
        } else if (actionRef.current === "dance") {
          const p = Math.min(1, (now - actionStartRef.current) / 2300);
          const bounce = Math.abs(Math.sin(p * Math.PI * 5));
          jumpLift = -bounce * 16;
          jumpScale = 1 + bounce * 0.08;
          const nextDance = (Math.floor(p * 6) % 3) as 0 | 1 | 2;
          if (nextDance !== danceFrameRef.current) {
            danceFrameRef.current = nextDance;
            setDanceFrame(nextDance);
          }
        } else if (actionRef.current === "sprint_hop") {
          const p = Math.min(1, (now - actionStartRef.current) / 1650);
          const hops = Math.abs(Math.sin(p * Math.PI * 4));
          jumpLift = -hops * 20;
          jumpScale = 1 + hops * 0.09;
        } else if (actionRef.current === "sit" || actionRef.current === "relax") {
          jumpLift = 3 + Math.sin(now * 0.002) * 1.5;
          jumpScale = 0.98;
        } else if (actionRef.current === "work" || actionRef.current === "code") {
          jumpLift = 2.5 + Math.sin(now * 0.012) * -1.4;
          jumpScale = 0.99;
        } else if (actionRef.current === "stretch" || actionRef.current === "wake") {
          const p = Math.min(1, (now - actionStartRef.current) / 1600);
          const arch = Math.sin(p * Math.PI);
          jumpLift = arch * -5;
          jumpScale = 1 + arch * 0.04;
          squashX = 1 - arch * 0.03;
          squashY = 1 + arch * 0.05;
        } else if (actionRef.current === "shake") {
          const p = Math.min(1, (now - actionStartRef.current) / 1550);
          const bounce = Math.abs(Math.sin(p * Math.PI * 6));
          jumpLift = -bounce * 20;
          jumpScale = 1 + bounce * 0.1;
        } else if (isSleepingRef.current || now - lastInteractionRef.current > SLEEP_TIMEOUT_MS) {
          if (!isSleepingRef.current) {
            isSleepingRef.current = true;
            setIsSleeping(true);
            actionRef.current = "sleep";
            setRandomAction("sleep");
            setCaption("Power Nap... 💤");
            setShowBubble(true);
            if (actionTimerRef.current) {
              clearTimeout(actionTimerRef.current);
              actionTimerRef.current = null;
            }
          }
          const breath = Math.sin(now * 0.0018);
          jumpLift = 5 + breath * 1.4;
          jumpScale = 0.96;
          squashX = 1 + breath * 0.02;
          squashY = 1 - breath * 0.02;
        } else {
          // Calm standing idle breathing
          jumpLift = Math.sin(orbit) * -2.5;
        }

        const lookDx = cursorRef.current.x - posRef.current.x;
        const lookDy = cursorRef.current.y - posRef.current.y;
        const normX = Math.max(-1, Math.min(1, lookDx / 220));
        const normY = Math.max(-1, Math.min(1, lookDy / 220));
        const swayY = Math.sin(now * 0.002) * 6;
        const swayX = Math.cos(now * 0.0016) * 3.5;

        targetRy =
          isSleepingRef.current
            ? Math.sin(now * 0.0015) * 5
            : actionRef.current === "shake"
            ? Math.cos(now * 0.036) * 26
            : actionRef.current === "explore"
            ? Math.sin(now * 0.0035) * 20
            : actionRef.current === "dance"
            ? Math.sin(now * 0.012) * 24
            : normX * 20 + swayY;
        targetRx = isSleepingRef.current
          ? 7 + Math.sin(now * 0.002) * 2.5
          : actionRef.current === "sit" || actionRef.current === "relax" || actionRef.current === "work"
          ? 5
          : -normY * 14 + swayX;
        targetRz =
          isSleepingRef.current
            ? -3 + Math.sin(now * 0.0012) * 2
            : actionRef.current === "shake"
            ? Math.sin(now * 0.045) * 18
            : actionRef.current === "curious" || actionRef.current === "confused" || actionRef.current === "think"
            ? 5
            : actionRef.current === "dance"
            ? Math.sin(now * 0.012) * 10
            : Math.sin(now * 0.0018) * 1.5;
      }

      // Smoothly interpolate 3D perspective tilt
      const lerp = Math.min(1, dt * 8.5);
      smoothTiltRef.current.rx += (targetRx - smoothTiltRef.current.rx) * lerp;
      smoothTiltRef.current.ry += (targetRy - smoothTiltRef.current.ry) * lerp;
      smoothTiltRef.current.rz += (targetRz - smoothTiltRef.current.rz) * lerp;

      // Apply all 60fps transforms straight to DOM nodes
      const mobile = isMobileRef.current;
      const depthScale = computeDepthScale(posRef.current.y);
      if (outerBuddyRef.current) {
        const ox = mobile ? 32 : 56;
        const oy = mobile ? 84 : 134;
        outerBuddyRef.current.style.transform = `translate3d(${posRef.current.x - ox}px, ${posRef.current.y - oy}px, 0) scale(${depthScale})`;
      }

      if (stageTransformRef.current) {
        const curAct = actionRef.current;
        if (curAct === "flip" || curAct === "superflip") {
          stageTransformRef.current.style.transform = `translate3d(0, ${jumpLift}px, 26px) rotateY(${flipAngle}deg) scale(${jumpScale})`;
        } else if (nextMode !== "idle") {
          stageTransformRef.current.style.transform = `translate3d(0, ${strideBob}px, 14px) rotateX(${smoothTiltRef.current.rx}deg) rotateY(${smoothTiltRef.current.ry}deg) rotateZ(${smoothTiltRef.current.rz}deg) scale(${squashX}, ${squashY})`;
        } else {
          stageTransformRef.current.style.transform = `translate3d(0, ${jumpLift}px, 20px) rotateX(${smoothTiltRef.current.rx}deg) rotateY(${smoothTiltRef.current.ry}deg) rotateZ(${smoothTiltRef.current.rz}deg) scale(${jumpScale * squashX}, ${jumpScale * squashY})`;
        }
      }

      // Apply facing flip cleanly on an isolated wrapper (never on a Framer Motion element!)
      if (facingWrapRef.current) {
        let dirScale = 1;
        if (actionRef.current === "flip" || actionRef.current === "superflip") {
          dirScale = isFlipBackRef.current ? -1 : 1;
        } else if (nextMode !== "idle") {
          dirScale = facingRef.current;
        } else if (actionRef.current === "dance") {
          dirScale = danceFrameRef.current === 1 ? -1 : 1;
        }
        facingWrapRef.current.style.transform = `scaleX(${dirScale})`;
      }

      const orbitRadius = mobile ? 24 : 44;
      if (orb1Ref.current) {
        const o1x = Math.cos(orbit) * orbitRadius;
        const o1z = Math.sin(orbit);
        const o1y = mobile ? 40 : 56 + Math.sin(orbit * 2) * 10;
        orb1Ref.current.style.transform = `translate3d(${o1x}px, ${o1y}px, ${o1z * 32}px) scale(${0.8 + o1z * 0.35})`;
        orb1Ref.current.style.zIndex = o1z >= 0 ? "25" : "5";
        orb1Ref.current.style.opacity = `${0.55 + o1z * 0.35}`;
      }
      if (orb2Ref.current) {
        const o2x = Math.cos(orbit + Math.PI) * orbitRadius;
        const o2z = Math.sin(orbit + Math.PI);
        const o2y = mobile ? 52 : 70 + Math.cos(orbit * 2) * 10;
        orb2Ref.current.style.transform = `translate3d(${o2x}px, ${o2y}px, ${o2z * 32}px) scale(${0.8 + o2z * 0.35})`;
        orb2Ref.current.style.zIndex = o2z >= 0 ? "25" : "5";
        orb2Ref.current.style.opacity = `${0.55 + o2z * 0.35}`;
      }
      if (pedestalRingRef.current) {
        pedestalRingRef.current.style.transform = `rotateX(74deg) rotateZ(${orbit * 35}deg)`;
      }
      if (groundShadowRef.current) {
        const airFactor = Math.max(0, Math.min(1, -jumpLift / 48));
        const shadowScale = 1 - airFactor * 0.45;
        groundShadowRef.current.style.transform = `scale(${shadowScale})`;
        groundShadowRef.current.style.opacity = `${0.45 - airFactor * 0.25}`;
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("devicemotion", handleDeviceMotion);
      window.removeEventListener("resize", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
      cancelAnimationFrame(rafId);
      if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    };
  }, [mounted, dismissed]);

  const isSpinning = randomAction === "flip" || randomAction === "superflip";
  const isJumping =
    randomAction === "jump" ||
    isSpinning ||
    randomAction === "rocket" ||
    randomAction === "shake" ||
    (randomAction === "dance" && danceFrame === 2);

  // Clean, consistent pose mapping without rapid walk/idle flicker
  let activePoseSrc = "/assets/images/avatar-idle.png";
  if (isSpinning && isFlipBack) {
    activePoseSrc = "/assets/images/avatar-back.png";
  } else if (isSleeping || randomAction === "sleep") {
    activePoseSrc = "/assets/images/avatar-sleep.png";
  } else if (mode === "run" || mode === "walk") {
    activePoseSrc = "/assets/images/avatar-run.png";
  } else if (isJumping) {
    activePoseSrc = "/assets/images/avatar-jump.png";
  } else if (randomAction === "sprint_hop") {
    activePoseSrc = "/assets/images/avatar-run.png";
  } else if (randomAction === "wave" || (randomAction === "dance" && danceFrame === 0)) {
    activePoseSrc = "/assets/images/avatar-wave.png";
  } else if (randomAction === "dance" && danceFrame === 1) {
    activePoseSrc = "/assets/images/avatar-run.png";
  } else if (randomAction === "sit") {
    activePoseSrc = "/assets/images/avatar-sit.png";
  } else if (randomAction === "think") {
    activePoseSrc = "/assets/images/avatar-think.png";
  } else if (randomAction === "work" || randomAction === "code") {
    activePoseSrc = "/assets/images/avatar-work.png";
  } else if (randomAction === "watch") {
    activePoseSrc = "/assets/images/avatar-watch.png";
  } else if (randomAction === "stretch" || randomAction === "wake") {
    activePoseSrc = "/assets/images/avatar-stretch.png";
  } else if (randomAction === "relax") {
    activePoseSrc = "/assets/images/avatar-relax.png";
  } else if (randomAction === "explore" || randomAction === "curious") {
    activePoseSrc = "/assets/images/avatar-explore.png";
  } else if (randomAction === "confused") {
    activePoseSrc = "/assets/images/avatar-confused.png";
  }

  // Keep previous pose solid underneath before paint while incoming pose fades over it (0ms blank frames)
  useLayoutEffect(() => {
    if (lastPoseRef.current !== activePoseSrc) {
      const oldPose = lastPoseRef.current;
      lastPoseRef.current = activePoseSrc;
      setPrevPoseSrc(oldPose);
      if (prevPoseTimerRef.current) clearTimeout(prevPoseTimerRef.current);
      prevPoseTimerRef.current = setTimeout(() => {
        setPrevPoseSrc(null);
      }, 200);
    }
  }, [activePoseSrc]);

  useEffect(() => {
    return () => {
      if (prevPoseTimerRef.current) clearTimeout(prevPoseTimerRef.current);
    };
  }, []);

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

  return (
    <>
      {/* Stationary quick-close pill (desktop + mobile) */}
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
        ref={outerBuddyRef}
        data-testid="mini-prem-buddy"
        data-avatar-action={randomAction}
        data-avatar-mode={mode}
        data-avatar-facing={facing === 1 ? "right" : "left"}
        data-sleeping={isSleeping ? "true" : "false"}
        style={{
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
              transition={{ duration: 0.24, ease: "easeOut" }}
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
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
            setIsHovered(false);
          }}
        >
          {/* Orbiting 3D Particles */}
          <span
            ref={orb1Ref}
            aria-hidden="true"
            className="absolute w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee] pointer-events-none"
          />
          <span
            ref={orb2Ref}
            aria-hidden="true"
            className="absolute w-1.5 h-1.5 sm:w-2.5 sm:h-2.5 rounded-full bg-violet-500 shadow-[0_0_12px_#8b5cf6] pointer-events-none"
          />

          {/* Floating Hologram Badges */}
          <AnimatePresence>
            {(randomAction === "code" ||
              randomAction === "work" ||
              randomAction === "superflip" ||
              randomAction === "rocket" ||
              randomAction === "shake" ||
              randomAction === "think" ||
              randomAction === "confused") && (
              <motion.div
                key={`badge-${randomAction}`}
                initial={{ opacity: 0, scale: 0.75, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: [0, -4, 0] }}
                exit={{ opacity: 0, scale: 0.75 }}
                transition={{ duration: 0.35 }}
                style={{ transform: "translateZ(36px)" }}
                className="absolute -right-6 sm:-right-10 top-5 sm:top-7 z-30 px-1.5 sm:px-2 py-0.5 rounded-lg bg-slate-950/90 border border-cyan-400/60 text-[8px] sm:text-[9px] font-mono font-bold text-cyan-300 shadow-lg shadow-cyan-500/25 pointer-events-none"
              >
                {randomAction === "rocket"
                  ? "☁️ BOOST"
                  : randomAction === "superflip"
                  ? "⚡ 720°"
                  : randomAction === "shake"
                  ? "🫨 SHAKEN!"
                  : randomAction === "think"
                  ? "💭 ..."
                  : randomAction === "confused"
                  ? "? HMM"
                  : "<LWC />"}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sleepy Zzz Dream Particles strictly after 15s inactivity */}
          {isSleeping && (
            <div className="absolute -top-2 right-1 flex flex-col items-center pointer-events-none z-30">
              {["Z", "z", "z"].map((glyph, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, y: 6, scale: 0.7 }}
                  animate={{ opacity: [0, 0.9, 0], y: [-2, -22 - idx * 8], x: [0, idx % 2 === 0 ? 6 : -6], scale: [0.7, 1.05, 0.85] }}
                  transition={{ duration: 2.1, repeat: Infinity, delay: idx * 0.55 }}
                  className="text-[10px] sm:text-xs font-heading font-extrabold text-cyan-300 drop-shadow"
                >
                  {glyph}
                </motion.span>
              ))}
            </div>
          )}

          {/* Running / Rocket / Sprint Dust Puffs */}
          {(mode === "run" || randomAction === "sprint_hop" || randomAction === "rocket" || randomAction === "shake") && (
            <div
              className={`absolute bottom-2 ${
                randomAction === "rocket" ? "left-1/2 -translate-x-1/2" : facing === 1 ? "left-1" : "right-1"
              } flex gap-1 pointer-events-none z-20`}
            >
              <motion.span
                animate={{
                  opacity: [0.65, 0],
                  scale: [0.6, 1.5],
                  x: randomAction === "rocket" ? 0 : facing === 1 ? -12 : 12,
                  y: randomAction === "rocket" ? 12 : 0,
                }}
                transition={{ duration: 0.45, repeat: Infinity }}
                className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-cyan-400/65 blur-[1px]"
              />
              <motion.span
                animate={{
                  opacity: [0.5, 0],
                  scale: [0.5, 1.2],
                  x: randomAction === "rocket" ? 4 : facing === 1 ? -18 : 18,
                  y: randomAction === "rocket" ? 16 : 0,
                }}
                transition={{ duration: 0.5, repeat: Infinity, delay: 0.15 }}
                className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-violet-400/55 blur-[1px]"
              />
            </div>
          )}

          {/* True 3D Layered Character Assembly */}
          <button
            ref={stageTransformRef}
            type="button"
            onTouchStart={(e) => {
              e.stopPropagation();
              lastInteractionRef.current = performance.now();
              if (isSleepingRef.current) wakeFromSleep(true);
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              lastInteractionRef.current = performance.now();
              if (isSleepingRef.current) wakeFromSleep(true);
            }}
            onClick={(e) => {
              e.stopPropagation();
              lastInteractionRef.current = performance.now();
              if (isSleepingRef.current) {
                wakeFromSleep(true);
                return;
              }
              if (Date.now() - justWokeAtRef.current < 500) {
                return;
              }
              const dm =
                typeof window !== "undefined"
                  ? (window.DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> })
                  : undefined;
              dm?.requestPermission?.().catch(() => {});

              const now = Date.now();
              if (now - lastTapAtRef.current < 340) {
                lastTapAtRef.current = 0;
                triggerDoubleClickShow();
              } else {
                lastTapAtRef.current = now;
                triggerAction();
              }
            }}
            onDoubleClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              wakeFromSleep(false);
              triggerDoubleClickShow();
            }}
            aria-label="Tap or double-tap Mini Prem for 3D actions"
            title="Click for random 3D action • Double-click for Mega Spin & Dance!"
            style={{ transformStyle: "preserve-3d" }}
            className="relative z-10 w-16 h-20 sm:w-28 sm:h-32 md:w-32 md:h-36 flex items-end justify-center cursor-pointer focus:outline-none will-change-transform"
          >
            {/* Isolated scaleX wrapper (instant flip prevents scaleX(0) vanishing mid-turn) */}
            <div
              ref={facingWrapRef}
              data-testid="mini-prem-facing"
              style={{ transformStyle: "preserve-3d", transform: "scaleX(1)" }}
              className="relative w-full h-full flex items-end justify-center"
            >
              <style>{`@keyframes miniPremFadeIn { from { opacity: 0.2; } to { opacity: 1; } }`}</style>
              {POSE_URLS.map((src) => {
                const isActive = src === activePoseSrc;
                const isPrev = prevPoseSrc === src && src !== activePoseSrc;
                const showExtrusion = isActive || isPrev;
                const useFadeIn = isActive && !isSpinning && mode === "idle" && prevPoseSrc !== null;
                return (
                  <div
                    key={src}
                    style={{
                      transformStyle: "preserve-3d",
                      opacity: isActive || isPrev ? 1 : 0,
                      zIndex: isActive ? 20 : isPrev ? 10 : 0,
                      animation: useFadeIn ? "miniPremFadeIn 150ms ease-out forwards" : undefined,
                    }}
                    className="absolute inset-0 flex items-end justify-center pointer-events-none"
                  >
                    {showExtrusion && (
                      <>
                        {/* Deep Back Extrusion Slice */}
                        <img
                          src={src}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                          decoding="sync"
                          loading="eager"
                          style={{ transform: "translateZ(-8px)", filter: "brightness(0.2)" }}
                          className="absolute bottom-0 max-h-20 sm:max-h-32 md:max-h-36 w-auto object-contain opacity-65 pointer-events-none"
                        />
                        {/* Mid Rim-Light Extrusion Slice */}
                        <img
                          src={src}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                          decoding="sync"
                          loading="eager"
                          style={{ transform: "translateZ(-4px)", filter: "brightness(0.45) drop-shadow(0 0 6px rgba(34,211,238,0.45))" }}
                          className="absolute bottom-0 max-h-20 sm:max-h-32 md:max-h-36 w-auto object-contain opacity-80 pointer-events-none"
                        />
                      </>
                    )}
                    {/* Persistent Pre-Decoded Front Character Layer */}
                    <img
                      src={src}
                      alt={isActive ? "3D Mini Prem Avatar" : ""}
                      aria-hidden={!isActive}
                      draggable={false}
                      decoding="sync"
                      loading="eager"
                      style={{ transform: "translateZ(6px)" }}
                      className="relative max-h-20 sm:max-h-32 md:max-h-36 w-auto object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.45)] pointer-events-none"
                    />
                  </div>
                );
              })}
            </div>
          </button>

          {/* 3D Perspective Floor Pedestal Ring + Ground Shadow */}
          <div className="relative flex items-center justify-center -mt-2 pointer-events-none">
            <div
              ref={pedestalRingRef}
              className="w-11 h-11 sm:w-20 sm:h-20 md:w-22 md:h-22 rounded-full border-2 border-dashed border-cyan-400/50 shadow-[0_0_18px_rgba(34,211,238,0.3)] -my-5 sm:-my-8 md:-my-9"
            />
            <div
              ref={groundShadowRef}
              className="absolute w-8 sm:w-12 md:w-14 h-2 sm:h-2.5 rounded-full bg-black/50 blur-[3px]"
            />
          </div>
        </div>
      </div>
    </>
  );
}
