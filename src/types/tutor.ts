export type ToolId = 'figma' | 'excel' | 'premiere';

export type DemoKind = 'build' | 'color' | 'overall';

export type AppView = 'home' | 'workspace' | 'screenshot';

export interface TutorStep {
  id: string;
  targetId: string;
  title: string;
  instruction: string;
  why: string;
  actionType: 'click' | 'change' | 'info';
  /** Expected value or state key for auto-advancing when the user performs the action */
  hint?: string;
}

export interface DemoLesson {
  id: string;
  tool: ToolId;
  kind: DemoKind;
  title: string;
  subtitle: string;
  duration: string;
  outcome: string;
  steps: TutorStep[];
}

export interface TargetDescriptor {
  id: string;
  label: string;
  panel: string;
  actionHint: string;
}

export interface ScreenshotAnnotation {
  title: string;
  instruction: string;
  xPct: number;
  yPct: number;
  widthPct: number;
  heightPct: number;
}
