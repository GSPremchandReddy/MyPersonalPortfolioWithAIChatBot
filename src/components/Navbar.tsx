"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "./ThemeToggle";

const navItems = [
  { name: "Home", href: "/#home" },
  { name: "About", href: "/#about" },
  { name: "Experience", href: "/#experience" },
  { name: "Skills", href: "/#skills" },
  { name: "Projects", href: "/#projects" },
  { name: "Blog", href: "/blog" },
  { name: "Resume", href: "/#resume" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Simple active section detection for homepage
      if (pathname === "/") {
        const sections = ["home", "about", "experience", "skills", "projects", "resume", "contact"];
        for (const section of sections) {
          const el = document.getElementById(section);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= 120 && rect.bottom >= 120) {
              setActiveSection(section);
              break;
            }
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileMenuOpen(false);
    
    if (href.startsWith("/#") && pathname === "/") {
      e.preventDefault();
      const id = href.replace("/#", "");
      const element = document.getElementById(id);
      if (element) {
        const yOffset = -80; // offset for sticky navbar
        const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "py-3 bg-white/70 dark:bg-[#0A0A0F]/75 backdrop-blur-md shadow-lg shadow-purple-500/5 border-b border-slate-200/20 dark:border-white/5"
          : "py-6 bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="group flex items-center gap-2 focus:outline-none">
          <motion.div 
            className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-cyan-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-violet-500/20"
            whileHover={{ rotate: 10, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            P
          </motion.div>
          <div className="flex flex-col">
            <span className="font-heading font-bold text-base leading-none tracking-tight text-slate-800 dark:text-slate-100 group-hover:text-violet-500 dark:group-hover:text-violet-400 transition-colors">
              Prem.dev
            </span>
            <span className="font-sans text-[10px] text-slate-500 dark:text-slate-400 leading-none mt-1">
              Salesforce Architect In-Making
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <ul className="flex items-center gap-6">
            {navItems.map((item) => {
              const isBlog = item.href === "/blog";
              const isActive = isBlog 
                ? pathname.startsWith("/blog")
                : pathname === "/" && activeSection === item.href.replace("/#", "");

              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className={`relative font-heading text-sm font-medium py-2 transition-colors focus:outline-none ${
                      isActive
                        ? "text-violet-600 dark:text-violet-400"
                        : "text-slate-600 dark:text-slate-300 hover:text-violet-500 dark:hover:text-violet-400"
                    }`}
                  >
                    {item.name}
                    {isActive && (
                      <motion.span
                        layoutId="activeNavLine"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-600 to-cyan-400 rounded-full"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="h-5 w-[1px] bg-slate-300/30 dark:bg-white/10" />

          <div className="flex items-center gap-4">
            <ThemeToggle />
            
            <Link
              href="/#contact"
              onClick={(e) => handleNavClick(e, "/#contact")}
              className="px-5 py-2.5 rounded-full font-heading text-xs font-semibold bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-700 hover:to-cyan-600 text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 transition-all duration-300 flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-violet-500/50"
            >
              Get In Touch
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </nav>

        {/* Mobile Navbar controls */}
        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-10 h-10 rounded-full flex items-center justify-center glass-panel shadow-sm text-slate-800 dark:text-slate-200 focus:outline-none"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-down Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-x-0 top-[70px] bottom-0 z-40 bg-slate-50/95 dark:bg-[#0A0A0F]/95 backdrop-blur-lg border-t border-slate-200/20 dark:border-white/5 md:hidden flex flex-col justify-between p-8"
          >
            <nav className="flex flex-col gap-6 mt-4">
              <ul className="flex flex-col gap-5">
                {navItems.map((item, index) => {
                  const isBlog = item.href === "/blog";
                  const isActive = isBlog 
                    ? pathname.startsWith("/blog")
                    : pathname === "/" && activeSection === item.href.replace("/#", "");

                  return (
                    <motion.li
                      key={item.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        href={item.href}
                        onClick={(e) => handleNavClick(e, item.href)}
                        className={`text-2xl font-heading font-semibold flex items-center justify-between ${
                          isActive
                            ? "text-violet-600 dark:text-violet-400"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {item.name}
                        {isActive && (
                          <span className="w-2 h-2 rounded-full bg-violet-600 dark:bg-violet-400" />
                        )}
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col gap-4 mb-8"
            >
              <Link
                href="/#contact"
                onClick={(e) => handleNavClick(e, "/#contact")}
                className="w-full py-4 rounded-2xl text-center font-heading font-semibold bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/20 transition-all duration-300 flex items-center justify-center gap-2"
              >
                Get In Touch
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
