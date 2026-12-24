import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '15mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface TargetDescriptor {
  id: string;
  label: string;
  panel: string;
  actionHint: string;
}

function getApiErrorStatus(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'Unexpected server error.';
  if (msg.includes('GEMINI_API_KEY is not configured')) {
    return {
      status: 503,
      message: 'AI guide is unavailable because the API key is not configured in Settings > Secrets.',
    };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'Please check your API key in the Settings > Secrets panel.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Rate limit reached. Please wait a moment and try again.',
    };
  }
  return { status: 500, message: msg };
}

// POST /api/guide — Generate a step-by-step live button-circle walkthrough inside the active workspace
app.post('/api/guide', async (req: Request, res: Response) => {
  try {
    const { tool, question, targets } = req.body as {
      tool?: string;
      question?: string;
      targets?: TargetDescriptor[];
    };

    if (!tool || !question || typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Please provide a tool name and a question.' });
      return;
    }

    if (!Array.isArray(targets) || targets.length === 0) {
      res.status(400).json({ error: 'No interactive workspace controls were provided.' });
      return;
    }

    const ai = getGeminiClient();

    const safeTargets = targets.slice(0, 60).map((t) => ({
      id: String(t.id),
      label: String(t.label),
      panel: String(t.panel),
      actionHint: String(t.actionHint),
    }));

    const targetList = safeTargets
      .map((t) => `- id: "${t.id}" | label: "${t.label}" | panel: "${t.panel}" | hint: "${t.actionHint}"`)
      .join('\n');

    const prompt = `You are a patient, practical software tutor guiding a beginner inside ${tool}.
The user just asked: "${question.trim().slice(0, 300)}"

Here are the exact interactive buttons and controls currently visible on their screen (use ONLY these targetId values):
${targetList}

Return a short, practical 1 to 5 step hands-on sequence so the learner clicks the exact circled buttons themselves.
Keep each instruction crisp (under 18 words), direct, and action-oriented. Include a brief "why" (under 16 words) that helps them actually remember how ${tool} works.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      store: false,
      generation_config: { thinking_level: 'low' },
      system_instruction:
        'You are a hands-on visual tutor. Always pick real targetId values verbatim from the provided list. Never invent IDs.',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Short 3-6 word title for this walkthrough.' },
            summary: { type: 'string', description: 'One concise sentence summarizing the goal.' },
            steps: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  targetId: { type: 'string', description: 'Exact id from the provided controls list.' },
                  title: { type: 'string', description: 'Short 2-5 word action heading.' },
                  instruction: { type: 'string', description: 'Plain-English instruction telling the user what to click or adjust.' },
                  why: { type: 'string', description: 'Brief explanation of why this step matters.' },
                },
                required: ['targetId', 'title', 'instruction', 'why'],
              },
            },
          },
          required: ['title', 'summary', 'steps'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'The tutor did not return a walkthrough. Please try rephrasing.' });
      return;
    }

    const parsed = JSON.parse(raw) as {
      title: string;
      summary: string;
      steps: Array<{ targetId: string; title: string; instruction: string; why: string }>;
    };

    const validIds = new Set(safeTargets.map((t) => t.id));
    const filteredSteps = (parsed.steps ?? []).filter((s) => validIds.has(s.targetId));

    if (filteredSteps.length === 0) {
      res.status(422).json({ error: 'Could not map your question to visible buttons in this workspace. Try asking about frames, colors, formulas, charts, cutting clips, or transitions.' });
      return;
    }

    res.json({
      title: parsed.title || 'Custom Walkthrough',
      summary: parsed.summary || '',
      steps: filteredSteps,
    });
  } catch (err) {
    const { status, message } = getApiErrorStatus(err);
    res.status(status).json({ error: message });
  }
});

// POST /api/screenshot-guide — Circle a real button on the user's uploaded Figma/Excel/Premiere screenshot
app.post('/api/screenshot-guide', async (req: Request, res: Response) => {
  try {
    const { tool, question, imageBase64, mimeType } = req.body as {
      tool?: string;
      question?: string;
      imageBase64?: string;
      mimeType?: string;
    };

    if (!question || typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Please ask what you want to do on this screenshot.' });
      return;
    }

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.status(400).json({ error: 'Please upload a screenshot image first.' });
      return;
    }

    const allowedMimeTypes = new Set(['image/png', 'image/jpeg', 'image/webp']);
    const safeMime = mimeType && allowedMimeTypes.has(mimeType) ? mimeType : 'image/png';
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

    if (cleanBase64.length > 10_000_000) {
      res.status(413).json({ error: 'Image is too large. Please upload a screenshot under 7 MB.' });
      return;
    }

    const ai = getGeminiClient();

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        {
          type: 'image',
          mime_type: safeMime,
          data: cleanBase64,
        },
        {
          type: 'text',
          text: `Look closely at this ${tool || 'software'} screenshot. The user asks: "${question.trim().slice(0, 300)}".
Identify 1 to 3 UI buttons, icons, menus, or panels in this image that the user should click to accomplish this.
For each step, estimate the bounding box as percentages (0 to 100) relative to the image width and height:
- xPct: horizontal center of the button (0 = far left, 100 = far right)
- yPct: vertical center of the button (0 = top edge, 100 = bottom edge)
- widthPct: width of the highlight circle as percentage of image width (typically 4 to 18)
- heightPct: height of the highlight circle as percentage of image height (typically 4 to 18)
Be honest and precise with the coordinates based on the actual screenshot.`,
        },
      ],
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: { type: 'string', description: 'Short plain-English overview of how to do it.' },
            annotations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string', description: 'Short 2-4 word button name.' },
                  instruction: { type: 'string', description: 'What to click or do here.' },
                  xPct: { type: 'number', description: 'Center X coordinate from 0 to 100.' },
                  yPct: { type: 'number', description: 'Center Y coordinate from 0 to 100.' },
                  widthPct: { type: 'number', description: 'Circle width percentage from 3 to 45.' },
                  heightPct: { type: 'number', description: 'Circle height percentage from 3 to 45.' },
                },
                required: ['title', 'instruction', 'xPct', 'yPct', 'widthPct', 'heightPct'],
              },
            },
          },
          required: ['answer', 'annotations'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Could not read annotations from the model.' });
      return;
    }

    const parsed = JSON.parse(raw) as {
      answer: string;
      annotations: Array<{
        title: string;
        instruction: string;
        xPct: number;
        yPct: number;
        widthPct: number;
        heightPct: number;
      }>;
    };

    const clamped = (parsed.annotations ?? []).map((a) => ({
      title: String(a.title || 'Target Control'),
      instruction: String(a.instruction || ''),
      xPct: Math.min(96, Math.max(4, Number(a.xPct) || 50)),
      yPct: Math.min(96, Math.max(4, Number(a.yPct) || 50)),
      widthPct: Math.min(45, Math.max(4, Number(a.widthPct) || 10)),
      heightPct: Math.min(45, Math.max(4, Number(a.heightPct) || 10)),
    }));

    res.json({
      answer: parsed.answer || '',
      annotations: clamped,
    });
  } catch (err) {
    const { status, message } = getApiErrorStatus(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CircleGuide server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
