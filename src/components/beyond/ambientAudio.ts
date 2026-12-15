import type { SceneId } from "./storyData";

type AudioMood = "intro" | SceneId;

interface MoodScore {
  padFreqs: number[];
  melodyFreqs: number[];
  tempoMs: number;
  filterCutoff: number;
  wave: OscillatorType;
}

/**
 * Audible midrange frequencies (196Hz–880Hz) carefully voiced so background music
 * sounds clear, warm, and cinematic on both laptop speakers and mobile phones.
 */
const MOOD_SCORES: Record<AudioMood, MoodScore> = {
  intro: {
    padFreqs: [196.0, 293.66, 392.0], // G3 - D4 - G4 warm suspended
    melodyFreqs: [587.33, 659.25, 783.99, 659.25],
    tempoMs: 1450,
    filterCutoff: 1100,
    wave: "sine",
  },
  roots: {
    // Warm peaceful morning pastoral pentatonic (Marteru sunrise)
    padFreqs: [261.63, 329.63, 392.0], // C4 major warmth
    melodyFreqs: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33],
    tempoMs: 1150,
    filterCutoff: 1450,
    wave: "triangle",
  },
  college: {
    // Hopeful bright nostalgic arpeggio (Vasavi campus)
    padFreqs: [220.0, 329.63, 440.0], // A3 open fifth
    melodyFreqs: [523.25, 659.25, 783.99, 880.0, 783.99, 659.25],
    tempoMs: 950,
    filterCutoff: 1700,
    wave: "triangle",
  },
  work: {
    // Sleek modern tech pulse (Corporate campus / Code flow)
    padFreqs: [293.66, 349.23, 440.0], // Dm7 clean
    melodyFreqs: [587.33, 698.46, 880.0, 783.99, 659.25, 587.33],
    tempoMs: 820,
    filterCutoff: 1900,
    wave: "sine",
  },
  horizon: {
    // Soaring uplifting cinematic finale (Salesforce Architect Horizon)
    padFreqs: [196.0, 246.94, 293.66, 392.0], // Gmaj richness
    melodyFreqs: [587.33, 739.99, 783.99, 987.77, 880.0, 783.99],
    tempoMs: 1050,
    filterCutoff: 2100,
    wave: "triangle",
  },
};

/**
 * Scene-adaptive Web Audio cinematic music + optional Web Speech API narration.
 * Audible on mobile & desktop speakers, gracefully synced to Mute/Sound controls,
 * and cleans up all oscillators & speech utterances on close.
 */
