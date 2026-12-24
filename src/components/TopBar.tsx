import { AppView, ToolId } from '../types/tutor';

interface TopBarProps {
  view: AppView;
  activeTool: ToolId;
  onNavigateHome: () => void;
  onOpenTool: (tool: ToolId) => void;
  onOpenScreenshot: () => void;
}

export default function TopBar({
  view,
  activeTool,
  onNavigateHome,
  onOpenTool,
  onOpenScreenshot,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="font-display text-[19px] font-bold tracking-tight text-[#18181B] transition-opacity hover:opacity-75 whitespace-nowrap shrink-0"
        >
          CircleGuide
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#71717A]">
          <button
            type="button"
            onClick={onNavigateHome}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              view === 'home'
                ? 'border-[#D9382E] text-[#18181B]'
                : 'border-transparent hover:text-[#18181B]'
            }`}
          >
            Demos
          </button>
          <button
            type="button"
            onClick={() => onOpenTool('figma')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              view === 'workspace' && activeTool === 'figma'
                ? 'border-[#D9382E] text-[#18181B]'
                : 'border-transparent hover:text-[#18181B]'
            }`}
          >
            Figma
          </button>
          <button
            type="button"
            onClick={() => onOpenTool('excel')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              view === 'workspace' && activeTool === 'excel'
                ? 'border-[#D9382E] text-[#18181B]'
                : 'border-transparent hover:text-[#18181B]'
            }`}
          >
            Excel
          </button>
          <button
            type="button"
            onClick={() => onOpenTool('premiere')}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              view === 'workspace' && activeTool === 'premiere'
                ? 'border-[#D9382E] text-[#18181B]'
                : 'border-transparent hover:text-[#18181B]'
            }`}
          >
            Premiere
          </button>
          <button
            type="button"
            onClick={onOpenScreenshot}
            className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
              view === 'screenshot'
                ? 'border-[#D9382E] text-[#18181B]'
                : 'border-transparent hover:text-[#18181B]'
            }`}
          >
            My Screen
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onOpenTool(activeTool)}
            className="rounded-lg bg-[#18181B] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B] whitespace-nowrap shrink-0"
          >
            Open Tutor
          </button>
        </div>
      </div>
    </header>
  );
}
