import { useState, useEffect, useCallback } from 'react';
import TopBar from './components/TopBar';
import HomeView from './components/HomeView';
import WorkspaceView from './components/WorkspaceView';
import ScreenshotTutor from './components/ScreenshotTutor';
import { AppView, DemoKind, ToolId } from './types/tutor';

const STORAGE_KEY = 'circleguide_completed_demos_v1';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [activeTool, setActiveTool] = useState<ToolId>('figma');
  const [demoKind, setDemoKind] = useState<DemoKind | null>('build');
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedIds]);

  const handleCompleteLesson = useCallback((lessonId: string) => {
    setCompletedIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
  }, []);

  const handleOpenTool = useCallback((tool: ToolId) => {
    setActiveTool(tool);
    setDemoKind('build');
    setView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartDemo = useCallback((tool: ToolId, kind: DemoKind) => {
    setActiveTool(tool);
    setDemoKind(kind);
    setView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#18181B]">
      <TopBar
        view={view}
        activeTool={activeTool}
        onNavigateHome={() => setView('home')}
        onOpenTool={handleOpenTool}
        onOpenScreenshot={() => setView('screenshot')}
      />

      <div className="flex-1">
        {view === 'home' && (
          <HomeView
            completedIds={completedIds}
            onStartDemo={handleStartDemo}
            onOpenTool={handleOpenTool}
            onOpenScreenshot={() => setView('screenshot')}
          />
        )}

        {view === 'workspace' && (
          <WorkspaceView
            tool={activeTool}
            initialDemoKind={demoKind}
            completedIds={completedIds}
            onSwitchTool={(tool) => {
              setActiveTool(tool);
              setDemoKind('build');
            }}
            onCompleteLesson={handleCompleteLesson}
          />
        )}

        {view === 'screenshot' && <ScreenshotTutor defaultTool={activeTool} />}
      </div>

      <footer className="mt-16 border-t border-[#E4E4E7] bg-white">
        <div className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-2 px-6 py-5 text-[12px] text-[#71717A] sm:flex-row sm:items-center">
          <span>CircleGuide · Hands-on visual tutor for Figma, Excel, and Premiere</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setView('home')}
              className="transition-colors hover:text-[#18181B]"
            >
              All Demos
            </button>
            <button
              type="button"
              onClick={() => setView('screenshot')}
              className="transition-colors hover:text-[#18181B]"
            >
              Upload Screenshot
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