export class CinematicAudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private padOscillators: OscillatorNode[] = [];
  private padGain: GainNode | null = null;
  private melodyTimer: ReturnType<typeof setInterval> | null = null;
  private melodyStep = 0;
  private currentMood: AudioMood = "intro";
  private enabled = false;
  private isSpeaking = false;
  private lastText = "";
  private lastSpokenAt = 0;
  private speechPollTimer: ReturnType<typeof setInterval> | null = null;

  public start(mood: AudioMood): boolean {
    if (typeof window === "undefined") return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    this.currentMood = mood;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = "lowpass";
      this.filterNode.frequency.setValueAtTime(1400, this.ctx.currentTime);
      this.filterNode.Q.setValueAtTime(0.6, this.ctx.currentTime);

      this.padGain = this.ctx.createGain();
      this.padGain.gain.setValueAtTime(0.45, this.ctx.currentTime);

      this.padGain.connect(this.filterNode);
      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    this.enabled = true;
    this.applyMood(mood);
    this.fadeMasterTo(this.isSpeaking ? 0.16 : 0.28, 0.8);
    this.startMelodyLoop();
    return true;
  }

  public setMood(mood: AudioMood) {
    this.currentMood = mood;
    if (!this.enabled || !this.ctx) return;
    this.applyMood(mood);
    this.melodyStep = 0;
    this.startMelodyLoop();
  }

  public speak(text: string, onEnded?: () => void) {
    if (!this.enabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
      onEnded?.();
      return;
    }
    const nowMs = Date.now();
    if (this.lastText === text && nowMs - this.lastSpokenAt < 1800) {
      if (onEnded) {
        if (this.speechPollTimer) clearInterval(this.speechPollTimer);
        this.speechPollTimer = setInterval(() => {
          if (!window.speechSynthesis.speaking) {
            if (this.speechPollTimer) {
              clearInterval(this.speechPollTimer);
              this.speechPollTimer = null;
            }
            onEnded();
          }
        }, 200);
      }
      return;
    }
    this.lastText = text;
    this.lastSpokenAt = nowMs;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.94;
      utterance.pitch = 1.0;
      utterance.volume = 0.92;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /en-IN|en-GB|en-US/i.test(v.lang) && /natural|google|microsoft|ravi|george|aria/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang));
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => {
        this.isSpeaking = true;
        if (this.enabled) this.fadeMasterTo(0.14, 0.35);
      };
      utterance.onend = () => {
        this.isSpeaking = false;
        if (this.enabled) this.fadeMasterTo(0.28, 0.8);
        onEnded?.();
      };
      utterance.onerror = () => {
        this.isSpeaking = false;
        if (this.enabled) this.fadeMasterTo(0.28, 0.6);
        onEnded?.();
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      onEnded?.();
    }
  }

  public stopSpeech() {
    this.isSpeaking = false;
    this.lastText = "";
    this.lastSpokenAt = 0;
    if (this.speechPollTimer) {
      clearInterval(this.speechPollTimer);
      this.speechPollTimer = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public mute() {
    this.enabled = false;
    this.stopSpeech();
    if (this.melodyTimer) {
      clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
    this.fadeMasterTo(0.0001, 0.4);
  }

  public dispose() {
    this.mute();
    this.stopPadOscillators();
    if (this.ctx && this.ctx.state !== "closed") {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
    this.masterGain = null;
    this.filterNode = null;
    this.padGain = null;
  }

  public isEnabled() {
    return this.enabled;
  }

  private fadeMasterTo(target: number, durationSec: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, target), now + durationSec);
  }

  private stopPadOscillators() {
    this.padOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Already stopped
      }
    });
    this.padOscillators = [];
  }

  private applyMood(mood: AudioMood) {
    if (!this.ctx || !this.padGain || !this.filterNode) return;
    const score = MOOD_SCORES[mood];
    const now = this.ctx.currentTime;

    this.filterNode.frequency.exponentialRampToValueAtTime(score.filterCutoff, now + 0.9);
    this.stopPadOscillators();

    this.padOscillators = score.padFreqs.map((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const voiceGain = this.ctx!.createGain();
      osc.type = idx === 0 ? "sine" : score.wave;
      osc.frequency.setValueAtTime(freq, now);
      // Slight detune chorus width on upper notes
      osc.detune.setValueAtTime(idx === 1 ? -4 : idx === 2 ? 4 : 0, now);
      voiceGain.gain.setValueAtTime(idx === 0 ? 0.22 : 0.11, now);
      osc.connect(voiceGain);
      voiceGain.connect(this.padGain!);
      osc.start();
      return osc;
    });
  }

  private playChimeNote(freq: number) {
    if (!this.ctx || !this.filterNode || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.12, now + 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

    osc.connect(noteGain);
    noteGain.connect(this.filterNode);
    osc.start(now);
    osc.stop(now + 1.5);
  }

  private startMelodyLoop() {
    if (this.melodyTimer) {
      clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
    const score = MOOD_SCORES[this.currentMood];
    // Immediate gentle opening note so visitor hears music right away
    this.playChimeNote(score.melodyFreqs[0]);
    this.melodyStep = 1;

    this.melodyTimer = setInterval(() => {
      if (!this.enabled) return;
      const notes = MOOD_SCORES[this.currentMood].melodyFreqs;
      const note = notes[this.melodyStep % notes.length];
      this.playChimeNote(note);
      this.melodyStep += 1;
    }, score.tempoMs);
  }
}

export const beyondAudio = new CinematicAudioController();
