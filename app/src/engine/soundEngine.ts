import { Platform } from 'react-native';
import { SoundscapeId } from '../types/circadian';

export const SOUNDSCAPE_META: Record<
  SoundscapeId,
  { shortLabel: string; badgeLabel: string; frequency: string }
> = {
  brown_noise: {
    shortLabel: 'Brown Noise',
    badgeLabel: 'Deep Brown Noise',
    frequency: 'Low-Pass 280Hz',
  },
  warm_rain: {
    shortLabel: 'Warm Rain',
    badgeLabel: 'Nocturnal Rain',
    frequency: 'Pink Cascade',
  },
  solar_drone: {
    shortLabel: '432Hz Drone',
    badgeLabel: '432Hz Solar Drone',
    frequency: '432Hz Harmonic',
  },
  delta_waves: {
    shortLabel: 'Delta Waves',
    badgeLabel: '2.5Hz Delta Sync',
    frequency: 'Binaural Delta',
  },
};

/**
 * Procedural offline acoustic synthesizer using Web Audio API on web
 * (and ready to wire into native AVAudioEngine / expo-audio on iOS).
 */
class SoltideSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private isPlaying = false;
  private currentType: SoundscapeId = 'solar_drone';

  private ensureContext(): AudioContext | null {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public start(type: SoundscapeId) {
    this.currentType = type;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      this.isPlaying = true;
      return;
    }

    this.stopNodesOnly();
    this.isPlaying = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(0.18, now + 0.8);

    if (type === 'solar_drone') {
      const freqs = [108, 216, 432, 648];
      const gains = [0.22, 0.3, 0.16, 0.05];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 1 ? 'triangle' : 'sine';
        osc.frequency.value = f + (idx % 2 === 0 ? 0.35 : -0.35);
        g.gain.value = gains[idx];

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.09 + idx * 0.03;
        lfoGain.gain.value = gains[idx] * 0.35;
        lfo.connect(lfoGain);
        lfoGain.connect(g.gain);

        osc.connect(g);
        g.connect(this.masterGain!);
        osc.start();
        lfo.start();
        this.activeNodes.push(osc, lfo, g, lfoGain);
      });
    } else if (type === 'delta_waves') {
      // Binaural 140Hz + 142.5Hz = 2.5Hz deep delta beat
      const merger = ctx.createChannelMerger(2);
      const leftOsc = ctx.createOscillator();
      const rightOsc = ctx.createOscillator();
      const subOsc = ctx.createOscillator();
      const gL = ctx.createGain();
      const gR = ctx.createGain();
      const gSub = ctx.createGain();

      leftOsc.frequency.value = 140;
      rightOsc.frequency.value = 142.5;
      subOsc.frequency.value = 70;
      gL.gain.value = 0.25;
      gR.gain.value = 0.25;
      gSub.gain.value = 0.15;

      leftOsc.connect(gL);
      rightOsc.connect(gR);
      gL.connect(merger, 0, 0);
      gR.connect(merger, 0, 1);
      merger.connect(this.masterGain);

      subOsc.connect(gSub);
      gSub.connect(this.masterGain);

      leftOsc.start();
      rightOsc.start();
      subOsc.start();
      this.activeNodes.push(leftOsc, rightOsc, subOsc, gL, gR, gSub, merger);
    } else {
      // Brown Noise or Warm Rain
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'brown_noise') {
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 3.4;
        } else {
          // Pink-tinted warm rain
          data[i] = (lastOut + 0.08 * white) / 1.08;
          lastOut = data[i];
          data[i] *= 1.8;
        }
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = type === 'brown_noise' ? 320 : 1250;
      filter.Q.value = 0.7;

      noise.connect(filter);
      filter.connect(this.masterGain);
      noise.start();
      this.activeNodes.push(noise, filter);
    }
  }

  public playBreathChime(isInhale: boolean) {
    const ctx = this.ensureContext();
    if (!ctx || !this.isPlaying) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = isInhale ? 528 : 396;
    const now = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.045, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.95);
  }

  public stop() {
    this.isPlaying = false;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      setTimeout(() => {
        if (!this.isPlaying) this.stopNodesOnly();
      }, 380);
    } else {
      this.stopNodesOnly();
    }
  }

  private stopNodesOnly() {
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    });
    this.activeNodes = [];
  }

  public getCurrentType(): SoundscapeId {
    return this.currentType;
  }
}

export const soundEngine = new SoltideSoundEngine();
