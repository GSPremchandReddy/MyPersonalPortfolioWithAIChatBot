"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function CustomCursor() {
  const [mounted, setMounted] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Outer Ring Coordinates & Springs
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  
  const springConfig = { damping: 40, stiffness: 400, mass: 0.4 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  // Inner Dot Coordinates & Springs (Declared at top level to satisfy React Rules of Hooks)
  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);
  
  const dotXSpring = useSpring(dotX, { damping: 50, stiffness: 600 });
  const dotYSpring = useSpring(dotY, { damping: 50, stiffness: 600 });

  // Soft trailing aura coordinates
  const auraX = useMotionValue(-200);
  const auraY = useMotionValue(-200);
  const auraXSpring = useSpring(auraX, { damping: 32, stiffness: 160, mass: 0.8 });
  const auraYSpring = useSpring(auraY, { damping: 32, stiffness: 160, mass: 0.8 });

  useEffect(() => {
    setMounted(true);

    // Only enable custom cursor on desktop/non-touch devices
    const hasTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (hasTouch) return;

    setIsVisible(true);

    const moveCursor = (e: MouseEvent) => {
      // Outer ring center aligned with cursor
      cursorX.set(e.clientX - 12);
      cursorY.set(e.clientY - 12);
      
      // Inner dot center aligned with cursor
      dotX.set(e.clientX - 3);
      dotY.set(e.clientY - 3);

      // Soft trailing aura centered on cursor
      auraX.set(e.clientX - 48);
      auraY.set(e.clientY - 48);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // If hovering over an image element or inside the main profile photo container, disable custom cursor rendering
      const isOverImage = 
        target.tagName === "IMG" || 
        target.closest("img") || 
        target.closest(".glass-card img") || 
        target.closest("[class*='rounded-full'] img");

      if (isOverImage) {
        setIsVisible(false);
        return;
      } else {
        setIsVisible(true);
      }

      const isClickable = 
        target.tagName === "A" || 
        target.tagName === "BUTTON" || 
        target.closest("a") || 
        target.closest("button") ||
        target.closest(".clickable") ||
        target.getAttribute("role") === "button";
      
      setHovered(!!isClickable);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleMouseEnter = () => {
      setIsVisible(true);
    };

    window.addEventListener("mousemove", moveCursor);
    window.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      window.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [cursorX, cursorY, dotX, dotY, auraX, auraY]);

  if (!mounted || !isVisible) return null;

  return (
    <>
      {/* Soft Trailing Glow Aura */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 w-24 h-24 rounded-full bg-gradient-to-tr from-violet-500/20 to-cyan-400/20 blur-2xl pointer-events-none z-40 hidden md:block"
        style={{
          x: auraXSpring,
          y: auraYSpring,
        }}
      />
      {/* Outer Ring Cursor */}
      <motion.div
        className="fixed top-0 left-0 w-6 h-6 rounded-full border border-violet-500 pointer-events-none z-50 shadow-sm hidden md:block"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
        }}
        animate={{
          scale: hovered ? 1.8 : 1,
          backgroundColor: hovered ? "rgba(139, 92, 246, 0.15)" : "rgba(139, 92, 246, 0)",
          borderColor: hovered ? "rgba(6, 182, 212, 0.8)" : "rgba(139, 92, 246, 0.7)",
        }}
        transition={{ type: "spring", stiffness: 500, damping: 28 }}
      />
      {/* Inner Dot Cursor */}
      <motion.div
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-cyan-400 pointer-events-none z-50 shadow-sm hidden md:block"
        style={{
          x: dotXSpring,
          y: dotYSpring,
        }}
        animate={{
          scale: hovered ? 0.5 : 1,
        }}
        transition={{ type: "spring", stiffness: 600, damping: 30 }}
      />
    </>
  );
}
