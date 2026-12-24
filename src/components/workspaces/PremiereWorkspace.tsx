import { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Scissors,
  MousePointer2,
  Trash2,
  Sparkles,
  Type,
  Download,
  Columns2,
  Check,
  X,
} from 'lucide-react';
import { DemoKind } from '../../types/tutor';

const CLIP_IMAGE = '/src/assets/images/premiere_mountain_clip_1798091686524.jpg';

export interface PremiereState {
  workspace: 'editing' | 'color';
  tool: 'select' | 'razor';
  playheadSec: number; // 0 to 10
  isPlaying: boolean;
  isSplit: boolean;
  tailRemoved: boolean;
  hasDissolve: boolean;
  hasTitle: boolean;
  compareMode: boolean;
  temp: number; // -40 to +50 (warmth)
  contrast: number; // -30 to +50
  saturation: number; // 50 to 160 (%)
}

export function getInitialPremiereState(kind: DemoKind | null): PremiereState {
  if (kind === 'color') {
    return {
      workspace: 'editing',
      tool: 'select',
      playheadSec: 2,
      isPlaying: false,
      isSplit: true,
      tailRemoved: true,
      hasDissolve: true,
      hasTitle: false,
      compareMode: false,
      temp: 0,
      contrast: 0,
      saturation: 100,
    };
  }
  return {
    workspace: 'editing',
    tool: 'select',
    playheadSec: 0,
    isPlaying: false,
    isSplit: false,
    tailRemoved: false,
    hasDissolve: false,
    hasTitle: false,
    compareMode: false,
    temp: 0,
    contrast: 0,
    saturation: 100,
  };
}

interface PremiereWorkspaceProps {
  demoKind: DemoKind | null;
  resetSignal: number;
  onUserAction: (targetId: string) => void;
}

