"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Square,
  Volume2,
  Sparkles,
  Award,
  CheckCircle2,
  Briefcase,
  GraduationCap,
  Download,
  Mail,
  Phone,
  Calendar,
  Cloud,
  Workflow,
  ShieldCheck,
  Zap,
  UserCheck,
  Brain,
  Clock,
  Code2
} from "lucide-react";
import { Linkedin } from "@/components/BrandIcons";

interface RecruiterModeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// 7 Steps Data Definition
const STEPS = [
  { id: 1, title: "30s Introduction", subtitle: "Candidate Profile & Voice Intro" },
  { id: 2, title: "Top Skills", subtitle: "Core Technical Expertise" },
  { id: 3, title: "Featured Projects", subtitle: "Salesforce Implementations" },
  { id: 4, title: "Certifications", subtitle: "Salesforce Verified Credentials" },
  { id: 5, title: "Resume Summary", subtitle: "Qualifications & Track Record" },
  { id: 6, title: "Why Hire Me?", subtitle: "Core Value & Strengths" },
  { id: 7, title: "Contact & Schedule", subtitle: "Connect & Book Interview" }
];

// Step 2: Required Skills
const TOP_SKILLS = [
  { name: "Apex", level: 92, category: "Backend", desc: "Triggers, Batch Apex, Queueable, SLA & Case Automation, Copado Deployments, Test Coverage (>90%)" },
  { name: "Lightning Web Components (LWC)", level: 94, category: "Frontend", desc: "Dynamic UI, Reactive Wire Adapters, Custom Events, LMS, CSS Styling" },
  { name: "Service Cloud & Salesforce Admin", level: 92, category: "Service Cloud", desc: "Omni-Channel (Presence Statuses, Queues, Routing, Omni-Supervisor), Entitlements & Milestones, Security Model" },
  { name: "Flows", level: 92, category: "Automation", desc: "Screen Flows, Record-Triggered Flows, SLA Calculations, Case Re-open Automation, Subflows" },
  { name: "SOQL", level: 90, category: "Database", desc: "Bulkified queries, Aggregate queries, Relationship queries, Index optimization" },
  { name: "OmniStudio", level: 88, category: "Industry Cloud", desc: "OmniScripts, DataMappers, Integration Procedures, OmniScript APIs" },
  { name: "JavaScript", level: 88, category: "Core Web", desc: "ES6+, Promises, Async/Await, DOM manipulation, Component state" },
  { name: "HTML/CSS", level: 90, category: "Core Web", desc: "Semantic HTML5, Responsive Flexbox/Grid, Vanilla CSS, Animations" },
  { name: "Salesforce CRM Analytics", level: 86, category: "Analytics", desc: "Tableau CRM dashboards, SAQL, Dataflows, Lens creation, Executive reporting" }
];

