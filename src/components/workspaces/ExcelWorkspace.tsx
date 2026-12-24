import { useState, useEffect } from 'react';
import { Bold, BarChart3, DollarSign, AlertTriangle, Sigma } from 'lucide-react';
import { DemoKind } from '../../types/tutor';

interface BudgetRow {
  category: string;
  amount: number;
  status: string;
}

const DEFAULT_ROWS: BudgetRow[] = [
  { category: 'Housing', amount: 850, status: 'Fixed' },
  { category: 'Groceries', amount: 340, status: 'Variable' },
  { category: 'Transit', amount: 110, status: 'Fixed' },
  { category: 'Utilities', amount: 180, status: 'Variable' },
];

export interface ExcelState {
  tab: 'home' | 'insert';
  selection: 'header' | 'total' | 'data' | null;
  headerBold: boolean;
  headerFill: string;
  headerTextColor: string;
  totalFill: string;
  hasSum: boolean;
  currencyFormat: boolean;
  conditionalFormat: boolean;
  showChart: boolean;
  rows: BudgetRow[];
}

export function getInitialExcelState(kind: DemoKind | null): ExcelState {
  if (kind === 'color') {
    return {
      tab: 'home',
      selection: 'header',
      headerBold: true,
      headerFill: '#FFFFFF',
      headerTextColor: '#14171F',
      totalFill: '#FFFFFF',
      hasSum: true,
      currencyFormat: true,
      conditionalFormat: false,
      showChart: false,
      rows: DEFAULT_ROWS.map((r) => ({ ...r })),
    };
  }
  return {
    tab: 'home',
    selection: null,
    headerBold: false,
    headerFill: '#FFFFFF',
    headerTextColor: '#14171F',
    totalFill: '#FFFFFF',
    hasSum: false,
    currencyFormat: false,
    conditionalFormat: false,
    showChart: false,
    rows: DEFAULT_ROWS.map((r) => ({ ...r })),
  };
}

interface ExcelWorkspaceProps {
  demoKind: DemoKind | null;
  resetSignal: number;
  onUserAction: (targetId: string) => void;
}

