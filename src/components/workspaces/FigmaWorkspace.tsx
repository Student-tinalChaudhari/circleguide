import { useState, useEffect } from 'react';
import {
  Frame,
  Square,
  Type,
  MousePointer2,
  Download,
  Check,
  X,
  Plus,
} from 'lucide-react';
import { DemoKind } from '../../types/tutor';

export interface FigmaState {
  hasFrame: boolean;
  hasMedia: boolean;
  hasText: boolean;
  hasButton: boolean;
  selectedLayer: 'frame' | 'media' | 'title' | 'button' | null;
  frameFill: string;
  titleColor: string;
  buttonFill: string;
  rounded: boolean;
  shadow: boolean;
  activeTool: 'select' | 'frame' | 'rect' | 'text';
  exported: boolean;
}

const PRODUCT_PHOTO = '/src/assets/images/figma_product_photo_1798091685612.jpg';

export function getInitialFigmaState(kind: DemoKind | null): FigmaState {
  if (kind === 'color') {
    // Pre-built unstyled gray wireframe ready to add color!
    return {
      hasFrame: true,
      hasMedia: true,
      hasText: true,
      hasButton: true,
      selectedLayer: 'frame',
      frameFill: '#E2E8F0',
      titleColor: '#94A3B8',
      buttonFill: '#CBD5E1',
      rounded: true,
      shadow: false,
      activeTool: 'select',
      exported: false,
    };
  }
  // Empty canvas for build or overall project demo
  return {
    hasFrame: false,
    hasMedia: false,
    hasText: false,
    hasButton: false,
    selectedLayer: null,
    frameFill: '#E2E8F0',
    titleColor: '#475569',
    buttonFill: '#CBD5E1',
    rounded: false,
    shadow: false,
    activeTool: 'select',
    exported: false,
  };
}

interface FigmaWorkspaceProps {
  demoKind: DemoKind | null;
  resetSignal: number;
  onUserAction: (targetId: string) => void;
}

