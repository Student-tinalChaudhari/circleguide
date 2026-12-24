import { ArrowRight, Check, Upload } from 'lucide-react';
import { DEMO_LESSONS, TOOL_META } from '../data/demos';
import { DemoKind, ToolId } from '../types/tutor';

interface HomeViewProps {
  completedIds: string[];
  onStartDemo: (tool: ToolId, kind: DemoKind) => void;
  onOpenTool: (tool: ToolId) => void;
  onOpenScreenshot: () => void;
}

const TRACK_LABELS: Record<DemoKind, string> = {
  build: 'Build from blank',
  color: 'Add color',
  overall: 'Full project',
};

export default function HomeView({
  completedIds,
  onStartDemo,
  onOpenTool,
  onOpenScreenshot,
}: HomeViewProps) {
  const tools: ToolId[] = ['figma', 'excel', 'premiere'];

  return (
    <main className="mx-auto max-w-[1160px] px-6 py-14 sm:py-16">
      {/* Minimal Hero Section */}
      <section className="grid items-center gap-12 pb-16 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="text-[13px] font-medium text-[#71717A]">
            Figma · Excel · Premiere
          </p>
          <h1
            className="mt-3 font-display text-[clamp(2.4rem,4.6vw,3.75rem)] font-bold leading-[1.06] tracking-tight text-[#18181B]"
            style={{ textWrap: 'balance' }}
          >
            Ask &ldquo;show me how.&rdquo; Follow the circle and do it yourself.
          </h1>
          <p className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-[#52525B]">
            A simple interactive tutor that circles the exact button on your screen so you click every tool, formula, and cut yourself.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onStartDemo('figma', 'build')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#18181B] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#27272A] whitespace-nowrap shrink-0"
            >
              Try Figma demo
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenScreenshot}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D4D4D8] bg-white px-5 py-3 text-[14px] font-semibold text-[#18181B] transition-colors hover:bg-[#F4F4F5] whitespace-nowrap shrink-0"
            >
              <Upload className="h-4 w-4" />
              Use my screen
            </button>
          </div>
        </div>

        {/* Minimal Live Preview demonstrating the red marker circle */}
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#F4F4F5] pb-3 text-[12px] text-[#71717A]">
            <span className="font-medium text-[#18181B]">How it works</span>
            <span>Interactive preview</span>
          </div>

          <div className="mt-5 rounded-xl bg-[#FAFAFA] p-5 border border-[#F4F4F5]">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium text-[#52525B]">Toolbar</span>
              <span className="font-mono text-[11px] text-[#71717A]">Step 1 of 4</span>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-10 flex-1 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[12px] font-medium text-[#71717A]">
                Move
              </div>
              <button
                type="button"
                onClick={() => onStartDemo('figma', 'build')}
                className="relative flex h-10 flex-1 items-center justify-center rounded-lg border border-[#18181B] bg-[#18181B] text-[12px] font-semibold text-white transition-transform hover:scale-[1.02]"
              >
                Frame (F)
                <svg
                  viewBox="0 0 120 64"
                  className="pointer-events-none absolute -inset-x-3 -inset-y-2.5 h-[calc(100%+20px)] w-[calc(100%+24px)] overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d="M 10 34 C 6 12, 34 4, 66 7 C 102 10, 118 22, 112 42 C 106 60, 62 62, 28 56 C 8 52, 4 38, 16 24"
                    fill="none"
                    stroke="#D9382E"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <div className="flex h-10 flex-1 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[12px] font-medium text-[#71717A]">
                Text
              </div>
            </div>

            <p className="mt-5 text-[13px] leading-relaxed text-[#3F3F46]">
              <span className="font-semibold text-[#B52A21]">Click Frame (F)</span> to create your card container. As soon as you click it, the circle jumps to the next button.
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between text-[12px] text-[#71717A]">
            <span>No video pausing. No guessing menus.</span>
            <span className="tabular-nums font-mono">
              {completedIds.length}/{DEMO_LESSONS.length} done
            </span>
          </div>
        </div>
      </section>

      {/* Clean Minimal Tool Directory */}
      <section className="border-t border-[#E4E4E7] pt-14">
        <div className="mb-8 flex flex-col gap-1">
          <h2 className="font-display text-[24px] font-bold tracking-tight text-[#18181B]">
            Choose a tool to practice
          </h2>
          <p className="text-[14px] text-[#71717A]">
            Pick any guided walkthrough below or open the blank sandbox and ask what you want to do.
          </p>
        </div>

        <div className="divide-y divide-[#E4E4E7] border-t border-b border-[#E4E4E7] bg-white">
          {tools.map((tool, toolIdx) => {
            const meta = TOOL_META[tool];
            const toolLessons = DEMO_LESSONS.filter((d) => d.tool === tool);

            return (
              <div
                key={tool}
                className="grid gap-6 p-6 md:grid-cols-[240px_1fr] md:items-center"
              >
                <div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[12px] text-[#A1A1AA] tabular-nums">
                      0{toolIdx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenTool(tool)}
                      className="font-display text-[22px] font-bold text-[#18181B] transition-colors hover:text-[#B52A21]"
                    >
                      {meta.name}
                    </button>
                  </div>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#71717A]">
                    {meta.tagline}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {(['build', 'color', 'overall'] as DemoKind[]).map((kind) => {
                    const lesson = toolLessons.find((l) => l.kind === kind);
                    if (!lesson) return null;
                    const done = completedIds.includes(lesson.id);

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onStartDemo(tool, kind)}
                        className="group flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-4 text-left transition-colors hover:border-[#18181B] hover:bg-white"
                      >
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-mono text-[#71717A] tabular-nums">
                            <span>{lesson.steps.length} steps · {lesson.duration}</span>
                            {done && (
                              <span className="inline-flex items-center gap-1 font-sans font-medium text-[#18181B]">
                                <Check className="h-3 w-3" />
                                Done
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 text-[14px] font-semibold text-[#18181B]">
                            {TRACK_LABELS[kind]}
                          </div>
                        </div>
                        <div className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-[#52525B] transition-colors group-hover:text-[#B52A21]">
                          Start
                          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
