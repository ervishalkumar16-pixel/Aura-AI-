import { ArrowUp, Award, Check, Copy, Lock, RotateCcw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { ProviderLogo } from '../components/ProviderLogo';
import { useAura } from '../context/AuraContext';

interface CompareResult {
  modelId: string;
  apiModelId: string;
  displayName: string;
  provider: string;
  providerKey: string;
  response: string;
  latencyMs: number;
  tokensIn: number;
  tokensOut: number;
  estimatedCost: number;
  error: string | null;
}

interface CompareRecord {
  id: string;
  prompt: string;
  results: CompareResult[];
  winner_model_id: string | null;
  winner_category: string | null;
  created_at: string;
}

const EVAL_CATEGORIES = ['Best overall', 'Best explanation', 'Best coding answer', 'Best reasoning answer'];

export function ComparePage() {
  const { models, apiFetch, toast, refreshAll, navigate } = useAura();
  const enabledModels = models.filter((m) => m.enabled && m.api_type === 'chat');
  const allChatModels = models.filter((m) => m.api_type === 'chat');

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [prompt, setPrompt] = useState('');
  const [running, setRunning] = useState(false);
  const [activeRecord, setActiveRecord] = useState<CompareRecord | null>(null);
  const [history, setHistory] = useState<CompareRecord[]>([]);
  const [evalCategory, setEvalCategory] = useState('Best overall');
  const [quotaReached, setQuotaReached] = useState<string | null>(null);

  useEffect(() => {
    if (selectedIds.length === 0 && enabledModels.length >= 2) {
      setSelectedIds(enabledModels.slice(0, 2).map((m) => m.id));
    }
  }, [enabledModels, selectedIds.length]);

  useEffect(() => {
    apiFetch<CompareRecord[]>('/api/compare').then(setHistory).catch(() => {});
  }, [apiFetch]);

  const toggleModel = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 2 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 4) {
        toast('You can compare up to 4 models side-by-side.', 'info');
        return prev;
      }
      return [...prev, id];
    });
  };

  const runComparison = async (customPrompt?: string) => {
    const text = (customPrompt ?? prompt).trim();
    if (!text) return;
    if (selectedIds.length < 2) {
      toast('Select at least 2 models to compare.', 'error');
      return;
    }
    setRunning(true);
    setQuotaReached(null);
    try {
      const res = await apiFetch<CompareRecord>('/api/compare', {
        method: 'POST',
        body: JSON.stringify({ prompt: text, modelIds: selectedIds }),
      });
      setActiveRecord(res);
      setHistory((prev) => [res, ...prev]);
      refreshAll();
    } catch (err) {
      const typedErr = err as Error & { status?: number };
      if (typedErr.status === 402) {
        setQuotaReached(typedErr.message);
      }
      toast(typedErr.message || 'Comparison failed', 'error');
    } finally {
      setRunning(false);
    }
  };

  const markWinner = async (modelId: string) => {
    if (!activeRecord) return;
    await apiFetch(`/api/compare/${activeRecord.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ winnerModelId: modelId, winnerCategory: evalCategory }),
    });
    setActiveRecord({ ...activeRecord, winner_model_id: modelId, winner_category: evalCategory });
    toast(`Saved ${evalCategory} selection`, 'success');
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-8 py-6">
      <div className="max-w-[1200px] mx-auto space-y-6">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#171717] dark:text-white">
            Compare Models Side by Side
          </h1>
          <p className="text-[13.5px] text-[#777] dark:text-[#9CA3AF] mt-1">
            Send one prompt to 2–4 verified zero-cost models concurrently and evaluate response speed, clarity, and accuracy.
          </p>
        </div>

        {quotaReached && (
          <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[15px] font-semibold">You&apos;ve used all 15 free messages.</div>
              <p className="text-[13px] text-[#666] dark:text-[#9CA3AF] mt-0.5">
                Choose a plan to continue using AURA AI.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('pricing')}
                className="px-3.5 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[12.5px] font-semibold"
              >
                View Plans
              </button>
              <button
                type="button"
                onClick={() => navigate('pricing', { hash: '#compare' })}
                className="px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium"
              >
                Compare Plans
              </button>
              <button
                type="button"
                onClick={() => navigate('subscription')}
                className="px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium"
              >
                Manage Subscription
              </button>
            </div>
          </div>
        )}

        {/* Model Chips */}
        <div className="flex flex-wrap gap-2">
          {allChatModels.map((m) => {
            const active = selectedIds.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  if (!m.enabled) {
                    toast(m.locked_reason || 'Model locked in Zero-Cost Mode.', 'info');
                    return;
                  }
                  toggleModel(m.id);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[13px] transition-colors ${
                  active
                    ? 'border-[#347FE0] bg-[#347FE0]/10 text-[#171717] dark:text-white font-medium'
                    : m.enabled
                    ? 'border-[#EAEAEA] dark:border-[#262A34] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]'
                    : 'border-[#EAEAEA] dark:border-[#262A34] opacity-55'
                }`}
              >
                <ProviderLogo providerKey={m.provider_key} size={16} />
                <span>{m.display_name}</span>
                {!m.enabled ? (
                  <Lock className="w-3 h-3 text-[#D97706]" />
                ) : active ? (
                  <Check className="w-3.5 h-3.5 text-[#347FE0]" />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Prompt Composer */}
        <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-4 shadow-xs">
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter a prompt to compare across selected models..."
            className="w-full resize-none bg-transparent text-[14px] focus:outline-none"
          />
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[12px] text-[#777]">
              <span>Evaluation criterion:</span>
              <select
                value={evalCategory}
                onChange={(e) => setEvalCategory(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115]"
              >
                {EVAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              disabled={running || !prompt.trim() || selectedIds.length < 2}
              onClick={() => runComparison()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium disabled:opacity-40"
            >
              <ArrowUp className="w-4 h-4" />
              <span>{running ? 'Running...' : `Compare ${selectedIds.length} Models`}</span>
            </button>
          </div>
        </div>

        {/* Comparison Grid */}
        {activeRecord && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-[13px] text-[#777]">Prompt: “{activeRecord.prompt}”</div>
              <button
                type="button"
                onClick={() => runComparison(activeRecord.prompt)}
                className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#347FE0]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Re-run all
              </button>
            </div>
            <div className={`grid grid-cols-1 md:grid-cols-${Math.min(4, activeRecord.results.length)} gap-4`}>
              {activeRecord.results.map((r) => {
                const isWinner = activeRecord.winner_model_id === r.modelId;
                const hasTok = typeof r.tokensIn === 'number' || typeof r.tokensOut === 'number';
                const totalTok = (r.tokensIn || 0) + (r.tokensOut || 0);
                return (
                  <div
                    key={r.modelId}
                    className={`rounded-2xl border p-4 flex flex-col justify-between bg-white dark:bg-[#171A21] ${
                      isWinner ? 'border-[#16A36A] ring-1 ring-[#16A36A]' : 'border-[#EAEAEA] dark:border-[#262A34]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#EAEAEA] dark:border-[#262A34]">
                        <div className="flex items-center gap-2 min-w-0">
                          <ProviderLogo providerKey={r.providerKey} size={18} />
                          <div className="min-w-0">
                            <div className="text-[13.5px] font-semibold truncate">{r.displayName}</div>
                            <div className="text-[11px] text-[#777] tabular-nums">
                              {r.latencyMs}ms · {hasTok ? `${totalTok.toLocaleString()} tok` : 'Usage not reported'}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(r.response);
                            toast('Copied', 'success');
                          }}
                          className="p-1.5 rounded-lg text-[#777] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {r.error ? (
                        <div className="text-[13px] text-[#DE5264]">{r.error}</div>
                      ) : (
                        <div className="max-h-[420px] overflow-y-auto pr-1">
                          <MarkdownRenderer content={r.response} />
                        </div>
                      )}
                    </div>

                    {!r.error && (
                      <button
                        type="button"
                        onClick={() => markWinner(r.modelId)}
                        className={`mt-4 w-full py-2 rounded-xl text-[12.5px] font-medium flex items-center justify-center gap-1.5 border transition-colors ${
                          isWinner
                            ? 'bg-[#16A36A] text-white border-[#16A36A]'
                            : 'border-[#EAEAEA] dark:border-[#262A34] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]'
                        }`}
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>{isWinner ? `Winner (${activeRecord.winner_category})` : `Pick as ${evalCategory}`}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Saved Comparison History */}
        {history.length > 0 && (
          <div className="pt-4 border-t border-[#EAEAEA] dark:border-[#262A34] space-y-2">
            <h3 className="text-[14px] font-semibold">Recent Comparisons</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {history.slice(0, 6).map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setActiveRecord(h)}
                  className="p-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-left hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                >
                  <div className="text-[13px] font-medium truncate">{h.prompt}</div>
                  <div className="text-[11.5px] text-[#777] mt-0.5 tabular-nums">
                    {h.results.length} models · {new Date(h.created_at).toLocaleDateString()}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
