import { useState, useEffect, useCallback, FormEvent } from 'react';
import {
  RotateCcw,
  Loader2,
  Check,
  ArrowRight,
  Crosshair,
} from 'lucide-react';
import { DEMO_LESSONS, TOOL_META } from '../data/demos';
import { DemoKind, DemoLesson, ToolId, TutorStep } from '../types/tutor';
import MarkerCircleOverlay from './MarkerCircleOverlay';
import FigmaWorkspace from './workspaces/FigmaWorkspace';
import ExcelWorkspace from './workspaces/ExcelWorkspace';
import PremiereWorkspace from './workspaces/PremiereWorkspace';

interface WorkspaceViewProps {
  tool: ToolId;
  initialDemoKind: DemoKind | null;
  completedIds: string[];
  onSwitchTool: (tool: ToolId) => void;
  onCompleteLesson: (lessonId: string) => void;
}

/** Instant local fallback so the demo always circles the right buttons even without an API key. */
function buildLocalWalkthrough(
  tool: ToolId,
  question: string
): { title: string; summary: string; steps: TutorStep[] } {
  const q = question.toLowerCase();

  if (tool === 'figma') {
    if (q.includes('round') || q.includes('corner') || q.includes('shadow') || q.includes('effect')) {
      return {
        title: 'Round corners & add shadow',
        summary: 'Select the outer frame, soften corners, and apply subtle elevation.',
        steps: [
          {
            id: `local-fr-${Date.now()}-1`,
            targetId: 'figma-layer-frame',
            title: 'Select Card Frame',
            instruction: 'Click Card Frame so your corner radius and shadow apply to the whole card.',
            why: 'Styling the parent frame updates the silhouette cleanly.',
            actionType: 'click',
          },
          {
            id: `local-fr-${Date.now()}-2`,
            targetId: 'figma-radius-toggle',
            title: 'Round the corners',
            instruction: 'Click Corner Radius (16px) in the Design Inspector.',
            why: 'Consistent rounding makes cards feel softer and cohesive.',
            actionType: 'click',
          },
          {
            id: `local-fr-${Date.now()}-3`,
            targetId: 'figma-shadow-toggle',
            title: 'Turn on Drop Shadow',
            instruction: 'Click Drop Shadow to give the card gentle lift off the canvas.',
            why: 'Subtle elevation separates foreground UI without heavy borders.',
            actionType: 'click',
          },
        ],
      };
    }
    if (q.includes('color') || q.includes('fill') || q.includes('button') || q.includes('paint')) {
      const colorDemo = DEMO_LESSONS.find((d) => d.id === 'figma-color');
      if (colorDemo) {
        return {
          title: 'Add color to your button',
          summary: colorDemo.outcome,
          steps: colorDemo.steps.slice(2, 4).map((s, idx) => ({
            ...s,
            id: `local-fc-${Date.now()}-${idx}`,
          })),
        };
      }
    }
    if (q.includes('export') || q.includes('save') || q.includes('download')) {
      return {
        title: 'Export your card',
        summary: 'Open the export preview to review your finished layout.',
        steps: [
          {
            id: `local-fe-${Date.now()}-1`,
            targetId: 'figma-export-btn',
            title: 'Click Export',
            instruction: 'Click the Export button in the top-right toolbar.',
            why: 'Checking the final summary catches spacing or color issues before sharing.',
            actionType: 'click',
          },
        ],
      };
    }
    const buildDemo = DEMO_LESSONS.find((d) => d.id === 'figma-build')!;
    return {
      title: buildDemo.title,
      summary: buildDemo.outcome,
      steps: buildDemo.steps.map((s, idx) => ({ ...s, id: `local-fb-${Date.now()}-${idx}` })),
    };
  }

  if (tool === 'excel') {
    if (q.includes('sum') || q.includes('total') || q.includes('formula') || q.includes('add')) {
      return {
        title: 'Sum the budget column',
        summary: 'Select cell B6 and drop in a live =SUM(B2:B5) formula.',
        steps: [
          {
            id: `local-es-${Date.now()}-1`,
            targetId: 'excel-cell-total',
            title: 'Select cell B6',
            instruction: 'Click cell B6 directly beneath your expense values.',
            why: 'Formulas always insert into the currently selected cell.',
            actionType: 'click',
          },
          {
            id: `local-es-${Date.now()}-2`,
            targetId: 'excel-btn-autosum',
            title: 'Click AutoSum (Σ)',
            instruction: 'Click AutoSum on the Home ribbon to calculate the total.',
            why: 'Dynamic formulas stay accurate whenever numbers change.',
            actionType: 'click',
          },
          {
            id: `local-es-${Date.now()}-3`,
            targetId: 'excel-btn-currency',
            title: 'Format as currency',
            instruction: 'Click Currency ($) to format every dollar value consistently.',
            why: 'Clear units make financial tables effortless to scan.',
            actionType: 'click',
          },
        ],
      };
    }
    if (q.includes('chart') || q.includes('graph') || q.includes('highlight') || q.includes('over')) {
      return {
        title: 'Highlight overspend & add a chart',
        summary: 'Flag high values automatically and insert a live bar chart.',
        steps: [
          {
            id: `local-ec-${Date.now()}-1`,
            targetId: 'excel-btn-conditional',
            title: 'Flag values over $300',
            instruction: 'Click Conditional Format to highlight high expenses.',
            why: 'Rules update automatically when you edit any amount.',
            actionType: 'click',
          },
          {
            id: `local-ec-${Date.now()}-2`,
            targetId: 'excel-tab-insert',
            title: 'Open Insert tab',
            instruction: 'Click the Insert tab in the top green ribbon.',
            why: 'Charts and visual tools live under Insert.',
            actionType: 'click',
          },
          {
            id: `local-ec-${Date.now()}-3`,
            targetId: 'excel-btn-chart',
            title: 'Insert Bar Chart',
            instruction: 'Click Insert Bar Chart to visualize your budget rows.',
            why: 'Visual bars reveal your biggest expense instantly.',
            actionType: 'click',
          },
        ],
      };
    }
    const colorDemo = DEMO_LESSONS.find((d) => d.id === 'excel-color')!;
    return {
      title: 'Color the header row',
      summary: colorDemo.outcome,
      steps: colorDemo.steps.slice(0, 3).map((s, idx) => ({
        ...s,
        id: `local-eh-${Date.now()}-${idx}`,
      })),
    };
  }

  // Premiere
  if (q.includes('cut') || q.includes('trim') || q.includes('razor') || q.includes('split')) {
    const buildDemo = DEMO_LESSONS.find((d) => d.id === 'premiere-build')!;
    return {
      title: buildDemo.title,
      summary: buildDemo.outcome,
      steps: buildDemo.steps.map((s, idx) => ({ ...s, id: `local-pb-${Date.now()}-${idx}` })),
    };
  }
  if (q.includes('fade') || q.includes('transition') || q.includes('dissolve') || q.includes('title')) {
    return {
      title: 'Add fade transition & title',
      summary: 'Smooth the start of your clip and add a clean lower-third caption.',
      steps: [
        {
          id: `local-pt-${Date.now()}-1`,
          targetId: 'premiere-tab-editing',
          title: 'Open Editing tab',
          instruction: 'Click Editing to view Effects & Graphics.',
          why: 'Transitions and titles are grouped in the Editing layout.',
          actionType: 'click',
        },
        {
          id: `local-pt-${Date.now()}-2`,
          targetId: 'premiere-btn-transition',
          title: 'Add Cross Dissolve',
          instruction: 'Click Add Cross Dissolve to fade the opening frame.',
          why: 'Fades soften abrupt cuts right at the start of a clip.',
          actionType: 'click',
        },
        {
          id: `local-pt-${Date.now()}-3`,
          targetId: 'premiere-btn-title',
          title: 'Add Title Overlay',
          instruction: 'Click Add Title Overlay to drop a caption onto track V2.',
          why: 'A crisp lower-third immediately gives viewers context.',
          actionType: 'click',
        },
      ],
    };
  }
  const colorDemo = DEMO_LESSONS.find((d) => d.id === 'premiere-color')!;
  return {
    title: colorDemo.title,
    summary: colorDemo.outcome,
    steps: colorDemo.steps.map((s, idx) => ({ ...s, id: `local-pc-${Date.now()}-${idx}` })),
  };
}