export default function PremiereWorkspace({
  demoKind,
  resetSignal,
  onUserAction,
}: PremiereWorkspaceProps) {
  const [state, setState] = useState<PremiereState>(() => getInitialPremiereState(demoKind));
  const [showExportModal, setShowExportModal] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setState(getInitialPremiereState(demoKind));
    setShowExportModal(false);
  }, [demoKind, resetSignal]);

  const sequenceDuration = state.tailRemoved ? 4 : 10;

  useEffect(() => {
    if (state.isPlaying) {
      timerRef.current = window.setInterval(() => {
        setState((prev) => {
          const maxSec = prev.tailRemoved ? 4 : 10;
          const next = +(prev.playheadSec + 0.1).toFixed(1);
          if (next >= maxSec) {
            return { ...prev, playheadSec: 0, isPlaying: false };
          }
          return { ...prev, playheadSec: next };
        });
      }, 100);
    } else if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [state.isPlaying]);

  const formatTimecode = (sec: number) => {
    const whole = Math.floor(sec);
    const frames = Math.round((sec - whole) * 24);
    return `00:00:${String(whole).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
  };

  // Real-time CSS filter grading simulating Lumetri Color
  const sepiaAmt = state.temp > 0 ? Math.min(0.45, state.temp / 110) : 0;
  const hueShift = state.temp < 0 ? state.temp * 0.45 : state.temp * -0.15;
  const contrastVal = 1 + state.contrast / 100;
  const satVal = state.saturation / 100;
  const gradedFilter = `contrast(${contrastVal.toFixed(2)}) saturate(${satVal.toFixed(2)}) sepia(${sepiaAmt.toFixed(2)}) hue-rotate(${hueShift.toFixed(1)}deg)`;

  const fadeOpacity =
    state.hasDissolve && state.playheadSec < 1.2
      ? Math.max(0.15, state.playheadSec / 1.2)
      : 1;

  return (
    <div className="flex h-[560px] flex-col overflow-hidden rounded-xl border border-[#2C2D35] bg-[#16161B] text-[#E5E7EB] shadow-sm">
      {/* Top Premiere Workspace Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#2A2B33] bg-[#1C1C23] px-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-tutor-id="premiere-tab-editing"
            onClick={() => {
              setState((p) => ({ ...p, workspace: 'editing' }));
              onUserAction('premiere-tab-editing');
            }}
            className={`rounded px-3 py-1 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              state.workspace === 'editing'
                ? 'bg-[#2E303A] text-white'
                : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            Editing
          </button>
          <button
            type="button"
            data-tutor-id="premiere-tab-color"
            onClick={() => {
              setState((p) => ({ ...p, workspace: 'color' }));
              onUserAction('premiere-tab-color');
            }}
            className={`rounded px-3 py-1 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              state.workspace === 'color'
                ? 'bg-[#2E303A] text-white'
                : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            Color
          </button>
        </div>

        <div className="hidden sm:block font-mono text-[11px] text-[#9CA3AF]">
          Coastal_Drive_Reel.prproj
        </div>

        <button
          type="button"
          data-tutor-id="premiere-btn-export"
          onClick={() => {
            setShowExportModal(true);
            onUserAction('premiere-btn-export');
          }}
          className="inline-flex h-7 items-center gap-1.5 rounded bg-white px-3 text-[12px] font-semibold text-[#18181B] transition-colors hover:bg-[#E4E4E7] whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          Export
        </button>
      </div>

      {/* Upper Split: Effects / Lumetri Panel + Program Monitor */}
      <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
        {/* Left Panel: Lumetri Color or Effects */}
        <aside className="studio-scroll w-full shrink-0 overflow-y-auto border-b border-[#2A2B33] bg-[#1C1C23] p-3.5 sm:w-60 sm:border-r sm:border-b-0">
          {state.workspace === 'color' ? (
            <div className="space-y-4">
              <div>
                <div className="text-[12px] font-semibold text-white">Lumetri Color</div>
                <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
                  Basic Correction
                </p>
              </div>

              {/* Temperature */}
              <div data-tutor-id="premiere-slider-temp" className="rounded-lg bg-[#25262F] p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-[#E5E7EB]">Temperature</span>
                  <span className="font-mono tabular-nums text-[#FCD34D]">
                    {state.temp > 0 ? `+${state.temp}` : state.temp}
                  </span>
                </div>
                <input
                  type="range"
                  min={-40}
                  max={50}
                  value={state.temp}
                  aria-label="Temperature"
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setState((p) => ({ ...p, temp: val }));
                    if (val >= 15) onUserAction('premiere-slider-temp');
                  }}
                  className="studio-slider w-full"
                  style={{
                    background: 'linear-gradient(90deg, #3B82F6 0%, #64748B 45%, #F59E0B 100%)',
                  }}
                />
              </div>

              {/* Contrast */}
              <div data-tutor-id="premiere-slider-contrast" className="rounded-lg bg-[#25262F] p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-[#E5E7EB]">Contrast</span>
                  <span className="font-mono tabular-nums text-[#E5E7EB]">
                    {state.contrast > 0 ? `+${state.contrast}` : state.contrast}
                  </span>
                </div>
                <input
                  type="range"
                  min={-30}
                  max={50}
                  value={state.contrast}
                  aria-label="Contrast"
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setState((p) => ({ ...p, contrast: val }));
                    if (val >= 12) onUserAction('premiere-slider-contrast');
                  }}
                  className="studio-slider w-full bg-[#4B5563]"
                />
              </div>

              {/* Saturation */}
              <div data-tutor-id="premiere-slider-sat" className="rounded-lg bg-[#25262F] p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-[#E5E7EB]">Saturation</span>
                  <span className="font-mono tabular-nums text-[#A5B4FC]">
                    {state.saturation}%
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={160}
                  value={state.saturation}
                  aria-label="Saturation"
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setState((p) => ({ ...p, saturation: val }));
                    if (val >= 115) onUserAction('premiere-slider-sat');
                  }}
                  className="studio-slider w-full"
                  style={{
                    background: 'linear-gradient(90deg, #6B7280 0%, #6366F1 60%, #EC4899 100%)',
                  }}
                />
              </div>

              <button
                type="button"
                data-tutor-id="premiere-btn-title"
                onClick={() => {
                  setState((p) => ({ ...p, hasTitle: true }));
                  onUserAction('premiere-btn-title');
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#3F414E] bg-[#25262F] py-2 text-[12px] font-medium text-[#E5E7EB] transition-colors hover:bg-[#323440]"
              >
                <Type className="h-3.5 w-3.5" />
                {state.hasTitle ? 'Title Added (V2)' : 'Add Title Overlay'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <div className="text-[12px] font-semibold text-white">Effects & Graphics</div>
                <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
                  Apply directly to track V1/V2
                </p>
              </div>
              <button
                type="button"
                data-tutor-id="premiere-btn-transition"
                onClick={() => {
                  setState((p) => ({ ...p, hasDissolve: true }));
                  onUserAction('premiere-btn-transition');
                }}
                className={`flex w-full items-center gap-2 rounded-md border px-3 py-2.5 text-left text-[12px] font-medium transition-colors ${
                  state.hasDissolve
                    ? 'border-[#6366F1] bg-[#6366F1]/15 text-white'
                    : 'border-[#333542] bg-[#25262F] text-[#E5E7EB] hover:bg-[#30323E]'
                }`}
              >
                <Sparkles className="h-4 w-4 text-[#A5B4FC]" />
                <span>Add Cross Dissolve</span>
              </button>
              <button
                type="button"
                data-tutor-id="premiere-btn-title"
                onClick={() => {
                  setState((p) => ({ ...p, hasTitle: true }));
                  onUserAction('premiere-btn-title');
                }}
                className={`flex w-full items-center gap-2 rounded-md border px-3 py-2.5 text-left text-[12px] font-medium transition-colors ${
                  state.hasTitle
                    ? 'border-[#6366F1] bg-[#6366F1]/15 text-white'
                    : 'border-[#333542] bg-[#25262F] text-[#E5E7EB] hover:bg-[#30323E]'
                }`}
              >
                <Type className="h-4 w-4 text-[#A5B4FC]" />
                <span>Add Title Overlay</span>
              </button>
              <div className="pt-2 text-[11px] leading-relaxed text-[#9CA3AF]">
                Tip: Switch to the <strong className="text-white">Color</strong> tab above to warm up your footage with Lumetri sliders.
              </div>
            </div>
          )}
        </aside>

        {/* Center Program Monitor */}
        <div className="flex min-w-0 flex-1 flex-col bg-[#111115] p-3">
          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg bg-black">
            {/* Graded image layer */}
            <img
              src={CLIP_IMAGE}
              alt="Coastal highway video preview frame"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-opacity duration-200"
              style={{
                filter: state.compareMode ? 'none' : gradedFilter,
                opacity: fadeOpacity,
              }}
            />
            {/* Split Before / After line when Compare is on */}
            {state.compareMode && (
              <>
                <div
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  style={{ clipPath: 'inset(0 0 0 50%)' }}
                >
                  <img
                    src={CLIP_IMAGE}
                    alt="Graded right half"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                    style={{ filter: gradedFilter }}
                  />
                </div>
                <div className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 bg-white/90" />
                <span className="absolute left-3 top-3 rounded bg-black/70 px-2 py-0.5 font-mono text-[10px] font-medium text-white">
                  Before (Raw)
                </span>
                <span className="absolute right-3 top-3 rounded bg-black/70 px-2 py-0.5 font-mono text-[10px] font-medium text-white">
                  After (Graded)
                </span>
              </>
            )}

            {/* Lower-third Title Overlay */}
            {state.hasTitle && (
              <div className="absolute bottom-5 left-5 rounded bg-black/55 px-3.5 py-2 backdrop-blur-sm">
                <div className="font-display text-[15px] font-semibold leading-tight text-white">
                  Pacific Coast Highway
                </div>
                <div className="text-[11px] text-[#E5E7EB]">Late Afternoon Drive</div>
              </div>
            )}
          </div>

          {/* Monitor Transport Bar */}
          <div className="mt-2.5 flex items-center justify-between gap-3">
            <span className="font-mono text-[12px] tabular-nums text-[#60A5FA]">
              {formatTimecode(state.playheadSec)}
            </span>

            <button
              type="button"
              data-tutor-id="premiere-btn-play"
              onClick={() => {
                setState((p) => ({ ...p, isPlaying: !p.isPlaying }));
                onUserAction('premiere-btn-play');
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#2A2B35] px-4 text-[12px] font-semibold text-white transition-colors hover:bg-[#3A3C49]"
            >
              {state.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {state.isPlaying ? 'Pause' : 'Play'}
            </button>

            <button
              type="button"
              data-tutor-id="premiere-btn-compare"
              onClick={() => {
                setState((p) => ({ ...p, compareMode: !p.compareMode }));
                onUserAction('premiere-btn-compare');
              }}
              className={`inline-flex h-7 items-center gap-1.5 rounded px-2.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                state.compareMode
                  ? 'bg-[#6366F1] text-white'
                  : 'bg-[#25262F] text-[#CBD5E1] hover:bg-[#323440]'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              Compare
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Timeline Section */}
      <div className="flex h-44 shrink-0 border-t border-[#2A2B33] bg-[#18181E]">
        {/* Vertical Tool Strip */}
        <div className="flex w-12 shrink-0 flex-col items-center gap-2 border-r border-[#2A2B33] bg-[#1C1C23] py-3">
          <button
            type="button"
            data-tutor-id="premiere-tool-select"
            title="Selection Tool (V)"
            onClick={() => {
              setState((p) => ({ ...p, tool: 'select' }));
              onUserAction('premiere-tool-select');
            }}
            className={`flex h-8 w-8 items-center justify-center rounded transition-colors ${
              state.tool === 'select' ? 'bg-[#4F46E5] text-white' : 'text-[#9CA3AF] hover:bg-white/10'
            }`}
          >
            <MousePointer2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            data-tutor-id="premiere-tool-razor"
            title="Razor Tool (C)"
            onClick={() => {
              setState((p) => ({ ...p, tool: 'razor' }));
              onUserAction('premiere-tool-razor');
            }}
            className={`flex h-8 w-8 items-center justify-center rounded transition-colors ${
              state.tool === 'razor' ? 'bg-[#E5484D] text-white' : 'text-[#9CA3AF] hover:bg-white/10'
            }`}
          >
            <Scissors className="h-4 w-4" />
          </button>
          <button
            type="button"
            data-tutor-id="premiere-btn-delete-tail"
            title="Remove Tail Clip"
            disabled={!state.isSplit || state.tailRemoved}
            onClick={() => {
              setState((p) => ({ ...p, tailRemoved: true, playheadSec: 0 }));
              onUserAction('premiere-btn-delete-tail');
            }}
            className="flex h-8 w-8 items-center justify-center rounded text-[#F87171] transition-colors hover:bg-red-500/15 disabled:opacity-30"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Timeline Tracks */}
        <div className="flex min-w-0 flex-1 flex-col p-3">
          {/* Ruler */}
          <div className="mb-2 flex items-center gap-4 border-b border-[#2A2B33] pb-1.5 font-mono text-[10px] text-[#9CA3AF] tabular-nums">
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, playheadSec: 0 }))}
              className="hover:text-white"
            >
              00:00
            </button>
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, playheadSec: 2 }))}
              className="hover:text-white"
            >
              00:02
            </button>
            <button
              type="button"
              data-tutor-id="premiere-playhead-mid"
              onClick={() => {
                setState((p) => ({ ...p, playheadSec: 4 }));
                onUserAction('premiere-playhead-mid');
              }}
              className={`rounded px-1.5 py-0.5 font-semibold transition-colors ${
                Math.abs(state.playheadSec - 4) < 0.3
                  ? 'bg-[#60A5FA] text-[#0F172A]'
                  : 'text-[#CBD5E1] hover:bg-white/10'
              }`}
            >
              00:04
            </button>
            <span>00:06</span>
            <span>00:08</span>
            <span>00:10</span>
          </div>

          <div className="relative flex-1 space-y-2">
            {/* Playhead Line */}
            <div
              className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-[#60A5FA] transition-all duration-100"
              style={{ left: `${(state.playheadSec / 10) * 100}%` }}
            />

            {/* Track V2: Title */}
            <div className="flex h-7 items-center gap-2">
              <span className="w-7 font-mono text-[10px] text-[#9CA3AF]">V2</span>
              <div className="relative flex-1 h-full rounded bg-[#1E1E26]">
                {state.hasTitle && (
                  <div
                    className="absolute inset-y-0 left-0 flex items-center rounded bg-[#A855F7]/80 px-2.5 text-[10px] font-semibold text-white"
                    style={{ width: state.tailRemoved ? '40%' : '50%' }}
                  >
                    Lower-Third Title
                  </div>
                )}
              </div>
            </div>

            {/* Track V1: Video Clip */}
            <div className="flex h-10 items-center gap-2">
              <span className="w-7 font-mono text-[10px] text-[#9CA3AF]">V1</span>
              <div className="relative flex flex-1 h-full items-center rounded bg-[#1E1E26]">
                {!state.isSplit ? (
                  <button
                    type="button"
                    data-tutor-id="premiere-clip-main"
                    onClick={() => {
                      if (state.tool === 'razor') {
                        setState((p) => ({ ...p, isSplit: true }));
                        onUserAction('premiere-clip-main');
                      } else {
                        setState((p) => ({ ...p, isSplit: true }));
                        onUserAction('premiere-clip-main');
                      }
                    }}
                    className={`flex h-full w-full items-center justify-between rounded bg-[#3B82F6]/75 px-3 text-[11px] font-medium text-white transition-colors hover:bg-[#3B82F6]/90 ${
                      state.tool === 'razor' ? 'cursor-crosshair ring-1 ring-[#E5484D]' : 'cursor-pointer'
                    }`}
                  >
                    <span>
                      {state.hasDissolve ? 'Dissolve · ' : ''}Coastal_Drive.mp4 (00:10)
                    </span>
                    <span className="font-mono text-[10px] opacity-80">
                      {state.tool === 'razor' ? 'Click to cut here' : 'Select Razor (C) to split'}
                    </span>
                  </button>
                ) : (
                  <div className="flex h-full w-full items-center gap-1">
                    <div className="flex h-full w-[40%] items-center rounded bg-[#3B82F6]/85 px-2.5 text-[11px] font-medium text-white">
                      {state.hasDissolve ? 'Fade · ' : ''}Clip A (00:04)
                    </div>
                    {!state.tailRemoved && (
                      <div className="flex h-full flex-1 items-center justify-between rounded border border-dashed border-[#F87171]/70 bg-[#475569]/65 px-2.5 text-[11px] text-[#E2E8F0]">
                        <span>Extra tail (00:06)</span>
                        <span className="text-[10px] text-[#FCA5A5]">Use Trash icon to remove</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Track A1: Audio */}
            <div className="flex h-7 items-center gap-2">
              <span className="w-7 font-mono text-[10px] text-[#9CA3AF]">A1</span>
              <div className="relative flex-1 h-full rounded bg-[#1E1E26]">
                <div
                  className="flex h-full items-center rounded bg-[#10B981]/55 px-2.5 font-mono text-[10px] text-white/90"
                  style={{ width: state.tailRemoved ? '40%' : '100%' }}
                >
                  Ocean_Ambience.wav
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-sm rounded-xl border border-[#2E303A] bg-[#1C1C23] p-5 text-white shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[17px] font-semibold">Sequence ready to export</h3>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="rounded p-1 text-[#9CA3AF] hover:bg-white/10"
                aria-label="Close export modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 text-[13px] text-[#CBD5E1]">
              Format: H.264 MP4 · 1920 × 1080 · 24fps
            </p>
            <div className="mt-4 space-y-1.5 rounded-lg bg-[#25262F] p-3 text-[12px] text-[#E5E7EB]">
              <div className="flex justify-between">
                <span>Duration</span>
                <span className="font-mono tabular-nums">00:0{sequenceDuration}:00</span>
              </div>
              <div className="flex justify-between">
                <span>Transition</span>
                <span className="font-mono">{state.hasDissolve ? 'Cross Dissolve' : 'Cut'}</span>
              </div>
              <div className="flex justify-between">
                <span>Color Grade</span>
                <span className="font-mono tabular-nums">
                  Temp {state.temp > 0 ? `+${state.temp}` : state.temp} · Sat {state.saturation}%
                </span>
              </div>
              <div className="flex justify-between">
                <span>Title Overlay</span>
                <span className="font-mono">{state.hasTitle ? 'Included' : 'None'}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowExportModal(false)}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4F46E5] py-2.5 text-[13px] font-semibold text-white hover:bg-[#4338CA]"
            >
              <Check className="h-4 w-4" />
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
