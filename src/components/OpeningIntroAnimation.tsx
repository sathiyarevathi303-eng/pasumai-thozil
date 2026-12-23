import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { Language } from '../types';
import { APP_ASSETS } from '../lib/assets';
import { BrandLogo } from './BrandLogo';
import { startOpeningMusic, stopOpeningMusic } from '../lib/ambientMusic';

interface OpeningIntroAnimationProps {
  lang?: Language;
  onComplete: () => void;
}

const TOTAL_SECONDS = 10;

export function OpeningIntroAnimation({ lang = 'ta', onComplete }: OpeningIntroAnimationProps) {
  const [remaining, setRemaining] = useState(TOTAL_SECONDS);
  const [progress, setProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [exiting, setExiting] = useState(false);
  const finishedRef = useRef(false);
  const musicStartedRef = useRef(false);

  const isTa = lang === 'ta';
  const isHi = lang === 'hi';

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setExiting(true);
    stopOpeningMusic();
    window.setTimeout(() => {
      onComplete();
    }, 450);
  };

  useEffect(() => {
    const startMs = Date.now();
    const totalMs = TOTAL_SECONDS * 1000;

    startOpeningMusic(TOTAL_SECONDS).then((started) => {
      if (started) {
        musicStartedRef.current = true;
        setSoundOn(true);
      }
    });

    const unlockAudio = () => {
      if (!musicStartedRef.current && !finishedRef.current) {
        const elapsedSec = (Date.now() - startMs) / 1000;
        const leftSec = Math.max(1.5, TOTAL_SECONDS - elapsedSec);
        startOpeningMusic(leftSec).then((started) => {
          if (started) {
            musicStartedRef.current = true;
            setSoundOn(true);
          }
        });
      }
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startMs;
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      setProgress(pct);
      setRemaining(Math.max(0, Math.ceil((totalMs - elapsed) / 1000)));
      if (elapsed >= totalMs) {
        window.clearInterval(interval);
        finish();
      }
    }, 80);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      stopOpeningMusic();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSound = () => {
    if (soundOn) {
      stopOpeningMusic();
      musicStartedRef.current = true;
      setSoundOn(false);
    } else {
      const leftSec = Math.max(2, remaining);
      startOpeningMusic(leftSec).then((ok) => {
        musicStartedRef.current = true;
        setSoundOn(ok);
      });
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-forest-950 text-white ${
        exiting ? 'anim-splash-exit' : ''
      }`}
    >
      {/* Background scenic Tamil Nadu farm photo with gentle zoom & rich emerald vignette */}
      <div className="absolute inset-0">
        <img
          src={APP_ASSETS.heroFarm}
          alt="Pasumai Thozhil"
          className="h-full w-full object-cover opacity-35 anim-intro-kenburns"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-950/90 via-forest-900/75 to-forest-950/95" />
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[420px] sm:h-[580px] sm:w-[580px] rounded-full blur-3xl opacity-30 anim-pulse-glow pointer-events-none"
          style={{ background: 'radial-gradient(circle, #e7c57c 0%, #22a05b 45%, transparent 72%)' }}
        />
      </div>

      {/* Floating gentle golden motes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[
          { left: '14%', top: '72%', delay: '0s', size: 'h-2 w-2' },
          { left: '28%', top: '62%', delay: '1.2s', size: 'h-1.5 w-1.5' },
          { left: '46%', top: '78%', delay: '0.6s', size: 'h-2.5 w-2.5' },
          { left: '68%', top: '66%', delay: '1.9s', size: 'h-2 w-2' },
          { left: '82%', top: '74%', delay: '0.9s', size: 'h-1.5 w-1.5' },
          { left: '58%', top: '54%', delay: '2.4s', size: 'h-2 w-2' },
        ].map((p, i) => (
          <span
            key={i}
            className={`absolute rounded-full bg-gold-300/65 ${p.size} anim-float-mote`}
            style={{ left: p.left, top: p.top, animationDelay: p.delay }}
          />
        ))}
      </div>

      {/* Top Controls */}
      <header className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
        <div className="flex items-center gap-2.5">
          <BrandLogo size={40} className="shadow-lg rounded-2xl" />
          <div>
            <p className="text-sm font-bold leading-tight text-white">
              {isTa ? 'பசுமைத் தொழில்' : isHi ? 'पसुमै तोज़िल' : 'Pasumai Thozhil'}
            </p>
            <p className="text-[11px] font-bold tracking-wider text-gold-300">
              {isTa ? 'நவீன வேளாண்மை' : isHi ? 'स्मार्ट कृषि' : 'SMART AGRICULTURE'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/20 px-3.5 text-xs font-bold text-white hover:bg-white/20 transition cursor-pointer"
          >
            {soundOn ? <Volume2 className="h-4 w-4 text-gold-300" /> : <VolumeX className="h-4 w-4 text-white/75" />}
            <span>
              {soundOn
                ? isTa
                  ? 'இசை இயங்குகிறது'
                  : isHi
                  ? 'संगीत चालू'
                  : 'Music On'
                : isTa
                ? 'இசையைத் தொடங்கு'
                : isHi
                ? 'संगीत चलाएं'
                : 'Tap for Music'}
            </span>
          </button>
          <button
            type="button"
            onClick={finish}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-white/12 backdrop-blur-md border border-white/20 px-3.5 text-xs font-bold text-white hover:bg-white/20 transition cursor-pointer"
          >
            <span>{isTa ? 'தவிர்க்க' : isHi ? 'छोड़ें' : 'Skip'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Center New Logo + "Pasumai Thozhil" + small "யாதும் ஊரே யாவரும் கேளிர்" */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="relative mb-7 flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-gold-300/35 anim-signal" />
          <div
            className="absolute inset-2 rounded-full border border-leaf-500/45 anim-signal"
            style={{ animationDelay: '0.8s' }}
          />
          <div className="relative rounded-3xl p-1.5 bg-gold-300/20 border border-gold-300/50 shadow-2xl anim-seed-drop">
            <BrandLogo size={88} />
          </div>
        </div>

        {/* Main Hero Brand Title */}
        <h1 className="max-w-3xl text-4xl sm:text-6xl lg:text-7xl font-bold leading-tight tracking-tight text-gold-300 drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)] anim-quote-reveal">
          Pasumai Thozhil
        </h1>

        <p
          className="mt-3 text-base sm:text-xl font-bold text-white/95 anim-fade-up"
          style={{ animationDelay: '0.6s' }}
        >
          பசுமைத் தொழில்
        </p>

        {/* Small Tamil Sangam Line underneath */}
        <p
          className="mt-4 max-w-md text-xs sm:text-sm font-medium tracking-wide text-mint-100/90 anim-fade-up"
          style={{ animationDelay: '1.1s' }}
        >
          “யாதும் ஊரே யாவரும் கேளிர்”
        </p>
      </main>

      {/* Bottom 10-Second Progress Bar */}
      <footer className="relative z-10 mx-auto w-full max-w-lg px-6 pb-8 space-y-2.5 text-center">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-leaf-500 via-gold-300 to-mint-100 transition-[width] duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-semibold text-mint-100/75 tabular-nums">
          <span>
            {isTa
              ? 'அறிவார்ந்த வேளாண்மை. வளமான எதிர்காலம்.'
              : isHi
              ? 'स्मार्ट कृषि। उज्ज्वल भविष्य।'
              : 'Smart Agriculture. Smarter Future.'}
          </span>
          <span>{remaining}s</span>
        </div>
      </footer>
    </div>
  );
}
