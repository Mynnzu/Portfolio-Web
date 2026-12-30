"use client";

/**
 * Synthesized Web Audio API engine for the deep-space radio receiver.
 * Produces zero-dependency ambient carrier hum, frequency tuning bursts,
 * subtle UI ticks, and transmission chords while respecting browser autoplay rules.
 */
class RadioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Uint8Array<ArrayBuffer> | null = null;
  private isEnabled = false;
  private isInitialized = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.dataArray = new Uint8Array(
        new ArrayBuffer(this.analyser.frequencyBinCount)
      );

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }

    if (!this.isInitialized && this.ctx && this.masterGain) {
      this.setupAmbientBed(this.ctx, this.masterGain);
      this.isInitialized = true;
    }

    return this.ctx;
  }

  private setupAmbientBed(ctx: AudioContext, destination: AudioNode) {
    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.032;

    // Warm deep-space carrier drone (layered low fifth)
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = 55; // A1

    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = 82.41; // E2

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 180;

    // Gentle LFO breathing on the carrier filter
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.11;
    lfoGain.gain.value = 45;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    // Subtle cosmic radio hiss
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 0.6;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 1420;
    noiseFilter.Q.value = 2.4;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.06;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(bedGain);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(bedGain);

    bedGain.connect(destination);

    osc1.start();
    osc2.start();
    lfo.start();
    noise.start();

    this.ambientGain = bedGain;
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (enabled) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.9, now, 0.18);
      }
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
    }
  }

  public getEnabled(): boolean {
    return this.isEnabled;
  }

  /** Signal acquisition sweep when entering the site */
  public playAcquire() {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const freqs = [220, 329.63, 440, 659.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(f * 0.92, now + idx * 0.07);
      osc.frequency.exponentialRampToValueAtTime(f, now + idx * 0.07 + 0.45);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.035, now + idx * 0.07 + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 0.9);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.95);
    });
  }

  /** Bandpass radio static + frequency sweep when tuning stations */
  public playTune() {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Brief filtered static burst
    const len = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 0.22);
    filter.Q.value = 4.5;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);

    // Subtle carrier lock tone
    const osc = ctx.createOscillator();
    const toneGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now + 0.05);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.22);
    toneGain.gain.setValueAtTime(0.0001, now + 0.05);
    toneGain.gain.exponentialRampToValueAtTime(0.025, now + 0.09);
    toneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    osc.connect(toneGain);
    toneGain.connect(this.masterGain);
    osc.start(now + 0.05);
    osc.stop(now + 0.28);
  }

  /** Crisp subtle tick for hover/focus/waypoint lock */
  public playTick(pitch = 1280) {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, now + 0.045);

    gain.gain.setValueAtTime(0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /** Confirmation chord when transmitting a contact message */
  public playTransmit() {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.0001, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.032, now + i * 0.06 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.5);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.55);
    });
  }

  /** Time-domain waveform samples for the bottom-left HUD oscilloscope */
  public getWaveformSamples(): Uint8Array | null {
    if (!this.isEnabled || !this.analyser || !this.dataArray) return null;
    this.analyser.getByteTimeDomainData(this.dataArray);
    return this.dataArray;
  }

  public dispose() {
    if (this.ambientGain) {
      this.ambientGain.disconnect();
      this.ambientGain = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.isInitialized = false;
    this.isEnabled = false;
  }
}

export const radioAudio = new RadioAudioEngine();