export default function WorkspaceView({
  tool,
  initialDemoKind,
  completedIds,
  onSwitchTool,
  onCompleteLesson,
}: WorkspaceViewProps) {
  const [activeKind, setActiveKind] = useState<DemoKind | null>(initialDemoKind ?? 'build');
  const [resetSignal, setResetSignal] = useState(0);

  const [activeTitle, setActiveTitle] = useState<string>('');
  const [activeSummary, setActiveSummary] = useState<string>('');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [steps, setSteps] = useState<TutorStep[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const [query, setQuery] = useState('');
  const [asking, setAsking] = useState(false);

  const loadPresetDemo = useCallback((targetTool: ToolId, kind: DemoKind) => {
    const lesson: DemoLesson | undefined = DEMO_LESSONS.find(
      (d) => d.tool === targetTool && d.kind === kind
    );
    if (!lesson) return;
    setActiveKind(kind);
    setActiveLessonId(lesson.id);
    setActiveTitle(lesson.title);
    setActiveSummary(lesson.outcome);
    setSteps(lesson.steps);
    setStepIndex(0);
    setIsFinished(false);
    setResetSignal((n) => n + 1);
  }, []);

  useEffect(() => {
    loadPresetDemo(tool, initialDemoKind ?? 'build');
  }, [tool, initialDemoKind, loadPresetDemo]);

  const currentStep = !isFinished && steps.length > 0 ? steps[stepIndex] : null;

  const advanceStep = useCallback(() => {
    if (stepIndex + 1 >= steps.length) {
      setIsFinished(true);
      if (activeLessonId) {
        onCompleteLesson(activeLessonId);
      }
    } else {
      setStepIndex((i) => i + 1);
    }
  }, [stepIndex, steps.length, activeLessonId, onCompleteLesson]);

  const handleUserAction = useCallback(
    (targetId: string) => {
      if (!currentStep) return;
      if (currentStep.targetId === targetId) {
        window.setTimeout(() => {
          advanceStep();
        }, 180);
      }
    },
    [currentStep, advanceStep]
  );

  const handleAskTutor = async (e: FormEvent, overrideQuestion?: string) => {
    e.preventDefault();
    const text = (overrideQuestion ?? query).trim();
    if (!text) return;

    setAsking(true);
    try {
      // Use instant local walkthrough matcher so the demo responds with zero friction
      const local = buildLocalWalkthrough(tool, text);
      if (local.steps.length > 0) {
        setActiveLessonId(null);
        setActiveTitle(local.title);
        setActiveSummary(local.summary);
        setSteps(local.steps);
        setStepIndex(0);
        setIsFinished(false);
        setQuery('');
      }
    } finally {
      setAsking(false);
    }
  };

  const nextDemoKind: DemoKind | null =
    activeKind === 'build' ? 'color' : activeKind === 'color' ? 'overall' : null;

  const meta = TOOL_META[tool];

  return (
    <main className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6">
      {/* Control Strip: Tool Switcher + 3 Demo Tabs + Reset */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-[#E4E4E7] bg-white p-1">
            {(['figma', 'excel', 'premiere'] as ToolId[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onSwitchTool(t)}
                className={`rounded-md px-3.5 py-1.5 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  tool === t
                    ? 'bg-[#18181B] text-white'
                    : 'text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                {TOOL_META[t].name}
              </button>
            ))}
          </div>

          <div className="inline-flex flex-wrap rounded-lg border border-[#E4E4E7] bg-white p-1">
            {(
              [
                { kind: 'build', label: 'Simple Build' },
                { kind: 'color', label: 'Add Color' },
                { kind: 'overall', label: 'Full Project' },
              ] as Array<{ kind: DemoKind; label: string }>
            ).map((d) => {
              const lesson = DEMO_LESSONS.find((l) => l.tool === tool && l.kind === d.kind);
              const isDone = lesson ? completedIds.includes(lesson.id) : false;
              return (
                <button
                  key={d.kind}
                  type="button"
                  onClick={() => loadPresetDemo(tool, d.kind)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    activeKind === d.kind
                      ? 'bg-[#F4F4F5] text-[#18181B]'
                      : 'text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  {isDone && <Check className="h-3.5 w-3.5 text-[#18181B]" />}
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadPresetDemo(tool, activeKind ?? 'build')}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-[12px] font-medium text-[#52525B] transition-colors hover:border-[#D4D4D8] hover:text-[#18181B] whitespace-nowrap shrink-0 lg:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* "Show me how to do this." Prompt Bar */}
      <form
        onSubmit={(e) => handleAskTutor(e)}
        className="mb-4 rounded-xl border border-[#E4E4E7] bg-white p-3"
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 focus-within:border-[#18181B] focus-within:bg-white">
            <Crosshair className="h-4 w-4 shrink-0 text-[#D9382E]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Ask ${meta.name}: "show me how to do this..."`}
              className="w-full bg-transparent text-[14px] text-[#18181B] placeholder:text-[#A1A1AA] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={asking || !query.trim()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#18181B] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#27272A] disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            {asking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Locating...
              </>
            ) : (
              'Show me'
            )}
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#71717A]">
          <span>Try:</span>
          {meta.sampleQuestions.map((q) => (
            <button
              key={q}
              type="button"
              onClick={(e) => {
                setQuery(q);
                handleAskTutor(e as unknown as FormEvent, q);
              }}
              className="text-[#52525B] underline decoration-[#D4D4D8] underline-offset-4 transition-colors hover:text-[#18181B] hover:decoration-[#D9382E]"
            >
              {q}
            </button>
          ))}
        </div>
      </form>

      {/* Active Progress Strip */}
      {steps.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E4E7] bg-white px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[12px] text-[#71717A]">
              <span className="font-mono font-semibold text-[#B52A21] tabular-nums">
                {isFinished ? 'Done' : `Step ${stepIndex + 1} / ${steps.length}`}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate font-semibold text-[#18181B]">{activeTitle}</span>
            </div>
            {activeSummary && (
              <p className="mt-0.5 text-[12px] text-[#71717A]">{activeSummary}</p>
            )}
          </div>

          <div className="flex items-center gap-1" aria-label="Step progress">
            {steps.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                title={`Jump to step ${idx + 1}: ${s.title}`}
                onClick={() => {
                  setIsFinished(false);
                  setStepIndex(idx);
                }}
                className={`h-1.5 w-5 rounded-full transition-colors ${
                  isFinished || idx < stepIndex
                    ? 'bg-[#18181B]'
                    : idx === stepIndex
                    ? 'bg-[#D9382E]'
                    : 'bg-[#E4E4E7]'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Minimal Monochrome Completion Card */}
      {isFinished && (
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-[#18181B] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#18181B] text-white">
              <Check className="h-3 w-3" />
            </div>
            <div>
              <h3 className="font-display text-[15px] font-semibold text-[#18181B]">
                Completed: {activeTitle}
              </h3>
              <p className="text-[13px] text-[#52525B]">
                You clicked every step yourself. Keep exploring the workspace or continue to the next demo.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => loadPresetDemo(tool, activeKind ?? 'build')}
              className="rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#18181B] hover:bg-[#F4F4F5] whitespace-nowrap"
            >
              Replay
            </button>
            {nextDemoKind && (
              <button
                type="button"
                onClick={() => loadPresetDemo(tool, nextDemoKind)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#18181B] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#27272A] whitespace-nowrap"
              >
                Next: {nextDemoKind === 'color' ? 'Add Color' : 'Full Project'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Live Interactive Workspace Stage */}
      <div className="relative">
        {tool === 'figma' && (
          <FigmaWorkspace
            demoKind={activeKind}
            resetSignal={resetSignal}
            onUserAction={handleUserAction}
          />
        )}
        {tool === 'excel' && (
          <ExcelWorkspace
            demoKind={activeKind}
            resetSignal={resetSignal}
            onUserAction={handleUserAction}
          />
        )}
        {tool === 'premiere' && (
          <PremiereWorkspace
            demoKind={activeKind}
            resetSignal={resetSignal}
            onUserAction={handleUserAction}
          />
        )}
      </div>

      {/* Hand-Drawn Marker Circle Overlay */}
      <MarkerCircleOverlay
        step={currentStep}
        stepIndex={stepIndex}
        totalSteps={steps.length}
        measureToken={`${tool}-${activeKind}-${stepIndex}-${resetSignal}`}
        onPrev={() => setStepIndex((i) => Math.max(0, i - 1))}
        onSkip={advanceStep}
        onClose={() => setSteps([])}
      />
    </main>
  );
}