export default function ExcelWorkspace({
  demoKind,
  resetSignal,
  onUserAction,
}: ExcelWorkspaceProps) {
  const [state, setState] = useState<ExcelState>(() => getInitialExcelState(demoKind));

  useEffect(() => {
    setState(getInitialExcelState(demoKind));
  }, [demoKind, resetSignal]);

  const totalAmount = state.rows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const maxAmount = Math.max(...state.rows.map((r) => r.amount), 1);

  const fmt = (val: number) =>
    state.currencyFormat
      ? `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : String(val);

  const activeFormula =
    state.selection === 'total' && state.hasSum
      ? '=SUM(B2:B5)'
      : state.selection === 'header'
      ? 'Category · Amount · Type'
      : '';

  const activeCellRef =
    state.selection === 'header' ? 'A1:C1' : state.selection === 'total' ? 'B6' : 'A1';

  return (
    <div className="flex h-[560px] flex-col overflow-hidden rounded-xl border border-[#CBD5E1] bg-white text-[#14171F] shadow-sm">
      {/* Top Minimal Excel Header */}
      <div className="flex h-10 shrink-0 items-center justify-between bg-[#22332B] px-4 text-white">
        <div className="flex items-center gap-5 text-[12px] font-medium">
          <span className="font-semibold">Monthly_Budget.xlsx</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, tab: 'home' }))}
              className={`rounded-t px-3 py-1.5 transition-colors whitespace-nowrap shrink-0 ${
                state.tab === 'home' ? 'bg-[#F8FAFC] text-[#18181B] font-semibold' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              data-tutor-id="excel-tab-insert"
              onClick={() => {
                setState((p) => ({ ...p, tab: 'insert' }));
                onUserAction('excel-tab-insert');
              }}
              className={`rounded-t px-3 py-1.5 transition-colors whitespace-nowrap shrink-0 ${
                state.tab === 'insert' ? 'bg-[#F8FAFC] text-[#18181B] font-semibold' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              Insert
            </button>
          </div>
        </div>
        <span className="hidden sm:inline text-[11px] text-white/75">AutoSave On</span>
      </div>

      {/* Ribbon Toolbar */}
      <div className="flex min-h-[58px] shrink-0 flex-wrap items-center gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[12px]">
        {state.tab === 'home' ? (
          <>
            <button
              type="button"
              data-tutor-id="excel-btn-bold"
              onClick={() => {
                setState((p) => ({ ...p, headerBold: true }));
                onUserAction('excel-btn-bold');
              }}
              className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 font-semibold transition-colors whitespace-nowrap shrink-0 ${
                state.headerBold
                  ? 'border-[#107C41] bg-[#E8F5EE] text-[#107C41]'
                  : 'border-[#CBD5E1] bg-white text-[#14171F] hover:bg-[#F1F5F9]'
              }`}
            >
              <Bold className="h-3.5 w-3.5" />
              Bold
            </button>

            <div className="h-5 w-px bg-[#CBD5E1]" aria-hidden="true" />

            {/* Fill Color Controls */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-[#64748B] whitespace-nowrap">Fill:</span>
              <button
                type="button"
                data-tutor-id="excel-fill-slate"
                title="Deep Slate Header Fill"
                onClick={() => {
                  setState((p) => ({ ...p, headerFill: '#1E293B' }));
                  onUserAction('excel-fill-slate');
                }}
                className="h-7 w-7 rounded-md border border-[#94A3B8] bg-[#1E293B] transition-transform hover:scale-105"
              />
              <button
                type="button"
                data-tutor-id="excel-fill-emerald"
                title="Soft Emerald Total Row Fill"
                onClick={() => {
                  setState((p) => ({ ...p, totalFill: '#D1FAE5' }));
                  onUserAction('excel-fill-emerald');
                }}
                className="h-7 w-7 rounded-md border border-[#6EE7B7] bg-[#D1FAE5] transition-transform hover:scale-105"
              />
              <button
                type="button"
                data-tutor-id="excel-fill-amber"
                title="Soft Amber Fill"
                onClick={() => {
                  setState((p) => ({ ...p, totalFill: '#FEF3C7' }));
                  onUserAction('excel-fill-amber');
                }}
                className="h-7 w-7 rounded-md border border-[#FCD34D] bg-[#FEF3C7] transition-transform hover:scale-105"
              />
            </div>

            <div className="h-5 w-px bg-[#CBD5E1]" aria-hidden="true" />

            {/* Font Color White */}
            <button
              type="button"
              data-tutor-id="excel-text-white"
              onClick={() => {
                setState((p) => ({ ...p, headerTextColor: '#FFFFFF' }));
                onUserAction('excel-text-white');
              }}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                state.headerTextColor === '#FFFFFF'
                  ? 'border-[#107C41] bg-[#E8F5EE] text-[#107C41]'
                  : 'border-[#CBD5E1] bg-white text-[#14171F] hover:bg-[#F1F5F9]'
              }`}
            >
              <span className="flex h-4 w-4 items-center justify-center rounded bg-[#1E293B] text-[10px] font-bold text-white">
                A
              </span>
              White Ink
            </button>

            <div className="h-5 w-px bg-[#CBD5E1]" aria-hidden="true" />

            {/* Currency */}
            <button
              type="button"
              data-tutor-id="excel-btn-currency"
              onClick={() => {
                setState((p) => ({ ...p, currencyFormat: true }));
                onUserAction('excel-btn-currency');
              }}
              className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                state.currencyFormat
                  ? 'border-[#107C41] bg-[#E8F5EE] text-[#107C41]'
                  : 'border-[#CBD5E1] bg-white text-[#14171F] hover:bg-[#F1F5F9]'
              }`}
            >
              <DollarSign className="h-3.5 w-3.5" />
              Currency
            </button>

            {/* AutoSum */}
            <button
              type="button"
              data-tutor-id="excel-btn-autosum"
              onClick={() => {
                setState((p) => ({ ...p, hasSum: true, selection: 'total' }));
                onUserAction('excel-btn-autosum');
              }}
              className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                state.hasSum
                  ? 'border-[#107C41] bg-[#E8F5EE] text-[#107C41]'
                  : 'border-[#CBD5E1] bg-white text-[#14171F] hover:bg-[#F1F5F9]'
              }`}
            >
              <Sigma className="h-3.5 w-3.5" />
              AutoSum
            </button>

            {/* Conditional Format */}
            <button
              type="button"
              data-tutor-id="excel-btn-conditional"
              onClick={() => {
                setState((p) => ({ ...p, conditionalFormat: true }));
                onUserAction('excel-btn-conditional');
              }}
              className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                state.conditionalFormat
                  ? 'border-[#E5484D] bg-[#FEE2E2] text-[#991B1B]'
                  : 'border-[#CBD5E1] bg-white text-[#14171F] hover:bg-[#F1F5F9]'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Conditional Format
            </button>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-tutor-id="excel-btn-chart"
              onClick={() => {
                setState((p) => ({ ...p, showChart: true }));
                onUserAction('excel-btn-chart');
              }}
              className={`inline-flex h-9 items-center gap-2 rounded-md border px-3.5 font-medium transition-colors whitespace-nowrap shrink-0 ${
                state.showChart
                  ? 'border-[#107C41] bg-[#E8F5EE] text-[#107C41]'
                  : 'border-[#CBD5E1] bg-white text-[#14171F] hover:bg-[#F1F5F9]'
              }`}
            >
              <BarChart3 className="h-4 w-4 text-[#107C41]" />
              Insert Bar Chart
            </button>
            <span className="text-[12px] text-[#64748B]">
              Visualizes your B2:B5 monthly expenses live.
            </span>
          </div>
        )}
      </div>

      {/* Formula Bar */}
      <div className="flex h-8 shrink-0 items-center border-b border-[#CBD5E1] bg-white text-[12px]">
        <div className="flex h-full w-16 items-center justify-center border-r border-[#CBD5E1] bg-[#F8FAFC] font-mono text-[11px] font-medium text-[#334155]">
          {activeCellRef}
        </div>
        <div className="flex h-full w-9 items-center justify-center border-r border-[#E2E8F0] font-mono text-[12px] italic text-[#64748B]">
          fx
        </div>
        <div className="flex-1 truncate px-3 font-mono text-[12px] text-[#14171F]">
          {activeFormula || 'Click any row or edit amounts directly'}
        </div>
      </div>

      {/* Spreadsheet Grid + Optional Live Chart */}
      <div className="studio-scroll flex min-h-0 flex-1 flex-col gap-4 overflow-auto p-4 lg:flex-row">
        <div className="min-w-0 flex-1 overflow-x-auto">
          <table className="w-full min-w-[400px] border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F1F5F9] text-[11px] font-mono text-[#64748B]">
                <th className="w-10 border border-[#CBD5E1] py-1 font-medium" />
                <th className="border border-[#CBD5E1] py-1 font-medium">A</th>
                <th className="border border-[#CBD5E1] py-1 font-medium">B</th>
                <th className="border border-[#CBD5E1] py-1 font-medium">C</th>
              </tr>
            </thead>
            <tbody>
              {/* Row 1: Header */}
              <tr
                data-tutor-id="excel-select-header"
                onClick={() => {
                  setState((p) => ({ ...p, selection: 'header' }));
                  onUserAction('excel-select-header');
                }}
                className={`cursor-pointer transition-colors ${
                  state.selection === 'header' ? 'outline-2 outline-[#107C41] -outline-offset-2' : ''
                }`}
              >
                <td className="border border-[#CBD5E1] bg-[#F1F5F9] text-center font-mono text-[11px] text-[#64748B]">
                  1
                </td>
                {['Category', 'Amount', 'Type'].map((label) => (
                  <td
                    key={label}
                    className={`border border-[#CBD5E1] px-3 py-2.5 transition-colors ${
                      state.headerBold ? 'font-bold' : 'font-normal'
                    }`}
                    style={{
                      backgroundColor: state.headerFill,
                      color: state.headerTextColor,
                    }}
                  >
                    {label}
                  </td>
                ))}
              </tr>

              {/* Data Rows 2–5 */}
              {state.rows.map((row, idx) => {
                const isOver = state.conditionalFormat && row.amount > 300;
                return (
                  <tr
                    key={row.category}
                    onClick={() => setState((p) => ({ ...p, selection: 'data' }))}
                  >
                    <td className="border border-[#CBD5E1] bg-[#F1F5F9] text-center font-mono text-[11px] text-[#64748B]">
                      {idx + 2}
                    </td>
                    <td className="border border-[#CBD5E1] px-3 py-2 font-medium text-[#14171F]">
                      {row.category}
                    </td>
                    <td
                      className={`border border-[#CBD5E1] px-3 py-2 font-mono tabular-nums transition-colors ${
                        isOver ? 'bg-[#FEE2E2] text-[#991B1B] font-semibold' : 'text-[#14171F]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="number"
                          aria-label={`${row.category} amount`}
                          value={row.amount}
                          onChange={(e) => {
                            const nextVal = Math.max(0, Number(e.target.value) || 0);
                            setState((p) => ({
                              ...p,
                              rows: p.rows.map((r, i) =>
                                i === idx ? { ...r, amount: nextVal } : r
                              ),
                            }));
                          }}
                          className="w-20 bg-transparent font-mono tabular-nums outline-none"
                        />
                        <span className="text-[11px] opacity-80">
                          {state.currencyFormat ? fmt(row.amount) : ''}
                        </span>
                      </div>
                      {isOver && (
                        <div className="mt-0.5 text-[10px] font-sans font-semibold text-[#991B1B]">
                          Over $300 threshold
                        </div>
                      )}
                    </td>
                    <td className="border border-[#CBD5E1] px-3 py-2 text-[#475569]">
                      {row.status}
                    </td>
                  </tr>
                );
              })}

              {/* Row 6: Total Row */}
              <tr>
                <td className="border border-[#CBD5E1] bg-[#F1F5F9] text-center font-mono text-[11px] text-[#64748B]">
                  6
                </td>
                <td
                  className="border border-[#CBD5E1] px-3 py-2.5 font-semibold text-[#14171F]"
                  style={{ backgroundColor: state.totalFill }}
                >
                  Total
                </td>
                <td
                  data-tutor-id="excel-cell-total"
                  onClick={() => {
                    setState((p) => ({ ...p, selection: 'total' }));
                    onUserAction('excel-cell-total');
                  }}
                  className={`cursor-pointer border border-[#CBD5E1] px-3 py-2.5 font-mono font-semibold tabular-nums transition-colors ${
                    state.selection === 'total'
                      ? 'outline-2 outline-[#107C41] -outline-offset-2'
                      : ''
                  }`}
                  style={{ backgroundColor: state.totalFill }}
                >
                  {state.hasSum ? fmt(totalAmount) : 'Click cell B6'}
                </td>
                <td
                  className="border border-[#CBD5E1] px-3 py-2.5 font-mono text-[11px] text-[#64748B]"
                  style={{ backgroundColor: state.totalFill }}
                >
                  {state.hasSum ? '=SUM(B2:B5)' : ''}
                </td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2.5 text-[11px] text-[#64748B]">
            Tip: Try typing a number in column B — your total formula, alert color, and chart update live.
          </p>
        </div>

        {/* Embedded Live Bar Chart */}
        {state.showChart && (
          <div className="w-full shrink-0 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-4 lg:w-64">
            <h4 className="font-display text-[14px] font-semibold text-[#14171F]">
              Monthly Budget Breakdown
            </h4>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              Total: <span className="font-mono font-semibold tabular-nums">{fmt(totalAmount)}</span>
            </p>
            <div className="mt-4 space-y-3">
              {state.rows.map((row) => {
                const pct = Math.round((row.amount / maxAmount) * 100);
                const over = state.conditionalFormat && row.amount > 300;
                return (
                  <div key={row.category}>
                    <div className="mb-1 flex items-center justify-between text-[12px]">
                      <span className="font-medium text-[#334155]">{row.category}</span>
                      <span className="font-mono text-[11px] font-medium tabular-nums text-[#475569]">
                        {fmt(row.amount)}
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded bg-[#E2E8F0]">
                      <div
                        className="h-full rounded transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: over ? '#E5484D' : '#107C41',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
