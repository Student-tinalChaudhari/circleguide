import { useEffect, useState, useCallback, useLayoutEffect } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { TutorStep } from '../types/tutor';

interface MarkerCircleOverlayProps {
  step: TutorStep | null;
  stepIndex: number;
  totalSteps: number;
  onPrev: () => void;
  onSkip: () => void;
  onClose: () => void;
  /** Changing this key replays the marker draw animation and re-measures target */
  measureToken?: string | number;
}

interface TargetRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export default function MarkerCircleOverlay({
  step,
  stepIndex,
  totalSteps,
  onPrev,
  onSkip,
  onClose,
  measureToken,
}: MarkerCircleOverlayProps) {
  const [rect, setRect] = useState<TargetRect | null>(null);
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  });

  const measure = useCallback(() => {
    if (!step) {
      setRect(null);
      return;
    }
    const el = document.querySelector(`[data-tutor-id="${step.targetId}"]`) as HTMLElement | null;
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) {
      setRect(null);
      return;
    }
    setRect({
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
    });
    setViewport({ width: window.innerWidth, height: window.innerHeight });
  }, [step]);

  useLayoutEffect(() => {
    measure();
    // Scroll target into view smoothly if offscreen
    if (step) {
      const el = document.querySelector(`[data-tutor-id="${step.targetId}"]`) as HTMLElement | null;
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.top < 72 || r.bottom > window.innerHeight - 24) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        }
      }
    }
  }, [step, measureToken, measure]);

  useEffect(() => {
    if (!step) return;
    const raf = window.requestAnimationFrame(measure);
    const t1 = window.setTimeout(measure, 120);
    const t2 = window.setTimeout(measure, 360);

    const handleChange = () => measure();
    window.addEventListener('resize', handleChange);
    window.addEventListener('scroll', handleChange, true);

    const observer = new MutationObserver(() => {
      window.requestAnimationFrame(measure);
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'data-tutor-id'],
    });

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('resize', handleChange);
      window.removeEventListener('scroll', handleChange, true);
      observer.disconnect();
    };
  }, [step, measure]);

  if (!step || !rect) return null;

  const padX = Math.max(10, Math.min(18, rect.width * 0.14));
  const padY = Math.max(8, Math.min(14, rect.height * 0.2));

  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const rx = rect.width / 2 + padX;
  const ry = rect.height / 2 + padY;

  // Hand-drawn organic double-stroke ellipse path around the target
  const svgLeft = cx - rx - 14;
  const svgTop = cy - ry - 14;
  const svgWidth = (rx + 14) * 2;
  const svgHeight = (ry + 14) * 2;

  const ex = svgWidth / 2;
  const ey = svgHeight / 2;

  // Slightly asymmetric hand-drawn loop path
  const markerPath = `
    M ${ex - rx * 0.96} ${ey + ry * 0.08}
    C ${ex - rx * 1.02} ${ey - ry * 0.72}, ${ex - rx * 0.25} ${ey - ry * 1.06}, ${ex + rx * 0.36} ${ey - ry * 0.94}
    C ${ex + rx * 0.98} ${ey - ry * 0.8}, ${ex + rx * 1.08} ${ey - ry * 0.05}, ${ex + rx * 0.9} ${ey + ry * 0.56}
    C ${ex + rx * 0.7} ${ey + ry * 1.08}, ${ex - rx * 0.18} ${ey + ry * 1.06}, ${ex - rx * 0.74} ${ey + ry * 0.72}
    C ${ex - rx * 1.04} ${ey + ry * 0.5}, ${ex - rx * 1.02} ${ey - ry * 0.12}, ${ex - rx * 0.78} ${ey - ry * 0.36}
  `;

  // Compute safe floating tooltip card position
  const cardWidth = Math.min(288, viewport.width - 24);
  const estimatedCardHeight = 176;
  const margin = 16;

  let cardTop = cy + ry + margin;
  let cardLeft = cx - cardWidth / 2;

  // If not enough room below, try above
  if (cardTop + estimatedCardHeight > viewport.height - 16) {
    if (cy - ry - margin - estimatedCardHeight > 72) {
      cardTop = cy - ry - margin - estimatedCardHeight;
    } else if (cx + rx + margin + cardWidth < viewport.width - 16) {
      cardLeft = cx + rx + margin;
      cardTop = Math.max(76, Math.min(viewport.height - estimatedCardHeight - 16, cy - estimatedCardHeight / 2));
    } else if (cx - rx - margin - cardWidth > 16) {
      cardLeft = cx - rx - margin - cardWidth;
      cardTop = Math.max(76, Math.min(viewport.height - estimatedCardHeight - 16, cy - estimatedCardHeight / 2));
    } else {
      cardTop = Math.max(76, viewport.height - estimatedCardHeight - 20);
    }
  }

  // Clamp horizontally
  cardLeft = Math.max(12, Math.min(viewport.width - cardWidth - 12, cardLeft));

  return (
    <>
      {/* Subtle spotlight halo + hand-drawn coral marker ring (never blocks clicks!) */}
      <div
        className="pointer-events-none fixed inset-0 z-40"
        aria-hidden="true"
      >
        {/* Target soft glow ring */}
        <div
          className="absolute rounded-xl transition-transform duration-200"
          style={{
            left: rect.left - 4,
            top: rect.top - 4,
            width: rect.width + 8,
            height: rect.height + 8,
            boxShadow: '0 0 0 2px rgba(217, 56, 46, 0.22)',
          }}
        />

        {/* Animated hand-drawn marker circle */}
        <svg
          key={step.id}
          width={svgWidth}
          height={svgHeight}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="absolute overflow-visible animate-tutor-breathe"
          style={{
            left: svgLeft,
            top: svgTop,
          }}
        >
          {/* Soft white under-stroke for contrast on dark Premiere & Excel */}
          <path
            d={markerPath}
            fill="none"
            stroke="rgba(255, 255, 255, 0.9)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-tutor-draw"
          />
          {/* Vivid minimal marker stroke */}
          <path
            d={markerPath}
            fill="none"
            stroke="#D9382E"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-tutor-draw"
          />
        </svg>

        {/* Small step badge pinned to top-left corner of the circle */}
        <div
          className="absolute flex h-6 w-6 items-center justify-center rounded-full bg-[#D9382E] text-[12px] font-bold text-white shadow-sm ring-2 ring-white"
          style={{
            left: cx - rx - 4,
            top: cy - ry - 4,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {stepIndex + 1}
        </div>
      </div>

      {/* Floating interactive instruction callout */}
      <div
        key={`card-${step.id}`}
        role="dialog"
        aria-label={`Tutor step ${stepIndex + 1}: ${step.title}`}
        className="animate-tutor-card fixed z-50 rounded-xl border border-[#E4E4E7] bg-white p-4 text-[#18181B] shadow-xl"
        style={{
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
        }}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold text-[#B52A21] tabular-nums">
            Step {stepIndex + 1} of {totalSteps}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Stop tutorial"
            className="flex h-6 w-6 items-center justify-center rounded-md text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <h4 className="font-display text-[15px] font-semibold leading-snug text-[#18181B]">
          {step.title}
        </h4>
        <p className="mt-1 text-[13px] leading-relaxed text-[#3F3F46]">
          {step.instruction}
        </p>
        <p className="mt-2 border-t border-[#F4F4F5] pt-2 text-[12px] leading-snug text-[#71717A]">
          Why: {step.why}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={stepIndex === 0}
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[12px] font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B] disabled:opacity-35 disabled:hover:bg-transparent whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1 rounded-md bg-[#18181B] px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-[#27272A] whitespace-nowrap shrink-0"
          >
            {stepIndex + 1 >= totalSteps ? 'Finish' : 'Next step'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </>
  );
}