export default function FigmaWorkspace({
  demoKind,
  resetSignal,
  onUserAction,
}: FigmaWorkspaceProps) {
  const [state, setState] = useState<FigmaState>(() => getInitialFigmaState(demoKind));
  const [showExportModal, setShowExportModal] = useState(false);

  useEffect(() => {
    setState(getInitialFigmaState(demoKind));
    setShowExportModal(false);
  }, [demoKind, resetSignal]);

  const applySwatch = (hex: string, targetId: string) => {
    setState((prev) => {
      if (prev.selectedLayer === 'button') {
        return { ...prev, buttonFill: hex };
      }
      if (prev.selectedLayer === 'title') {
        return { ...prev, titleColor: hex };
      }
      return { ...prev, frameFill: hex };
    });
    onUserAction(targetId);
  };

  const buttonTextIsLight = ['#4F46E5', '#059669', '#E5484D', '#14171F'].includes(state.buttonFill);
  const frameIsDark = state.frameFill === '#14171F';

  const currentColorLabel =
    state.selectedLayer === 'button'
      ? state.buttonFill
      : state.selectedLayer === 'title'
      ? state.titleColor
      : state.frameFill;

  return (
    <div className="flex h-[560px] flex-col overflow-hidden rounded-xl border border-[#D4D8DF] bg-[#F1F3F5] text-[#14171F] shadow-sm">
      {/* Top Editor Toolbar */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-[#2C2E33] bg-[#1E1F24] px-3 text-white">
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Move (V)"
            onClick={() => setState((p) => ({ ...p, activeTool: 'select' }))}
            className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
              state.activeTool === 'select' ? 'bg-[#0D99FF] text-white' : 'text-[#CBD5E1] hover:bg-white/10'
            }`}
          >
            <MousePointer2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            data-tutor-id="figma-tool-frame"
            onClick={() => {
              setState((p) => ({
                ...p,
                activeTool: 'frame',
                hasFrame: true,
                selectedLayer: 'frame',
              }));
              onUserAction('figma-tool-frame');
            }}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              state.activeTool === 'frame' ? 'bg-[#0D99FF] text-white' : 'text-[#E2E8F0] hover:bg-white/10'
            }`}
          >
            <Frame className="h-3.5 w-3.5" />
            <span>Frame</span>
            <span className="font-mono text-[10px] opacity-70">F</span>
          </button>
          <button
            type="button"
            data-tutor-id="figma-tool-rect"
            onClick={() => {
              setState((p) => ({
                ...p,
                activeTool: 'rect',
                hasFrame: true,
                hasMedia: true,
                selectedLayer: 'media',
              }));
              onUserAction('figma-tool-rect');
            }}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              state.activeTool === 'rect' ? 'bg-[#0D99FF] text-white' : 'text-[#E2E8F0] hover:bg-white/10'
            }`}
          >
            <Square className="h-3.5 w-3.5" />
            <span>Rect</span>
            <span className="font-mono text-[10px] opacity-70">R</span>
          </button>
          <button
            type="button"
            data-tutor-id="figma-tool-text"
            onClick={() => {
              setState((p) => ({
                ...p,
                activeTool: 'text',
                hasFrame: true,
                hasText: true,
                selectedLayer: 'title',
              }));
              onUserAction('figma-tool-text');
            }}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              state.activeTool === 'text' ? 'bg-[#0D99FF] text-white' : 'text-[#E2E8F0] hover:bg-white/10'
            }`}
          >
            <Type className="h-3.5 w-3.5" />
            <span>Text</span>
            <span className="font-mono text-[10px] opacity-70">T</span>
          </button>
        </div>

        <div className="hidden sm:block text-[12px] font-medium text-[#CBD5E1]">
          Product Card · Untitled
        </div>

        <button
          type="button"
          data-tutor-id="figma-export-btn"
          onClick={() => {
            setState((p) => ({ ...p, exported: true }));
            setShowExportModal(true);
            onUserAction('figma-export-btn');
          }}
          className="inline-flex h-7 items-center gap-1.5 rounded-md bg-white px-3 text-[12px] font-semibold text-[#18181B] transition-colors hover:bg-[#E4E4E7] whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          Export
        </button>
      </div>

      {/* Main 3-Pane Editor Body */}
      <div className="flex min-h-0 flex-1">
        {/* Left Layers Panel */}
        <aside className="hidden w-48 shrink-0 flex-col border-r border-[#DDE1E6] bg-white sm:flex">
          <div className="border-b border-[#EEF0F3] px-3 py-2 text-[11px] font-semibold text-[#64748B]">
            Layers
          </div>
          <div className="studio-scroll flex-1 space-y-0.5 overflow-y-auto p-2 text-[12px]">
            {!state.hasFrame && (
              <p className="px-2 py-4 text-[12px] leading-relaxed text-[#94A3B8]">
                Click Frame (F) in the top bar to start building.
              </p>
            )}
            {state.hasFrame && (
              <button
                type="button"
                data-tutor-id="figma-layer-frame"
                onClick={() => {
                  setState((p) => ({ ...p, selectedLayer: 'frame' }));
                  onUserAction('figma-layer-frame');
                }}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left font-medium transition-colors ${
                  state.selectedLayer === 'frame'
                    ? 'bg-[#E6F4FF] text-[#0369A1]'
                    : 'text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                <Frame className="h-3.5 w-3.5 shrink-0 opacity-70" />
                <span className="truncate">Card Frame</span>
              </button>
            )}
            {state.hasMedia && (
              <button
                type="button"
                data-tutor-id="figma-layer-media"
                onClick={() => {
                  setState((p) => ({ ...p, selectedLayer: 'media' }));
                  onUserAction('figma-layer-media');
                }}
                className={`ml-3 flex w-[calc(100%-12px)] items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors ${
                  state.selectedLayer === 'media'
                    ? 'bg-[#E6F4FF] text-[#0369A1]'
                    : 'text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <Square className="h-3.5 w-3.5 shrink-0 opacity-70" />
                <span className="truncate">Media Banner</span>
              </button>
            )}
            {state.hasText && (
              <button
                type="button"
                data-tutor-id="figma-layer-title"
                onClick={() => {
                  setState((p) => ({ ...p, selectedLayer: 'title' }));
                  onUserAction('figma-layer-title');
                }}
                className={`ml-3 flex w-[calc(100%-12px)] items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors ${
                  state.selectedLayer === 'title'
                    ? 'bg-[#E6F4FF] text-[#0369A1]'
                    : 'text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <Type className="h-3.5 w-3.5 shrink-0 opacity-70" />
                <span className="truncate">Title Text</span>
              </button>
            )}
            {state.hasButton && (
              <button
                type="button"
                data-tutor-id="figma-layer-button"
                onClick={() => {
                  setState((p) => ({ ...p, selectedLayer: 'button' }));
                  onUserAction('figma-layer-button');
                }}
                className={`ml-3 flex w-[calc(100%-12px)] items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors ${
                  state.selectedLayer === 'button'
                    ? 'bg-[#E6F4FF] text-[#0369A1]'
                    : 'text-[#475569] hover:bg-[#F8FAFC]'
                }`}
              >
                <Square className="h-3.5 w-3.5 shrink-0 opacity-70" />
                <span className="truncate">CTA Button</span>
              </button>
            )}
          </div>
        </aside>

        {/* Center Artboard Canvas */}
        <div
          className="relative flex flex-1 items-center justify-center overflow-auto bg-[#E9ECEF] p-6"
          style={{
            backgroundImage: 'radial-gradient(rgba(100,116,139,0.22) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          {!state.hasFrame ? (
            <div className="max-w-xs text-center">
              <p className="font-display text-[17px] font-semibold text-[#334155]">
                Blank canvas ready
              </p>
              <p className="mt-1 text-[13px] text-[#64748B]">
                Click Frame (F) in the toolbar above to drop your first card artboard.
              </p>
            </div>
          ) : (
            <div className="relative">
              <span className="absolute -top-6 left-0 font-mono text-[11px] font-medium text-[#64748B]">
                Card Frame · 340 × auto
              </span>
              <div
                onClick={() => {
                  setState((p) => ({ ...p, selectedLayer: 'frame' }));
                }}
                className={`w-[320px] sm:w-[340px] cursor-pointer overflow-hidden border transition-all duration-200 ${
                  state.selectedLayer === 'frame'
                    ? 'border-[#0D99FF] ring-2 ring-[#0D99FF]/25'
                    : 'border-[#CBD5E1]'
                } ${state.rounded ? 'rounded-2xl' : 'rounded-none'} ${
                  state.shadow ? 'shadow-[0_18px_40px_rgba(15,23,42,0.14)]' : 'shadow-none'
                }`}
                style={{ backgroundColor: state.frameFill }}
              >
                {/* Media Banner */}
                {state.hasMedia ? (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setState((p) => ({ ...p, selectedLayer: 'media' }));
                    }}
                    className={`relative h-44 w-full overflow-hidden bg-[#CBD5E1] ${
                      state.selectedLayer === 'media' ? 'ring-2 ring-inset ring-[#0D99FF]' : ''
                    }`}
                  >
                    <img
                      src={PRODUCT_PHOTO}
                      alt="Matte slate wireless headphones on stone table"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-36 items-center justify-center border-b border-dashed border-[#CBD5E1] text-[12px] text-[#64748B]">
                    Media slot (click Rect)
                  </div>
                )}

                {/* Card Copy Area */}
                <div className="p-5">
                  {state.hasText ? (
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setState((p) => ({ ...p, selectedLayer: 'title' }));
                      }}
                      className={`rounded-md p-1 -m-1 transition-all ${
                        state.selectedLayer === 'title' ? 'ring-2 ring-[#0D99FF]' : ''
                      }`}
                    >
                      <h3
                        className="font-display text-[20px] font-bold leading-tight tracking-tight"
                        style={{ color: state.titleColor }}
                      >
                        Studio One Headphones
                      </h3>
                      <p
                        className="mt-1.5 text-[13px] leading-relaxed"
                        style={{ color: frameIsDark ? '#CBD5E1' : '#64748B' }}
                      >
                        Acoustic clarity tuned for quiet focus, travel, and all-day editing sessions.
                      </p>
                      <div
                        className="mt-2 font-mono text-[13px] font-semibold tabular-nums"
                        style={{ color: frameIsDark ? '#F8FAFC' : '#334155' }}
                      >
                        $249.00
                      </div>
                    </div>
                  ) : (
                    <div className="py-3 text-[12px] text-[#64748B]">
                      Headline area (click Text)
                    </div>
                  )}

                  {state.hasButton && (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setState((p) => ({ ...p, selectedLayer: 'button' }));
                          onUserAction('figma-layer-button');
                        }}
                        className={`w-full py-2.5 text-[13px] font-semibold transition-all ${
                          state.rounded ? 'rounded-xl' : 'rounded-none'
                        } ${state.selectedLayer === 'button' ? 'ring-2 ring-[#0D99FF] ring-offset-2' : ''}`}
                        style={{
                          backgroundColor: state.buttonFill,
                          color: buttonTextIsLight ? '#FFFFFF' : '#1E293B',
                        }}
                      >
                        Add to bag
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Design Inspector */}
        <aside className="studio-scroll w-56 shrink-0 overflow-y-auto border-l border-[#DDE1E6] bg-white p-3.5 text-[12px]">
          <div className="pb-2.5 border-b border-[#EEF0F3]">
            <div className="text-[11px] font-semibold text-[#64748B]">Design Inspector</div>
            <div className="mt-1 font-medium text-[#14171F]">
              {state.selectedLayer === 'frame'
                ? 'Card Frame'
                : state.selectedLayer === 'media'
                ? 'Media Banner'
                : state.selectedLayer === 'title'
                ? 'Title Text'
                : state.selectedLayer === 'button'
                ? 'CTA Button'
                : 'Nothing selected'}
            </div>
          </div>

          {/* Insert Button Control */}
          <div className="border-b border-[#EEF0F3] py-3">
            <div className="mb-2 text-[11px] font-semibold text-[#64748B]">Components</div>
            <button
              type="button"
              data-tutor-id="figma-add-button"
              onClick={() => {
                setState((p) => ({
                  ...p,
                  hasFrame: true,
                  hasButton: true,
                  selectedLayer: 'button',
                }));
                onUserAction('figma-add-button');
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#D4D8DF] bg-[#F8FAFC] px-3 py-2 text-[12px] font-medium text-[#14171F] transition-colors hover:bg-[#EEF2F6]"
            >
              <Plus className="h-3.5 w-3.5" />
              {state.hasButton ? 'Button Added' : 'Add Button'}
            </button>
          </div>

          {/* Fill / Color Swatches */}
          <div className="border-b border-[#EEF0F3] py-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#64748B]">
                {state.selectedLayer === 'title' ? 'Text Color' : 'Fill Color'}
              </span>
              <span className="font-mono text-[10px] text-[#64748B]">{currentColorLabel}</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              <button
                type="button"
                data-tutor-id="figma-fill-white"
                title="Crisp White"
                onClick={() => applySwatch('#FFFFFF', 'figma-fill-white')}
                className={`h-8 w-8 rounded-md border border-[#CBD5E1] bg-white transition-transform hover:scale-105 ${
                  currentColorLabel === '#FFFFFF' ? 'ring-2 ring-[#0D99FF] ring-offset-1' : ''
                }`}
              />
              <button
                type="button"
                data-tutor-id="figma-fill-ink"
                title="Charcoal Ink"
                onClick={() => applySwatch('#14171F', 'figma-fill-ink')}
                className={`h-8 w-8 rounded-md bg-[#14171F] transition-transform hover:scale-105 ${
                  currentColorLabel === '#14171F' ? 'ring-2 ring-[#0D99FF] ring-offset-1' : ''
                }`}
              />
              <button
                type="button"
                data-tutor-id="figma-fill-indigo"
                title="Indigo Accent"
                onClick={() => applySwatch('#4F46E5', 'figma-fill-indigo')}
                className={`h-8 w-8 rounded-md bg-[#4F46E5] transition-transform hover:scale-105 ${
                  currentColorLabel === '#4F46E5' ? 'ring-2 ring-[#0D99FF] ring-offset-1' : ''
                }`}
              />
              <button
                type="button"
                data-tutor-id="figma-fill-emerald"
                title="Emerald Accent"
                onClick={() => applySwatch('#059669', 'figma-fill-emerald')}
                className={`h-8 w-8 rounded-md bg-[#059669] transition-transform hover:scale-105 ${
                  currentColorLabel === '#059669' ? 'ring-2 ring-[#0D99FF] ring-offset-1' : ''
                }`}
              />
              <button
                type="button"
                data-tutor-id="figma-fill-coral"
                title="Coral Accent"
                onClick={() => applySwatch('#E5484D', 'figma-fill-coral')}
                className={`h-8 w-8 rounded-md bg-[#E5484D] transition-transform hover:scale-105 ${
                  currentColorLabel === '#E5484D' ? 'ring-2 ring-[#0D99FF] ring-offset-1' : ''
                }`}
              />
            </div>
          </div>

          {/* Corner Radius */}
          <div className="border-b border-[#EEF0F3] py-3">
            <div className="mb-2 text-[11px] font-semibold text-[#64748B]">Corner Radius</div>
            <button
              type="button"
              data-tutor-id="figma-radius-toggle"
              onClick={() => {
                setState((p) => ({ ...p, rounded: !p.rounded }));
                onUserAction('figma-radius-toggle');
              }}
              className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 font-medium transition-colors ${
                state.rounded
                  ? 'border-[#0D99FF] bg-[#E6F4FF] text-[#0369A1]'
                  : 'border-[#D4D8DF] bg-[#F8FAFC] text-[#334155] hover:bg-[#EEF2F6]'
              }`}
            >
              <span>Radius</span>
              <span className="font-mono text-[11px] tabular-nums">
                {state.rounded ? '16px' : '0px'}
              </span>
            </button>
          </div>

          {/* Effects / Drop Shadow */}
          <div className="py-3">
            <div className="mb-2 text-[11px] font-semibold text-[#64748B]">Effects</div>
            <button
              type="button"
              data-tutor-id="figma-shadow-toggle"
              onClick={() => {
                setState((p) => ({ ...p, shadow: !p.shadow }));
                onUserAction('figma-shadow-toggle');
              }}
              className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 font-medium transition-colors ${
                state.shadow
                  ? 'border-[#0D99FF] bg-[#E6F4FF] text-[#0369A1]'
                  : 'border-[#D4D8DF] bg-[#F8FAFC] text-[#334155] hover:bg-[#EEF2F6]'
              }`}
            >
              <span>Drop Shadow</span>
              <span className="font-mono text-[11px]">{state.shadow ? 'On' : 'Off'}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Export Preview Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-sm rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[17px] font-semibold text-[#14171F]">
                Card ready to export
              </h3>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="rounded-md p-1 text-[#64748B] hover:bg-[#F1F5F9]"
                aria-label="Close export modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1.5 text-[13px] text-[#475569]">
              You built the frame, styled its surface, tuned contrast, and added a primary action.
            </p>
            <div className="mt-4 space-y-1.5 rounded-lg bg-[#F8FAFC] p-3 text-[12px] text-[#334155]">
              <div className="flex justify-between">
                <span>Surface Fill</span>
                <span className="font-mono">{state.frameFill}</span>
              </div>
              <div className="flex justify-between">
                <span>Button Accent</span>
                <span className="font-mono">{state.buttonFill}</span>
              </div>
              <div className="flex justify-between">
                <span>Corner Radius</span>
                <span className="font-mono tabular-nums">{state.rounded ? '16px' : '0px'}</span>
              </div>
              <div className="flex justify-between">
                <span>Drop Shadow</span>
                <span className="font-mono">{state.shadow ? 'Enabled' : 'None'}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowExportModal(false)}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#14171F] py-2.5 text-[13px] font-semibold text-white hover:bg-[#2A2F3A]"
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
