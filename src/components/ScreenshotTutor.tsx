import { useState, useRef, ChangeEvent, FormEvent } from 'react';
import { Upload, Crosshair, Loader2, RotateCcw } from 'lucide-react';
import { ScreenshotAnnotation, ToolId } from '../types/tutor';

interface ScreenshotTutorProps {
  defaultTool: ToolId;
}

export default function ScreenshotTutor({ defaultTool }: ScreenshotTutorProps) {
  const [tool, setTool] = useState<ToolId>(defaultTool);
  const [question, setQuestion] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/png');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [annotations, setAnnotations] = useState<ScreenshotAnnotation[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose a PNG, JPG, or WebP screenshot image.');
      return;
    }
    setError(null);
    setAnnotations([]);
    setAnswer(null);
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!imageDataUrl) {
      setError('Upload a screenshot first so the tutor knows where to circle.');
      return;
    }
    if (!question.trim()) {
      setError('Tell the tutor what you want to do.');
      return;
    }

    setLoading(true);
    setError(null);
    setAnnotations([]);
    setAnswer(null);
    setActiveIndex(0);

    try {
      const res = await fetch('/api/screenshot-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool,
          question: question.trim(),
          imageBase64: imageDataUrl,
          mimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not locate controls on this screenshot.');
        return;
      }
      setAnswer(data.answer || '');
      setAnnotations(Array.isArray(data.annotations) ? data.annotations : []);
    } catch {
      setError('Network error while analyzing your screenshot. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const active = annotations[activeIndex] ?? null;

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[32px] font-bold tracking-tight text-[#18181B]">
            Circle a button on your real screen
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] text-[#52525B]">
            Drop a screenshot of Figma, Excel, or Premiere and ask how to do anything. CircleGuide draws the marker ring directly over your image so you can click it yourself.
          </p>
        </div>
        {imageDataUrl && (
          <button
            type="button"
            onClick={() => {
              setImageDataUrl(null);
              setAnnotations([]);
              setAnswer(null);
              setError(null);
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Screenshot
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Screenshot Canvas */}
        <div className="overflow-hidden rounded-xl border border-[#D4D8DF] bg-white">
          {!imageDataUrl ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-[420px] w-full flex-col items-center justify-center gap-3 p-8 text-center transition-colors hover:bg-[#F8FAFC]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
                <Upload className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-[17px] font-semibold text-[#14171F]">
                  Upload a Figma, Excel, or Premiere screenshot
                </div>
                <p className="mt-1 text-[13px] text-[#64748B]">
                  PNG, JPG, or WebP up to 7 MB. Processed only for this request.
                </p>
              </div>
            </button>
          ) : (
            <div className="relative bg-[#0F172A]">
              <img
                src={imageDataUrl}
                alt="Uploaded software screenshot"
                className="block h-auto w-full select-none"
              />

              {/* Percentage-mapped marker circle directly on the uploaded screenshot */}
              {active && (
                <div
                  key={`${activeIndex}-${active.xPct}-${active.yPct}`}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${active.xPct}%`,
                    top: `${active.yPct}%`,
                    width: `${active.widthPct}%`,
                    height: `${active.heightPct}%`,
                  }}
                >
                  <svg
                    viewBox="0 0 120 120"
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible animate-tutor-breathe"
                  >
                    <ellipse
                      cx="60"
                      cy="60"
                      rx="56"
                      ry="54"
                      fill="none"
                      stroke="rgba(255,255,255,0.9)"
                      strokeWidth="9"
                      vectorEffect="non-scaling-stroke"
                    />
                    <ellipse
                      cx="60"
                      cy="60"
                      rx="56"
                      ry="54"
                      fill="none"
                      stroke="#D9382E"
                      strokeWidth="4.5"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  <span className="absolute -left-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#D9382E] text-[12px] font-bold text-white shadow ring-2 ring-white tabular-nums">
                    {activeIndex + 1}
                  </span>
                </div>
              )}
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Right Tutor Prompt & Step List */}
        <div className="flex flex-col gap-5">
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-[#D4D8DF] bg-white p-5"
          >
            <div className="mb-3">
              <label className="mb-1.5 block text-[12px] font-semibold text-[#475569]">
                Software
              </label>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F1F5F9] p-1">
                {(['figma', 'excel', 'premiere'] as ToolId[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTool(t)}
                    className={`rounded-md py-1.5 text-[12px] font-medium capitalize transition-colors ${
                      tool === t
                        ? 'bg-white text-[#14171F] shadow-sm'
                        : 'text-[#64748B] hover:text-[#14171F]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <label
              htmlFor="screenshot-question"
              className="mb-1.5 block text-[12px] font-semibold text-[#475569]"
            >
              What do you want to do?
            </label>
            <textarea
              id="screenshot-question"
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., Show me where to add a drop shadow or color fill"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2 text-[13px] text-[#14171F] placeholder:text-[#94A3B8] focus:border-[#E5484D] focus:outline-none"
            />

            {error && (
              <p className="mt-2.5 text-[12px] font-medium text-[#C6363B]">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#18181B] py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#27272A] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Finding button...
                </>
              ) : (
                <>
                  <Crosshair className="h-4 w-4" />
                  Circle it on my screen
                </>
              )}
            </button>
          </form>

          {answer && (
            <div className="rounded-xl border border-[#D4D8DF] bg-white p-5">
              <h3 className="font-display text-[15px] font-semibold text-[#14171F]">
                Steps to follow
              </h3>
              <p className="mt-1 text-[13px] text-[#475569]">{answer}</p>

              <div className="mt-4 space-y-2">
                {annotations.map((ann, idx) => (
                  <button
                    key={`${ann.title}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      idx === activeIndex
                        ? 'border-[#D9382E] bg-[#FAFAFA]'
                        : 'border-[#E4E4E7] hover:bg-[#FAFAFA]'
                    }`}
                  >
                    <div className="font-mono text-[11px] font-semibold text-[#B52A21] tabular-nums">
                      Step {idx + 1}
                    </div>
                    <div className="mt-0.5 text-[13px] font-semibold text-[#14171F]">
                      {ann.title}
                    </div>
                    <div className="mt-0.5 text-[12px] leading-snug text-[#475569]">
                      {ann.instruction}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
