import * as THREE from "three";

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createRadialGlowTexture(
  innerRgba: string,
  midRgba: string,
  size = 128
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 2, half, half, half - 2);
    grad.addColorStop(0, innerRgba);
    grad.addColorStop(0.45, midRgba);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCloudSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const puffs = [
      { x: 128, y: 66, r: 52 },
      { x: 84, y: 74, r: 38 },
      { x: 172, y: 72, r: 40 },
      { x: 108, y: 52, r: 36 },
      { x: 150, y: 54, r: 34 },
    ];
    puffs.forEach((p) => {
      const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r);
      grad.addColorStop(0, "rgba(226, 232, 240, 0.34)");
      grad.addColorStop(0.6, "rgba(148, 163, 184, 0.14)");
      grad.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Primary IDE monitor texture showing Apex Triggers, LWC, and Flows cleanly. */
export function createApexMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 768, 384);
    grad.addColorStop(0, "#050a18");
    grad.addColorStop(1, "#0b142b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 384);

    // Subtle header bar
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 768, 44);
    ["#f43f5e", "#f59e0b", "#10b981"].forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(26 + idx * 18, 22, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.font = "600 16px monospace";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("CaseEscalationTrigger.trigger  •  ServiceCloudLWC.js", 92, 27);

    // Code column
    const lines = [
      { text: "trigger CaseSlaTrigger on Case (after insert, after update) {", color: "#c084fc" },
      { text: "  CaseRoutingService.routeOmniChannel(Trigger.new);", color: "#38bdf8" },
      { text: "  MilestoneEngine.evaluateEntitlements(Trigger.newMap);", color: "#22d3ee" },
      { text: "}", color: "#cbd5e1" },
      { text: "", color: "#cbd5e1" },
      { text: "@wire(getSlaMilestoneTelemetry, { recordId: '$recordId' })", color: "#a78bfa" },
      { text: "wiredConsole({ data }) { this.updateRoutingState(data); }", color: "#34d399" },
      { text: "FlowOrchestrator.dispatch('Case_Reopen_Automation');", color: "#60a5fa" },
    ];
    ctx.font = "500 18px monospace";
    lines.forEach((line, idx) => {
      const y = 86 + idx * 34;
      ctx.fillStyle = "rgba(148,163,184,0.4)";
      ctx.fillText(String(idx + 1).padStart(2, "0"), 22, y);
      ctx.fillStyle = line.color;
      ctx.fillText(line.text, 62, y);
    });

    // Subtle cyan scan border
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 764, 380);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Left side monitor: STANLIB Retail Omni-Channel & SLA Service Cloud interface. */
export function createServiceConsoleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#070e20";
    ctx.fillRect(0, 0, 512, 384);

    ctx.font = "700 19px sans-serif";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("SERVICE CLOUD • STANLIB RETAIL", 28, 42);

    // Presence badge
    roundedRect(ctx, 28, 64, 240, 36, 18);
    ctx.fillStyle = "rgba(16, 185, 129, 0.18)";
    ctx.fill();
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#6ee7b7";
    ctx.font = "600 15px sans-serif";
    ctx.fillText("● Omni-Channel: Routing Active", 44, 87);

    // Visual architecture blocks
    const cards = [
      { title: "Omni-Supervisor & Queues", sub: "Presence Statuses • Routing Config", color: "#22d3ee" },
      { title: "Entitlements & Milestones", sub: "SLA Calculations & Case Re-open Flow", color: "#60a5fa" },
      { title: "Integrations & Admin", sub: "Apex • Flows • Access Security", color: "#a78bfa" },
    ];
    cards.forEach((card, i) => {
      const y = 122 + i * 82;
      roundedRect(ctx, 28, y, 456, 68, 12);
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.fill();
      ctx.strokeStyle = card.color;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = card.color;
      ctx.font = "700 17px sans-serif";
      ctx.fillText(card.title, 48, y + 28);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 14px sans-serif";
      ctx.fillText(card.sub, 48, y + 51);
    });

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 508, 380);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Right side monitor: Career Timeline & AI Exploration display. */
export function createCareerTimelineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#080f22";
    ctx.fillRect(0, 0, 512, 384);

    ctx.fillStyle = "#a78bfa";
    ctx.font = "700 19px sans-serif";
    ctx.fillText("ENGINEERING TRAJECTORY", 28, 42);

    const nodes = [
      {
        org: "IDEEO • Salesforce Developer",
        period: "October 2026 – Present",
        note: "Omni-Channel • Service Cloud SLA • Copado",
        accent: "#22d3ee",
      },
      {
        org: "Tech Mahindra • Salesforce Engineer",
        period: "September 2023 – October 2026",
        note: "Apex • LWC • Flows • Integrations",
        accent: "#818cf8",
      },
      {
        org: "AI & Emerging Tech",
        period: "Continuous Exploration",
        note: "Next-gen intelligent cloud workflows",
        accent: "#38bdf8",
      },
    ];

    nodes.forEach((n, idx) => {
      const y = 78 + idx * 96;
      roundedRect(ctx, 28, y, 456, 78, 12);
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.fill();
      ctx.strokeStyle = n.accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = n.accent;
      ctx.font = "700 17px sans-serif";
      ctx.fillText(n.org, 46, y + 26);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 14px sans-serif";
      ctx.fillText(n.period, 46, y + 48);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 13px monospace";
      ctx.fillText(n.note, 46, y + 66);
    });

    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 508, 380);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Scene 03 calm personal laptop screen. */
export function createPersonalLaptopTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 320);
    grad.addColorStop(0, "#101628");
    grad.addColorStop(1, "#1e1b38");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "600 18px sans-serif";
    ctx.fillText("Evening Learning Journal", 32, 46);

    const notes = [
      "• Exploring AI-assisted architecture patterns",
      "• System design trade-offs & scalability",
      "• Turning complex challenges into calm clarity",
      "• Balance, curiosity & continuous growth",
    ];
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 17px sans-serif";
    notes.forEach((line, i) => {
      ctx.fillText(line, 32, 102 + i * 44);
    });

    ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 508, 316);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Scene 04 futuristic tower illuminated glass window texture. */
export function createSkyscraperFacadeTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#060b19";
    ctx.fillRect(0, 0, 256, 512);

    for (let y = 16; y < 500; y += 22) {
      for (let x = 14; x < 242; x += 26) {
        const lit = ((x * 13 + y * 7) % 11) > 4;
        ctx.fillStyle = lit ? accentHex : "rgba(30, 41, 59, 0.45)";
        ctx.fillRect(x, y, 16, 9);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
