import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

interface AudioEngine {
  ctx: AudioContext;
  master: GainNode;
  timer: number;
}

const AUDIO_LABELS: Record<string, { on: string; off: string; titleOff: string }> = {
  fr: {
    on: 'Couper la musique d’ambiance',
    off: 'Activer la musique d’ambiance',
    titleOff: 'Musique d’ambiance (synthé original)',
  },
  ar: {
    on: 'كتم موسيقى الأجواء',
    off: 'تشغيل موسيقى الأجواء',
    titleOff: 'موسيقى أجواء (معزوفة أصلية)',
  },
  en: {
    on: 'Mute ambient music',
    off: 'Enable ambient music',
    titleOff: 'Ambient music (original synth)',
  },
  es: {
    on: 'Silenciar música ambiente',
    off: 'Activar música ambiente',
    titleOff: 'Música ambiente (sintetizador original)',
  },
  zh: {
    on: '静音环境音乐',
    off: '开启环境音乐',
    titleOff: '环境音乐（原创合成器）',
  },
};

/**
 * Compact header toggle generating an original, royalty-free dark atmospheric
 * synth-pad & slow pulse ambient loop purely via the Web Audio API.
 * Starts muted/stopped and requires an explicit user tap to play.
 */
export function AmbientAudioToggle() {
  const { locale } = useI18n();
  const labels = AUDIO_LABELS[locale] ?? AUDIO_LABELS.fr;
  const [playing, setPlaying] = useState(false);
  const engineRef = useRef<AudioEngine | null>(null);

  const stopEngine = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    window.clearInterval(eng.timer);
    try {
      const now = eng.ctx.currentTime;
      eng.master.gain.cancelScheduledValues(now);
      eng.master.gain.setTargetAtTime(0.0001, now, 0.12);
      window.setTimeout(() => {
        eng.ctx.close().catch(() => undefined);
      }, 400);
    } catch {
      // ignore audio shutdown errors
    }
    engineRef.current = null;
  }, []);

  useEffect(() => () => stopEngine(), [stopEngine]);

  const startEngine = useCallback(() => {
    if (engineRef.current || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);

    // Subtle low-pass filter for warm moody nocturnal texture
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, ctx.currentTime);
    filter.Q.setValueAtTime(1.4, ctx.currentTime);
    filter.connect(master);

    // Original minor chord progression pad (A minor -> F -> C -> E)
    const chords: number[][] = [
      [110.0, 130.81, 164.81],
      [87.31, 130.81, 174.61],
      [130.81, 164.81, 196.0],
      [82.41, 123.47, 164.81],
    ];
    let step = 0;

    const triggerPad = () => {
      const now = ctx.currentTime;
      const chord = chords[step % chords.length];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx - 1) * 5, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.09, now + 0.65);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 3.8);
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        osc.stop(now + 4.0);
      });

      // Gentle rhythmic sub-kick pulse on every beat
      for (let b = 0; b < 4; b++) {
        const t = now + b * 0.9;
        const kick = ctx.createOscillator();
        const kg = ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(92, t);
        kick.frequency.exponentialRampToValueAtTime(38, t + 0.18);
        kg.gain.setValueAtTime(0.22, t);
        kg.gain.exponentialRampToValueAtTime(0.0008, t + 0.32);
        kick.connect(kg);
        kg.connect(master);
        kick.start(t);
        kick.stop(t + 0.35);
      }

      step += 1;
    };

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }
    master.gain.setTargetAtTime(0.2, ctx.currentTime, 0.3);
    triggerPad();
    const timer = window.setInterval(triggerPad, 3600);
    engineRef.current = { ctx, master, timer };
  }, []);

  const toggle = () => {
    if (engineRef.current) {
      stopEngine();
      setPlaying(false);
    } else {
      startEngine();
      setPlaying(true);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? labels.on : labels.off}
      aria-pressed={playing}
      title={playing ? labels.on : labels.titleOff}
      className={`inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border transition cursor-pointer shrink-0 ${
        playing
          ? 'border-apricot-500/70 bg-apricot-500/18 text-apricot-700 dark:text-apricot-300 shadow-xs'
          : 'border-petrol-900/12 bg-white/80 text-petrol-800 hover:border-petrol-900/25 hover:bg-petrol-50/90 dark:border-white/15 dark:bg-white/8 dark:text-slate-100 dark:hover:bg-white/15'
      }`}
    >
      {playing ? (
        <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
    </button>
  );
}