// Step 3: Featured Projects
const FEATURED_PROJECTS = [
  {
    title: "1. Service Cloud Omni-Channel & SLA Stabilization",
    problem: "Service teams needed structured case routing, real-time agent capacity visibility, and automated Service Level Agreement (SLA) tracking including Case Re-open handling.",
    solution: "Implemented end-to-end Salesforce Omni-Channel configuration alongside Service Cloud Entitlements and Milestones, backed by Apex classes and Flows for SLA calculations and Case automation.",
    contribution: "Configured Presence Statuses, Queues, Routing Configurations, and Omni-Supervisor. Built Service Cloud SLA management with Entitlements and Milestones. Developed Apex classes and Flows for SLA calculations, Case automation, and Case Re-open automation, and contributed to technical documentation, testing, and Copado deployments.",
    impact: "Streamlined case routing, agent management, and SLA Stabilization across Service Cloud operations with repeatable Copado release deployments.",
    technologies: ["Service Cloud", "Omni-Channel", "Entitlements & Milestones", "Apex", "Flows", "Copado"]
  },
  {
    title: "2. OmniScript-Driven Quote Creation with Custom LWC Integration",
    problem: "Sales users needed a guided quote creation process that validated business rules, fetched related data dynamically, and minimized manual data entry while supporting multiple quote scenarios.",
    solution: "Designed an OmniStudio-based Quote Creation solution using OmniScript, Integration Procedures, and DataMappers. Embedded custom Lightning Web Components inside the OmniScript to provide an interactive user experience for quote creation and equipment selection.",
    contribution: "Developed reusable LWCs integrated with OmniScript. Exchanged data between LWC and OmniScript using OmniScript APIs. Invoked OmniScript from Lightning components for seamless navigation. Implemented dynamic validations and conditional UI rendering. Built Integration Procedures and DataMappers to create Quote records and retrieve dependent data.",
    impact: "Reduced manual effort, improved data accuracy, and provided a guided quote creation experience with reusable, scalable OmniStudio components.",
    technologies: ["OmniStudio", "OmniScript", "Integration Procedures", "DataMappers", "LWC", "Apex"]
  },
  {
    title: "3. Multi-Template PDF Document Generation using OmniStudio",
    problem: "Different quote scenarios required different document templates, but users needed a single consolidated PDF instead of multiple individual documents.",
    solution: "Extended the standard Multi Doc - DOCX (LWC) OmniScript to support dynamic multi-template document generation. Built a metadata-driven template selection process, generated multiple documents based on business rules, merged them into a single PDF, and attached the final document automatically.",
    contribution: "Extended the OOTB Multi Doc OmniScript. Built Integration Procedures and DataMappers for dynamic template selection. Used Custom Metadata for configurable template mapping. Developed Apex Remote Action to merge generated PDFs. Automated cleanup of intermediate documents after successful merge.",
    impact: "Delivered a fully automated document generation framework that reduced manual document handling and made adding new templates configuration-driven instead of code-driven.",
    technologies: ["OmniStudio", "Multi Doc DOCX", "Custom Metadata", "Apex Remote Action", "PDF Merge"]
  },
  {
    title: "4. Metadata-Driven Dynamic Quote Flow using OmniStudio",
    problem: "Different quote types required different screens, validations, and processing logic. Hardcoding these rules would make future enhancements difficult.",
    solution: "Implemented a dynamic OmniStudio solution using OmniScripts, Integration Procedures, DataMappers, and configurable metadata to drive routing, validations, field population, and quote processing based on user selections and business conditions.",
    contribution: "Designed conditional OmniScript navigation. Configured DataMappers and Integration Procedures for dynamic data retrieval. Implemented dependent field logic and validations. Integrated custom LWCs for enhanced user interaction. Built reusable components to support multiple quote scenarios with minimal configuration changes.",
    impact: "Created a flexible, maintainable quote process that can adapt to changing business requirements with significantly less development effort.",
    technologies: ["OmniStudio", "Dynamic Routing", "Integration Procedures", "DataMappers", "LWC"]
  }
];

// Step 4: Exact 6 Certifications requested by User
const CERTIFICATIONS = [
  {
    title: "Salesforce Certified Administrator",
    code: "ADM-201",
    issuer: "Salesforce",
    badgeColor: "from-cyan-500 to-blue-600",
    skills: ["Security Architecture", "Flow Automation", "Data Management", "CRM Config"],
    icon: ShieldCheck
  },
  {
    title: "Salesforce Certified Platform Developer I",
    code: "PD1",
    issuer: "Salesforce",
    badgeColor: "from-blue-600 to-indigo-600",
    skills: ["Apex Development", "LWC Framework", "SOQL/SOSL", "Process Automation"],
    icon: Cloud
  },
  {
    title: "Salesforce Certified AI Associate",
    code: "AI-101",
    issuer: "Salesforce",
    badgeColor: "from-emerald-500 to-teal-600",
    skills: ["Generative AI", "Einstein AI", "Prompt Engineering", "Ethical AI"],
    icon: Brain
  },
  {
    title: "Salesforce Certified Agentforce Specialist",
    code: "AGENT",
    issuer: "Salesforce",
    badgeColor: "from-violet-600 to-purple-600",
    skills: ["Agentforce", "Autonomous Agents", "Prompt Builder", "Action Execution"],
    icon: Sparkles
  },
  {
    title: "Salesforce Certified Service Cloud Consultant",
    code: "SERVICE",
    issuer: "Salesforce",
    badgeColor: "from-amber-500 to-orange-600",
    skills: ["Case Management", "Service Console", "Knowledge Base", "Omni-Channel"],
    icon: Workflow
  },
  {
    title: "Salesforce Certified Field Service Consultant",
    code: "FSL",
    issuer: "Salesforce",
    badgeColor: "from-indigo-600 to-sky-600",
    skills: ["Work Orders", "Service Resource Scheduling", "FSL Mobile", "Assets & Parts"],
    icon: Award
  }
];

// Step 6: Why Hire Me Pillars
const WHY_HIRE_ME = [
  {
    icon: Code2,
    title: "Strong Salesforce Development",
    desc: "3+ years of expertise across Service Cloud, Omni-Channel, Apex, LWC, Flows, and OmniStudio. I write bulkified, limit-safe code built for scale."
  },
  {
    icon: Brain,
    title: "Analytical Problem-Solving",
    desc: "Deep-dive diagnostic approach. I dissect complex business requirements and architect clean, maintainable technical solutions."
  },
  {
    icon: ShieldCheck,
    title: "Clean Coding & Standards",
    desc: "Strict adherence to Salesforce governor limit best practices, design patterns, modular architecture, and high test coverage."
  },
  {
    icon: Zap,
    title: "Fast Learner & Adaptable",
    desc: "Rapid mastery of new Salesforce releases, OmniStudio, FSL, and modern web tech. Self-starter who thrives in agile teams."
  },
  {
    icon: UserCheck,
    title: "Team Collaboration",
    desc: "Clear communication, active listener, and proactive collaborator with cross-functional stakeholders, QA, and business leads."
  }
];

