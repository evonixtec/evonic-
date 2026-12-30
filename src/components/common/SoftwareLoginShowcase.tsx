import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Lock, Volume2, VolumeX, AlertCircle, Check } from 'lucide-react';
import { EvonixMark } from '../EvonixLogo';
import {
  GravityPasswordCanvas,
  GravityPasswordCanvasHandle,
} from './GravityPasswordCanvas';

const DEMO_PASSWORD = 'evonix2026';
const WRONG_DEMO_PW = 'wrongpass1';

/**
 * Customer-facing interactive UI preview of the Evonix software login screen.
 * Strictly visual/test-only: contains zero internal or external links, performs
 * no real authentication, and never redirects to any portal.
 */
export const SoftwareLoginShowcase: React.FC = () => {
  const canvasRef = useRef<GravityPasswordCanvasHandle | null>(null);
  const pwBoxRef = useRef<HTMLDivElement | null>(null);
  const dotLayerRef = useRef<HTMLDivElement | null>(null);
  const passwordInputRef = useRef<HTMLInputElement | null>(null);

  const [email, setEmail] = useState('owner@evonixtec.com');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [errorText, setErrorText] = useState('Incorrect password — try again.');
  const [soundOn, setSoundOn] = useState(true);
  const timersRef = useRef<number[]>([]);

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const triggerShake = () => {
    const el = pwBoxRef.current;
    if (!el || typeof el.animate !== 'function') return;
    el.animate(
      [
        { transform: 'translateX(0)' },
        { transform: 'translateX(-9px)' },
        { transform: 'translateX(8px)' },
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(3px)' },
        { transform: 'translateX(-1px)' },
        { transform: 'translateX(0)' },
      ],
      { duration: 420, easing: 'cubic-bezier(0.36, 0.07, 0.19, 0.97)' }
    );
  };

  const clearError = () => {
    if (status === 'error') {
      setStatus('idle');
    }
  };

  const runVerification = (candidatePw: string) => {
    if (busy) return;
    canvasRef.current?.unlockAudio();
    if (!candidatePw) {
      setErrorText('Please enter a password first.');
      setStatus('error');
      triggerShake();
      passwordInputRef.current?.focus();
      canvasRef.current?.playTone(230, 150, 0.14, 0.08);
      return;
    }

    setStatus('idle');
    setBusy(true);

    scheduleTimer(() => {
      setBusy(false);
      if (candidatePw === DEMO_PASSWORD) {
        setStatus('success');
        canvasRef.current?.playTone(659.25, 659.25, 0.18, 0.06, 'sine');
        scheduleTimer(
          () => canvasRef.current?.playTone(987.77, 987.77, 0.28, 0.07, 'sine'),
          85
        );
      } else {
        const dotNodes = dotLayerRef.current
          ? Array.from(dotLayerRef.current.children)
          : [];
        const dotRects = dotNodes.map((node) => node.getBoundingClientRect());
        setErrorText(`Incorrect password — try "${DEMO_PASSWORD}"`);
        setStatus('error');
        triggerShake();
        canvasRef.current?.playTone(260, 145, 0.18, 0.09);
        canvasRef.current?.dropDots(
          dotRects,
          pwBoxRef.current?.getBoundingClientRect() ?? null
        );
        setPassword('');
        passwordInputRef.current?.focus();
      }
    }, 360);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(password);
  };

  const handleSignOut = () => {
    setStatus('idle');
    setPassword('');
    setShowPw(false);
    setErrorText('Incorrect password — try again.');
    scheduleTimer(() => passwordInputRef.current?.focus(), 40);
  };

  const handleTryWrong = () => {
    canvasRef.current?.unlockAudio();
    if (status === 'success') {
      setStatus('idle');
    }
    setShowPw(false);
    setPassword(WRONG_DEMO_PW);
    // Allow masked dots to paint so exact coordinates can break free & fall
    scheduleTimer(() => runVerification(WRONG_DEMO_PW), 60);
  };

  const handleFillValid = () => {
    if (status === 'success') {
      setStatus('idle');
    }
    clearError();
    setPassword(DEMO_PASSWORD);
    scheduleTimer(() => passwordInputRef.current?.focus(), 20);
  };

  const dotCount = Math.min(password.length, 28);

  return (
    <section
      id="software-login-preview"
      aria-label="Interactive Software Login UI Preview"
      className="relative py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-t border-b border-slate-200 bg-slate-100 overflow-hidden"
    >
      <GravityPasswordCanvas
        ref={canvasRef}
        soundOn={soundOn}
        dotColorRgb="200, 30, 30"
      />

      {/* Subtle brand dot-grid & soft ambient tints */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(640px_420px_at_84%_14%,rgba(15,23,42,0.07),transparent_65%),radial-gradient(560px_380px_at_14%_86%,rgba(200,30,30,0.09),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(15,23,42,0.07)_1px,transparent_1px)] [background-size:24px_24px]"
      />

      <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center gap-6">
        <div className="text-center max-w-xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C81E1E]">
            Interactive UI Components
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
            Gravity Password Login Preview
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Preview-only UI demo showing how our software login screen looks and behaves. Test a wrong password to watch the dots drop and bounce, or enter the demo password below.
          </p>
          <p className="text-xs font-medium text-slate-500">
            Visual preview only — does not log in to any real portal or link outside this page.
          </p>
        </div>

        {/* Login Card */}
        <div
          className={`relative w-full max-w-[400px] bg-white border-[1.5px] rounded-[26px] p-6 sm:p-8 transition-all duration-200 ${
            status === 'success'
              ? 'border-emerald-300 shadow-[0_28px_64px_rgba(16,185,129,0.16),0_8px_20px_rgba(16,185,129,0.09)]'
              : 'border-slate-200 shadow-[0_28px_64px_rgba(15,23,42,0.09),0_8px_20px_rgba(200,30,30,0.05)]'
          }`}
        >
          <div className="flex items-center gap-3 mb-6">
            <div
              aria-hidden="true"
              className={`w-11 h-11 rounded-[13px] grid place-items-center shrink-0 text-white transition-all duration-200 ${
                status === 'success'
                  ? 'bg-emerald-500 scale-105 shadow-[0_8px_18px_rgba(16,185,129,0.28)]'
                  : 'bg-slate-950 shadow-[0_8px_18px_rgba(15,23,42,0.24)]'
              }`}
            >
              {status === 'success' ? (
                <Lock className="w-5 h-5" />
              ) : (
                <EvonixMark className="w-6 h-6 text-white" />
              )}
            </div>
            <div className="text-left">
              <h3 className="text-[19px] font-extrabold tracking-tight text-slate-950 leading-tight">
                {status === 'success' ? 'Access granted' : 'Welcome back'}
              </h3>
              <span className="block text-[12.5px] font-medium text-slate-500 mt-0.5">
                {status === 'success'
                  ? 'Your credentials were verified.'
                  : 'Sign in to Evonix Hisaab Pro workspace'}
              </span>
            </div>
          </div>

          {status !== 'success' ? (
            <form onSubmit={handleSubmit} noValidate className="text-left">
              <div className="mb-4">
                <label
                  htmlFor="showcase-email"
                  className="block text-[12.5px] font-bold text-slate-700 mb-1.5"
                >
                  Email address
                </label>
                <div className="h-[50px] rounded-[13px] border-[1.5px] border-slate-200 bg-slate-50 flex items-center px-3.5 focus-within:bg-white focus-within:border-slate-900 focus-within:ring-4 focus-within:ring-slate-900/10 transition-all">
                  <input
                    id="showcase-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    required
                    className="w-full h-full border-none outline-none bg-transparent text-[14.5px] font-semibold text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label
                  htmlFor="showcase-password"
                  className="flex items-center justify-between text-[12.5px] font-bold text-slate-700 mb-1.5"
                >
                  <span>Password</span>
                  <code className="font-mono text-[11px] font-semibold text-[#C81E1E] bg-red-50 px-2 py-0.5 rounded-md border border-red-100">
                    Demo: {DEMO_PASSWORD}
                  </code>
                </label>

                <div
                  ref={pwBoxRef}
                  className={`relative h-[50px] rounded-[13px] border-[1.5px] flex items-center px-3.5 transition-all ${
                    status === 'error'
                      ? 'bg-red-50 border-red-600 ring-4 ring-red-600/15'
                      : 'bg-slate-50 border-slate-200 focus-within:bg-white focus-within:border-slate-900 focus-within:ring-4 focus-within:ring-slate-900/10'
                  }`}
                >
                  <input
                    ref={passwordInputRef}
                    id="showcase-password"
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      clearError();
                      setPassword(e.target.value);
                    }}
                    placeholder="Enter password"
                    autoComplete="off"
                    className={`w-full h-full border-none outline-none bg-transparent text-[14.5px] font-semibold ${
                      showPw
                        ? 'text-slate-900'
                        : 'text-transparent caret-[#C81E1E]'
                    } placeholder:text-slate-400`}
                  />

                  {!showPw && (
                    <div
                      ref={dotLayerRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 right-12 top-0 bottom-0 flex items-center gap-[5px] overflow-hidden"
                    >
                      {Array.from({ length: dotCount }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`w-[9px] h-[9px] rounded-full shrink-0 transition-colors duration-150 ${
                            status === 'error' ? 'bg-[#C81E1E]' : 'bg-slate-950'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowPw((prev) => !prev)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="w-8 h-8 ml-1.5 rounded-lg grid place-items-center text-slate-500 hover:bg-slate-900/5 hover:text-slate-900 transition-colors shrink-0 cursor-pointer"
                  >
                    {showPw ? (
                      <EyeOff className="w-[18px] h-[18px]" />
                    ) : (
                      <Eye className="w-[18px] h-[18px]" />
                    )}
                  </button>
                </div>
              </div>

              <div
                role="alert"
                className={`min-h-[20px] -mt-1.5 mb-3 text-[12.5px] font-semibold text-red-600 flex items-center gap-1.5 transition-all duration-200 ${
                  status === 'error'
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 -translate-y-1 pointer-events-none'
                }`}
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorText}</span>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-[50px] rounded-[13px] bg-[#C81E1E] hover:bg-[#A6171E] active:scale-[0.985] text-white font-bold text-[15px] shadow-[0_12px_24px_rgba(200,30,30,0.28)] hover:shadow-[0_14px_28px_rgba(200,30,30,0.34)] transition-all inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-75"
              >
                {busy && (
                  <span
                    aria-hidden="true"
                    className="w-[17px] h-[17px] rounded-full border-[2.5px] border-white/35 border-t-white animate-spin"
                  />
                )}
                <span>{busy ? 'Checking...' : 'Log in'}</span>
              </button>
            </form>
          ) : (
            <div
              role="status"
              className="flex flex-col items-center text-center pt-2 pb-1 gap-3.5"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-300 text-emerald-500 grid place-items-center">
                <Check className="w-8 h-8 stroke-[2.6]" />
              </div>
              <h4 className="text-xl font-extrabold text-slate-950">
                Signed in successfully
              </h4>
              <p className="text-[13.5px] text-slate-500 max-w-[280px] leading-relaxed">
                Authenticated as {email || 'owner@evonixtec.com'}. Ready to test the gravity drop again?
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="h-11 px-5 rounded-xl border-[1.5px] border-slate-200 bg-white hover:border-slate-900 hover:bg-slate-50 text-slate-900 font-bold text-[13.5px] transition-colors cursor-pointer"
                >
                  Sign out &amp; test again
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Interactive test controls dock */}
        <div
          role="toolbar"
          aria-label="Interactive test controls"
          className="inline-flex flex-wrap items-center justify-center gap-1.5 px-2 py-1.5 rounded-full bg-white/95 border border-slate-900/10 shadow-[0_8px_24px_rgba(15,23,42,0.08)]"
        >
          <button
            type="button"
            onClick={handleTryWrong}
            className="rounded-full bg-[#C81E1E] hover:bg-[#A6171E] text-white text-xs font-bold px-3.5 py-1.5 transition-colors cursor-pointer"
          >
            Try Wrong Password
          </button>
          <button
            type="button"
            onClick={handleFillValid}
            className="rounded-full text-slate-700 hover:bg-slate-900/5 text-xs font-bold px-3 py-1.5 transition-colors cursor-pointer"
          >
            Fill Valid
          </button>
          <button
            type="button"
            onClick={() => {
              setSoundOn((prev) => {
                const next = !prev;
                if (next) canvasRef.current?.unlockAudio();
                return next;
              });
            }}
            className="rounded-full text-slate-700 hover:bg-slate-900/5 text-xs font-bold px-3 py-1.5 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            {soundOn ? (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>Sound</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>Muted</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};

export default SoftwareLoginShowcase;