// Voice Introduction Script (Strictly NO mention of FlexCards)
const VOICE_SCRIPT = `Hello! I am Siva Premchand Reddy Goluguri, a Salesforce Developer currently working at IDEEO on Omni-Channel and SLA Stabilization, following three years as a Salesforce Developer and Administrator at Tech Mahindra. I specialize in high-performance Lightning Web Components, scalable Apex backend logic, OmniStudio OmniScripts and Integration Procedures, Field Service Lightning integrations, Service Cloud Omni-Channel, Entitlements and Milestones, and Copado deployments. Graduating with an 8.9 CGPA in Computer Science, I blend deep problem-solving skills with clean coding standards to build cloud solutions that drive real business impact. Thank you for taking time to review my profile!`;

export default function RecruiterModeModal({ isOpen, onClose }: RecruiterModeModalProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [voiceProgress, setVoiceProgress] = useState(0);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasBoundaryRef = useRef(false);
  const voiceResetTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const clearProgressTimer = useCallback(() => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    if (voiceResetTimeoutRef.current) {
      clearTimeout(voiceResetTimeoutRef.current);
      voiceResetTimeoutRef.current = null;
    }
  }, []);

  // Stop speech when closing or changing steps
  const stopVoice = useCallback(() => {
    clearProgressTimer();
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingVoice(false);
    setVoiceProgress(0);
  }, [clearProgressTimer]);

  const goToStep = useCallback((step: number) => {
    stopVoice();
    setCurrentStep(step);
  }, [stopVoice]);

  useEffect(() => {
    return () => {
      clearProgressTimer();
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentStep, isOpen, clearProgressTimer]);

  // Preload browser voices on mount
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Helper to strictly find a Male Voice across Desktop and Mobile (Android / Chrome / iOS)
  const getBestMaleVoice = (): SpeechSynthesisVoice | null => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const maleKeywords = [
      "david", "mark", "george", "james", "richard", "guy", "paul", "sam",
      "edward", "male", "man", "alex", "fred", "daniel", "brian", "oliver", "gordon",
      "google us english male", "google uk english male", "iom", "sfg"
    ];
    const femaleKeywords = [
      "zira", "jenny", "hazel", "catherine", "linda", "susan", "eva", "aria",
      "samantha", "victoria", "karen", "female", "woman", "girl"
    ];

    // 1. Preferred: English voice with explicit male keyword and NO female keyword
    let selected = voices.find((v) => {
      const name = v.name.toLowerCase();
      const isEn = v.lang.toLowerCase().startsWith("en");
      const hasMale = maleKeywords.some((kw) => name.includes(kw));
      const hasFemale = femaleKeywords.some((kw) => name.includes(kw));
      return isEn && hasMale && !hasFemale;
    });

    // 2. Any language voice with explicit male keyword
    if (!selected) {
      selected = voices.find((v) => {
        const name = v.name.toLowerCase();
        const hasMale = maleKeywords.some((kw) => name.includes(kw));
        const hasFemale = femaleKeywords.some((kw) => name.includes(kw));
        return hasMale && !hasFemale;
      });
    }

    // 3. Any English voice that is NOT female
    if (!selected) {
      selected = voices.find((v) => {
        const name = v.name.toLowerCase();
        const isEn = v.lang.toLowerCase().startsWith("en");
        const hasFemale = femaleKeywords.some((kw) => name.includes(kw));
        return isEn && !hasFemale;
      });
    }

    return selected || null;
  };

  // Handle Speech Synthesis - Male Voice & Universal Progress Bar Guarantee
  const handleToggleVoice = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }

    if (isPlayingVoice) {
      stopVoice();
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(VOICE_SCRIPT);
    utterance.rate = 0.92; // Natural pace
    utterance.volume = 1;

    // Pick Male English voice explicitly
    const maleVoice = getBestMaleVoice();
    if (maleVoice) {
      utterance.voice = maleVoice;
    }

    // Mobile & Android pitch adjustment to guarantee deep male tone
    const isMobile = typeof navigator !== "undefined" && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) {
      utterance.pitch = 0.55; // Lower pitch significantly on mobile Chrome/Android engines to force deep male voice
    } else {
      utterance.pitch = maleVoice ? 0.82 : 0.6; // Deep male cadence on desktop
    }

    utterance.onstart = () => {
      hasBoundaryRef.current = false;
      setIsPlayingVoice(true);
      setVoiceProgress(0);
      clearProgressTimer();

      // Dynamic duration fallback scaled by actual script word count & speech rate
      // (used smoothly while browser omits word boundary events; caps at 96% until onend)
      const wordCount = VOICE_SCRIPT.trim().split(/\s+/).length;
      const estimatedDuration = Math.round((wordCount / 2.25 / utterance.rate) * 1000);
      const startTime = Date.now();

      progressIntervalRef.current = setInterval(() => {
        if (hasBoundaryRef.current) return;
        const elapsed = Date.now() - startTime;
        const calcProgress = Math.min((elapsed / estimatedDuration) * 96, 96);
        setVoiceProgress((prev) => Math.max(prev, calcProgress));
      }, 120);
    };

    utterance.onboundary = (event) => {
      if (event.name === "word") {
        hasBoundaryRef.current = true;
        const charPercentage = (event.charIndex / VOICE_SCRIPT.length) * 99;
        setVoiceProgress((prev) => Math.max(prev, Math.min(charPercentage, 99)));
      }
    };

    utterance.onend = () => {
      clearProgressTimer();
      setVoiceProgress(100);
      voiceResetTimeoutRef.current = setTimeout(() => {
        setIsPlayingVoice(false);
        setVoiceProgress(0);
      }, 850);
    };

    utterance.onerror = () => {
      clearProgressTimer();
      setIsPlayingVoice(false);
      setVoiceProgress(0);
    };

    speechUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  // Reset step and stop speech when closing the tour
  const handleClose = useCallback(() => {
    stopVoice();
    setCurrentStep(1);
    onClose();
  }, [stopVoice, onClose]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") {
        handleClose();
      } else if (e.key === "ArrowRight") {
        if (currentStep < STEPS.length) goToStep(currentStep + 1);
      } else if (e.key === "ArrowLeft") {
        if (currentStep > 1) goToStep(currentStep - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, currentStep, handleClose, goToStep]);

  if (!isOpen) return null;

  const activeStepMeta = STEPS[currentStep - 1];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-xl overflow-y-auto"
      >
        {/* Main Modal Shell Container */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="relative w-full max-w-5xl bg-slate-900/90 dark:bg-slate-950/95 border border-slate-700/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh] text-slate-100"
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between px-5 sm:px-8 py-4 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md z-20">
            {/* Left: Badge & Step info */}
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-md shadow-violet-500/20">
                <Sparkles className="w-3.5 h-3.5" />
                Recruiter Mode (5 Min Tour)
              </span>
              <span className="hidden sm:inline-block h-4 w-[1px] bg-slate-700" />
              <span className="text-xs font-semibold text-slate-400">
                Step <strong className="text-violet-400 font-bold">{currentStep}</strong> of {STEPS.length}
              </span>
            </div>

            {/* Right: Close / Skip Tour button */}
            <button
              onClick={handleClose}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700 cursor-pointer focus:outline-none"
            >
              <X className="w-4 h-4" />
              <span>Exit Tour</span>
            </button>
          </div>

          {/* Top Progress Bar */}
          <div className="w-full bg-slate-800/60 h-1.5 relative overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400"
              initial={{ width: "0%" }}
              animate={{ width: `${(currentStep / STEPS.length) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>

          {/* Subheader Step Selector Bar */}
          <div className="hidden md:flex items-center justify-between px-8 py-3 bg-slate-900/40 border-b border-slate-800/40 text-xs">
            {STEPS.map((step) => {
              const isActive = step.id === currentStep;
              const isCompleted = step.id < currentStep;
              return (
                <button
                  key={step.id}
                  onClick={() => goToStep(step.id)}
                  className={`flex items-center gap-2 px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                    isActive
                      ? "text-cyan-400 font-bold bg-slate-800/80 border border-cyan-500/30"
                      : isCompleted
                      ? "text-slate-400 hover:text-slate-200"
                      : "text-slate-600 hover:text-slate-400"
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isActive
                        ? "bg-cyan-500 text-slate-950"
                        : isCompleted
                        ? "bg-violet-600/30 text-violet-300"
                        : "bg-slate-800 text-slate-500"
                    }`}
                  >
                    {isCompleted ? "✓" : step.id}
                  </span>
                  <span>{step.title}</span>
                </button>
              );
            })}
          </div>

          {/* Body Content Area (Scrollable) */}
          <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
            {/* Step Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800/50">
              <div>
                <span className="text-[11px] font-bold text-violet-400 uppercase tracking-widest">
                  Step {currentStep} • {activeStepMeta.subtitle}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-0.5">
                  {activeStepMeta.title}
                </h2>
              </div>
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>Estimated reading: ~45 sec</span>
              </div>
            </div>

            {/* STEP CONTENT SWITCHING */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* STEP 1: 30-Second Introduction & Voice Portfolio */}
                {currentStep === 1 && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Candidate Photo & Quick Badges */}
                    <div className="lg:col-span-5 flex flex-col items-center text-center gap-4">
                      <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full p-1.5 bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-400 shadow-xl shadow-violet-500/20">
                        <div className="relative w-full h-full rounded-full overflow-hidden border-2 border-slate-900">
                          <Image
                            src="/assets/images/1000493349.jpg"
                            alt="Siva Premchand Reddy"
                            fill
                            className="object-cover"
                          />
                        </div>
                        <span className="absolute bottom-2 right-2 w-4 h-4 bg-emerald-500 border-2 border-slate-900 rounded-full" title="Available for Hiring" />
                      </div>

                      <div>
                        <h3 className="text-xl font-bold text-white font-heading">
                          Siva Premchand Reddy Goluguri
                        </h3>
                        <p className="text-sm text-violet-400 font-semibold mt-0.5">
                          Salesforce Developer
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          IDEEO (Current) • Ex-Tech Mahindra | Hyderabad, India
                        </p>
                      </div>

                      {/* Stats Pills */}
                      <div className="grid grid-cols-3 gap-2 w-full max-w-sm mt-2 text-center">
                        <div className="p-2.5 rounded-2xl bg-slate-800/60 border border-slate-700/50">
                          <span className="block text-base font-extrabold text-white">3+ Yrs</span>
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">Experience</span>
                        </div>
                        <div className="p-2.5 rounded-2xl bg-slate-800/60 border border-slate-700/50">
                          <span className="block text-base font-extrabold text-cyan-400">8.9</span>
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">B.Tech CGPA</span>
                        </div>
                        <div className="p-2.5 rounded-2xl bg-slate-800/60 border border-slate-700/50">
                          <span className="block text-base font-extrabold text-violet-400">6x</span>
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">Certs</span>
                        </div>
                      </div>
                    </div>

                    {/* Intro Details & Voice Portfolio Box */}
                    <div className="lg:col-span-7 space-y-6">
                      <div className="p-6 rounded-2xl bg-slate-800/40 border border-slate-700/60 space-y-4">
                        <h4 className="text-base font-bold text-white flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-violet-400" />
                          Executive Briefing
                        </h4>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          Hello! I am a passionate <strong>Salesforce Developer</strong> currently at <strong>IDEEO</strong> (focusing on <strong>Omni-Channel &amp; SLA Stabilization</strong>), following 3+ years of hands-on industry experience building scalable enterprise cloud solutions at <strong>Tech Mahindra</strong>.
                        </p>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          My core expertise spans <strong>Lightning Web Components (LWC)</strong>, <strong>Apex</strong> (triggers, batch processing, queueable framework), <strong>OmniStudio</strong> (OmniScripts, DataMappers, Integration Procedures), <strong>Flow Automation</strong>, <strong>Field Service Lightning (FSL)</strong>, <strong>Service Cloud Omni-Channel</strong>, and <strong>Entitlements &amp; Milestones</strong>.
                        </p>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          Graduating with an <strong>8.9 CGPA in Computer Science</strong>, I combine strong computer science fundamentals with modern software craftsmanship to build clean, maintainable, and user-centric systems.
                        </p>
                      </div>

                      {/* Interactive Voice Portfolio Box */}
                      <div className="p-5 rounded-2xl bg-gradient-to-r from-violet-950/40 via-indigo-950/40 to-slate-900/60 border border-violet-500/30 space-y-3">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-600/20 flex items-center justify-center text-violet-400">
                              <Volume2 className="w-5 h-5" />
                            </div>
                            <div>
                              <h5 className="text-sm font-bold text-white">Voice Intro Portfolio (30-Sec Audio)</h5>
                              <p className="text-[11px] text-slate-400">Listen to Prem&apos;s audio introduction narration</p>
                            </div>
                          </div>

                          {/* Play / Stop Audio Button */}
                          <button
                            onClick={handleToggleVoice}
                            className={`px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-md ${
                              isPlayingVoice
                                ? "bg-rose-600 hover:bg-rose-700 text-white"
                                : "bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white shadow-violet-500/20"
                            }`}
                          >
                            {isPlayingVoice ? (
                              <>
                                <Square className="w-3.5 h-3.5 fill-current" />
                                Stop Voice
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5 fill-current" />
                                Play Voice Intro
                              </>
                            )}
                          </button>
                        </div>

                        {/* Speech Waveform / Progress bar */}
                        {isPlayingVoice && (
                          <div className="space-y-2 pt-1">
                            <div className="flex items-center justify-between text-[10px] text-slate-400">
                              <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
                                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                                Speaking Narration...
                              </span>
                              <span>{Math.round(voiceProgress)}%</span>
                            </div>
                            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-200"
                                style={{ width: `${voiceProgress}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: Top Skills */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <p className="text-sm text-slate-300">
                      Siva Premchand Reddy possesses comprehensive expertise across Salesforce backend development, frontend components, industry cloud tools, and CRM Analytics.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {TOP_SKILLS.map((skill, idx) => (
                        <motion.div
                          key={skill.name}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: idx * 0.04 }}
                          whileHover={{ y: -3 }}
                          className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 hover:border-violet-500/40 transition-all flex flex-col justify-between group"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-violet-950/60 text-violet-300 border border-violet-700/40">
                                {skill.category}
                              </span>
                              <span className="text-xs font-bold text-cyan-400">{skill.level}%</span>
                            </div>
                            <h4 className="font-bold text-white text-base font-heading group-hover:text-cyan-300 transition-colors">
                              {skill.name}
                            </h4>
                            <p className="text-xs text-slate-400 mt-2 leading-relaxed font-sans">
                              {skill.desc}
                            </p>
                          </div>

                          <div className="w-full bg-slate-700/50 h-1.5 rounded-full overflow-hidden mt-4">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${skill.level}%` }}
                              transition={{ duration: 0.8, ease: "easeOut" }}
                              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 3: Featured Projects */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <p className="text-sm text-slate-300">
                      Here are Prem&apos;s featured Salesforce enterprise projects detailing business problems, solutions, technical contributions, and impact:
                    </p>

                    <div className="grid grid-cols-1 gap-6">
                      {FEATURED_PROJECTS.map((proj, idx) => (
                        <motion.div
                          key={proj.title}
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.35, delay: idx * 0.06 }}
                          className="p-6 rounded-2xl bg-slate-800/40 border border-slate-700/60 hover:border-violet-500/30 transition-all space-y-4"
                        >
                          <h4 className="text-lg font-bold text-white font-heading border-b border-slate-700/40 pb-3">
                            {proj.title}
                          </h4>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-700/40 space-y-1">
                              <span className="font-bold text-rose-400 uppercase tracking-wider block text-[10px]">
                                BUSINESS PROBLEM
                              </span>
                              <p className="text-slate-300 leading-relaxed font-sans">{proj.problem}</p>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-700/40 space-y-1">
                              <span className="font-bold text-emerald-400 uppercase tracking-wider block text-[10px]">
                                SOLUTION IMPLEMENTED
                              </span>
                              <p className="text-slate-300 leading-relaxed font-sans">{proj.solution}</p>
                            </div>

                            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-700/40 space-y-1 md:col-span-2">
                              <span className="font-bold text-violet-400 uppercase tracking-wider block text-[10px]">
                                MY CONTRIBUTION
                              </span>
                              <p className="text-slate-300 leading-relaxed font-sans">{proj.contribution}</p>
                            </div>

                            <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20 space-y-1 md:col-span-2">
                              <span className="font-bold text-cyan-300 uppercase tracking-wider block text-[10px]">
                                IMPACT
                              </span>
                              <p className="text-cyan-100 font-semibold font-sans">{proj.impact}</p>
                            </div>
                          </div>

                          <div className="pt-2 flex flex-wrap gap-1.5">
                            {proj.technologies.map((tech) => (
                              <span
                                key={tech}
                                className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-lg bg-slate-700/60 text-slate-300 border border-slate-600/40"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 4: Certifications */}
                {currentStep === 4 && (
                  <div className="space-y-6">
                    <p className="text-sm text-slate-300">
                      Siva Premchand Reddy holds 6 official Salesforce certifications validating technical expertise across development, administration, AI, Agentforce, and Cloud consulting:
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {CERTIFICATIONS.map((cert) => {
                        const Icon = cert.icon;
                        return (
                          <motion.div
                            key={cert.title}
                            whileHover={{ y: -4 }}
                            className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex flex-col justify-between space-y-4"
                          >
                            <div className="space-y-3">
                              <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${cert.badgeColor} flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
                                <Icon className="w-5.5 h-5.5" />
                              </div>
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                  {cert.issuer} • {cert.code}
                                </span>
                                <h4 className="text-sm font-bold text-white font-heading mt-0.5">
                                  {cert.title}
                                </h4>
                                <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold text-emerald-400">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Active & Verified
                                </span>
                              </div>
                            </div>

                            <div className="pt-3 border-t border-slate-700/40">
                              <div className="flex flex-wrap gap-1">
                                {cert.skills.map((s) => (
                                  <span
                                    key={s}
                                    className="px-2 py-0.5 text-[9px] font-bold rounded bg-violet-950/40 text-violet-200 border border-violet-800/40"
                                  >
                                    {s}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 5: Resume Summary */}
                {currentStep === 5 && (
                  <div className="space-y-6">
                    {/* Download CTA Banner */}
                    <div className="p-5 rounded-2xl bg-gradient-to-r from-violet-900/40 via-indigo-900/40 to-slate-900/60 border border-violet-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <h4 className="text-base font-bold text-white font-heading">
                          Official Resume Available
                        </h4>
                        <p className="text-xs text-slate-300 mt-1">
                          Download a copy of Siva Premchand Reddy&apos;s resume (.PDF format) for offline review.
                        </p>
                      </div>
                      <a
                        href="/assets/documents/Siva_Premchand_Reddy_Resume.pdf"
                        download="Siva_Premchand_Reddy_Resume.pdf"
                        className="px-5 py-3 rounded-full text-xs font-bold bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white shadow-lg shadow-violet-500/20 flex items-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        Download Resume (.PDF)
                      </a>
                    </div>

                    {/* Resume Highlights Table */}
                    <div className="p-6 rounded-2xl bg-slate-800/40 border border-slate-700/60 space-y-6">
                      <div className="space-y-2 border-b border-slate-700/50 pb-4">
                        <h3 className="text-xl font-bold text-white font-heading">
                          Siva Premchand Reddy Goluguri
                        </h3>
                        <p className="text-xs text-violet-400 font-semibold">
                          Salesforce Developer | IDEEO (Ex-Tech Mahindra) | Hyderabad, India
                        </p>
                        <p className="text-xs text-slate-400">
                          Email: gspcr9898@gmail.com | Phone: +91 9494633466
                        </p>
                      </div>

                      {/* Work Experience */}
                      <div className="space-y-5">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Briefcase className="w-4 h-4 text-violet-400" />
                          Work Experience
                        </h4>

                        <div className="space-y-2 border-l-2 border-emerald-500/40 pl-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-bold text-white">Salesforce Developer — IDEEO</span>
                            <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                              October 2026 – Present
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-medium">
                            Hyderabad, India • Omni-Channel &amp; SLA Stabilization
                          </p>
                          <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-5 leading-relaxed font-sans">
                            <li>Implemented end-to-end Salesforce Omni-Channel configuration for efficient case routing and agent management.</li>
                            <li>Configured Presence Statuses, Queues, Routing Configurations, and Omni-Supervisor.</li>
                            <li>Worked on Salesforce Service Cloud SLA management using Entitlements and Milestones.</li>
                            <li>Developed Apex classes and Flows for SLA calculations, Case automation, and business requirements.</li>
                            <li>Contributed to Case Re-open automation, technical documentation, testing, and Copado deployments.</li>
                          </ul>
                        </div>

                        <div className="space-y-2 border-l-2 border-violet-500/40 pl-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-bold text-white">Salesforce Developer &amp; Administrator — Tech Mahindra</span>
                            <span className="text-[11px] font-semibold text-slate-400 bg-slate-700/50 px-2 py-0.5 rounded">
                              September 2023 – October 2026
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-medium">Hyderabad, India</p>
                          <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-5 leading-relaxed font-sans">
                            <li>Developed responsive UI layouts using Lightning Web Components (LWC) with custom styles matching corporate design guidelines.</li>
                            <li>Built customer-facing workflows utilizing Omnistudio OmniScripts, DataMappers, and Integration Procedures.</li>
                            <li>Established external integrations via REST &amp; GraphQL APIs and serverless procedures.</li>
                            <li>Deployed barcode scanning functionality on Field Service Lightning (FSL) mobile devices, facilitating real-time stock validations.</li>
                            <li>Wrote bulkified, limit-safe Apex triggers, classes, and batch jobs ensuring scalability under peak transaction limits.</li>
                          </ul>
                        </div>
                      </div>

                      {/* Education */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <GraduationCap className="w-4 h-4 text-cyan-400" />
                          Education (2019 - 2023)
                        </h4>
                        <div className="text-xs text-slate-300 space-y-1 font-sans">
                          <p className="font-bold text-white">B.Tech in Computer Science & Engineering (8.9 CGPA)</p>
                          <p className="text-slate-400">Sri Vasavi Engineering College | JNTU Affiliate | AP, India</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 6: Why Hire Me? */}
                {currentStep === 6 && (
                  <div className="space-y-6">
                    <p className="text-sm text-slate-300">
                      Why Siva Premchand Reddy is an exceptional addition to your engineering team:
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {WHY_HIRE_ME.map((pillar, idx) => {
                        const Icon = pillar.icon;
                        return (
                          <motion.div
                            key={pillar.title}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: idx * 0.05 }}
                            whileHover={{ y: -3 }}
                            className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 hover:border-cyan-500/40 transition-all space-y-3"
                          >
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white shadow-md">
                              <Icon className="w-5 h-5" />
                            </div>
                            <h4 className="text-base font-bold text-white font-heading">
                              {pillar.title}
                            </h4>
                            <p className="text-xs text-slate-400 leading-relaxed font-sans">
                              {pillar.desc}
                            </p>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 7: Contact & Schedule */}
                {currentStep === 7 && (
                  <div className="space-y-6">
                    <div className="p-6 rounded-2xl bg-gradient-to-r from-violet-950/50 via-slate-900 to-indigo-950/50 border border-violet-500/30 space-y-6 text-center">
                      <div className="max-w-xl mx-auto space-y-2">
                        <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
                          Ready for the next step?
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
                          Let&apos;s Connect & Schedule an Interview
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300">
                          Available for immediate opportunities in Salesforce Development, LWC Engineering, and Solution Architecture.
                        </p>
                      </div>

                      {/* Direct Contact Options */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left max-w-3xl mx-auto">
                        <a
                          href="mailto:gspcr9898@gmail.com"
                          className="p-4 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 text-slate-200 transition-all flex items-center gap-3"
                        >
                          <Mail className="w-5 h-5 text-violet-400 flex-shrink-0" />
                          <div className="overflow-hidden text-xs">
                            <span className="block text-[10px] text-slate-400 uppercase font-bold">Email</span>
                            <span className="font-semibold text-white truncate block">gspcr9898@gmail.com</span>
                          </div>
                        </a>

                        <a
                          href="tel:+919494633466"
                          className="p-4 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 text-slate-200 transition-all flex items-center gap-3"
                        >
                          <Phone className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                          <div className="text-xs">
                            <span className="block text-[10px] text-slate-400 uppercase font-bold">Phone</span>
                            <span className="font-semibold text-white">+91 9494633466</span>
                          </div>
                        </a>

                        <a
                          href="https://www.linkedin.com/in/siva-premchand-reddy-goluguri-b534621ba"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-4 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 text-slate-200 transition-all flex items-center gap-3"
                        >
                          <Linkedin className="w-5 h-5 text-sky-400 flex-shrink-0" />
                          <div className="text-xs">
                            <span className="block text-[10px] text-slate-400 uppercase font-bold">LinkedIn</span>
                            <span className="font-semibold text-white">Siva Premchand</span>
                          </div>
                        </a>
                      </div>

                      {/* Primary Call to Actions */}
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                        <a
                          href="mailto:gspcr9898@gmail.com?subject=Interview%20Invitation%20-%20Salesforce%20Developer&body=Hi%20Prem,%20We%20reviewed%20your%20Recruiter%20Mode%20portfolio%20and%20would%20like%20to%20schedule%20an%20interview."
                          className="w-full sm:w-auto px-8 py-4 rounded-full text-sm font-bold bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white shadow-xl shadow-violet-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Calendar className="w-4 h-4" />
                          Schedule an Interview
                        </a>

                        <button
                          onClick={() => {
                            handleClose();
                            const el = document.getElementById("contact");
                            if (el) {
                              const y = el.getBoundingClientRect().top + window.scrollY - 80;
                              window.scrollTo({ top: y, behavior: "smooth" });
                            }
                          }}
                          className="w-full sm:w-auto px-8 py-4 rounded-full text-sm font-bold bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Mail className="w-4 h-4" />
                          Open Contact Form
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-8 py-4 border-t border-slate-800 bg-slate-900/80 backdrop-blur-md z-20">
            {/* Previous Button */}
            <button
              onClick={() => {
                if (currentStep > 1) goToStep(currentStep - 1);
              }}
              disabled={currentStep === 1}
              className={`flex items-center gap-1 sm:gap-1.5 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                currentStep === 1
                  ? "bg-slate-800/40 text-slate-600 cursor-not-allowed border border-slate-800"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Previous
            </button>

            {/* Step Dots */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {STEPS.map((step) => (
                <button
                  key={step.id}
                  onClick={() => goToStep(step.id)}
                  aria-label={`Go to step ${step.id}`}
                  className={`h-1.5 sm:h-2 rounded-full transition-all cursor-pointer ${
                    step.id === currentStep
                      ? "w-4 sm:w-6 bg-gradient-to-r from-violet-500 to-cyan-400"
                      : step.id < currentStep
                      ? "w-1.5 sm:w-2 bg-violet-600/50 hover:bg-violet-500"
                      : "w-1.5 sm:w-2 bg-slate-700 hover:bg-slate-600"
                  }`}
                />
              ))}
            </div>

            {/* Next / Finish Button */}
            {currentStep < STEPS.length ? (
              <button
                onClick={() => goToStep(currentStep + 1)}
                className="flex items-center gap-1 sm:gap-1.5 px-3.5 sm:px-6 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white shadow-lg shadow-violet-500/20 cursor-pointer transition-all"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            ) : (
              <button
                onClick={handleClose}
                className="flex items-center gap-1 sm:gap-1.5 px-3 sm:px-6 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 cursor-pointer transition-all"
              >
                Finish Tour ✓
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
