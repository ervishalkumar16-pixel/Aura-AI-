import { Check, Filter, Lock, RefreshCw, Search, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useAura } from '../context/AuraContext';
import { ProviderLogo } from './ProviderLogo';

const CATEGORIES = [
  'Popular',
  'Intelligent',
  'Latest',
  'Reasoning',
  'Coding',
  'Fast',
  'Vision',
  'Image Generation',
  'Video Generation',
];

export function ModelSelectorModal() {
  const {
    modelModalOpen,
    setModelModalOpen,
    models,
    selectedModelId,
    setSelectedModelId,
    refreshModels,
    apiFetch,
    toast,
    budget,
  } = useAura();

  const [category, setCategory] = useState('Popular');
  const [search, setSearch] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [tempSelection, setTempSelection] = useState<string>(selectedModelId);
  const [verifying, setVerifying] = useState(false);

  React.useEffect(() => {
    if (modelModalOpen) {
      setTempSelection(selectedModelId);
    }
  }, [modelModalOpen, selectedModelId]);

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return models.filter((m) => {
      if (m.api_type === 'decisions') return false;
      if (onlyAvailable && !m.enabled) return false;
      if (q) {
        const hay = `${m.display_name} ${m.provider} ${m.model_id} ${m.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (category && category !== 'Popular') {
        return m.categories.includes(category);
      }
      return true;
    });
  }, [models, category, search, onlyAvailable]);

  if (!modelModalOpen) return null;

  const handleVerifyOpenRouter = async () => {
    setVerifying(true);
    try {
      const res = await apiFetch<{ checkedAt: string; hasKey: boolean }>('/api/models/verify-openrouter', {
        method: 'POST',
      });
      await refreshModels();
      toast(
        res.hasKey
          ? 'Verified OpenRouter free models against live pricing.'
          : 'Live pricing checked. Add OPENROUTER_API_KEY on server to enable free OpenRouter endpoints.',
        'info'
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : 'OpenRouter verification failed', 'error');
    } finally {
      setVerifying(false);
    }
  };

  const handleApply = () => {
    setSelectedModelId(tempSelection);
    setModelModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[1px]">
      <div className="w-full max-w-[700px] max-h-[86vh] flex flex-col rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[#171717] dark:text-white">Choose a model</h2>
            <p className="text-[13px] text-[#777] dark:text-[#9CA3AF] mt-0.5">
              Pick the best model for your task
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModelModalOpen(false)}
            className="p-1.5 rounded-lg text-[#777] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Tabs + Search */}
        <div className="px-6 pb-3 space-y-3 border-b border-[#EAEAEA] dark:border-[#262A34]">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  category === cat
                    ? 'bg-[#171717] text-white dark:bg-white dark:text-[#171717]'
                    : 'bg-[#F7F7F8] dark:bg-[#20242D] text-[#555] dark:text-[#9CA3AF] hover:text-[#171717] dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#888] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search models..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13px] text-[#171717] dark:text-white focus:outline-none focus:border-[#347FE0]"
              />
            </div>
            <button
              type="button"
              onClick={() => setOnlyAvailable((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                onlyAvailable
                  ? 'border-[#347FE0] bg-[#347FE0]/10 text-[#347FE0]'
                  : 'border-[#EAEAEA] dark:border-[#262A34] text-[#555] dark:text-[#9CA3AF] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Active only</span>
            </button>
            <button
              type="button"
              onClick={handleVerifyOpenRouter}
              disabled={verifying}
              title="Verify live OpenRouter free pricing"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium text-[#555] dark:text-[#9CA3AF] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} />
              <span>Verify Free</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Auto Mode Row */}
          <button
            type="button"
            onClick={() => setTempSelection('auto')}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${
              tempSelection === 'auto'
                ? 'border-[#347FE0] bg-[#347FE0]/[0.04]'
                : 'border-[#EAEAEA] dark:border-[#262A34] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]'
            }`}
          >
            <div className="flex items-center gap-3">
              <ProviderLogo providerKey="auto" size={26} />
              <div>
                <div className="text-[14px] font-semibold text-[#171717] dark:text-white">
                  Auto Mode (AURA Router)
                </div>
                <div className="text-[12px] text-[#777] dark:text-[#9CA3AF]">
                  Routes the best verified zero-cost model for your task
                </div>
              </div>
            </div>
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                tempSelection === 'auto'
                  ? 'bg-[#347FE0] border-[#347FE0] text-white'
                  : 'border-[#D1D5DB] dark:border-[#4B5563]'
              }`}
            >
              {tempSelection === 'auto' && <Check className="w-3 h-3" />}
            </div>
          </button>

          {/* Zero-cost banner */}
          {budget?.zeroCostMode && (
            <div className="text-[12px] text-[#666] dark:text-[#9CA3AF] flex items-center justify-between px-1">
              <span>Zero-Cost Mode active (NPR 0 guard) · Paid models remain locked</span>
              <span className="font-medium text-[#16A36A]">
                {models.filter((m) => m.enabled && m.api_type === 'chat').length} active
              </span>
            </div>
          )}

          {/* Two-column Model Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredModels.map((m) => {
              const isSelected = tempSelection === m.id || tempSelection === m.model_id;
              const isEnabled = m.enabled;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    if (!isEnabled) {
                      toast(m.locked_reason || 'Model is locked in Zero-Cost Mode.', 'info');
                      return;
                    }
                    setTempSelection(m.id);
                  }}
                  className={`flex items-center justify-between gap-2.5 p-3 rounded-xl border text-left transition-all ${
                    isSelected
                      ? 'border-[#347FE0] bg-[#347FE0]/[0.05]'
                      : isEnabled
                      ? 'border-[#EAEAEA] dark:border-[#262A34] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]'
                      : 'border-[#EAEAEA] dark:border-[#262A34] opacity-70 hover:opacity-90 bg-[#FAFAFB] dark:bg-[#13161C]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ProviderLogo providerKey={m.provider_key} size={22} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13.5px] font-medium text-[#171717] dark:text-white truncate">
                          {m.display_name}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-[#777] dark:text-[#9CA3AF] truncate">
                        {m.provider} · {isEnabled ? 'Verified Free' : m.cost_class === 'paid' ? 'Paid · Locked' : 'Pending Key/Check'}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {!isEnabled ? (
                      <Lock className="w-3.5 h-3.5 text-[#D97706]" />
                    ) : (
                      <div
                        className={`w-4.5 h-4.5 rounded-full flex items-center justify-center border ${
                          isSelected
                            ? 'bg-[#347FE0] border-[#347FE0] text-white'
                            : 'border-[#D1D5DB] dark:border-[#4B5563]'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#14171D]">
          <span className="text-[12px] text-[#777] dark:text-[#9CA3AF]">
            {tempSelection === 'auto'
              ? 'Auto Mode selects only verified free models'
              : `Selected: ${models.find((m) => m.id === tempSelection)?.display_name || tempSelection}`}
          </span>
          <button
            type="button"
            onClick={handleApply}
            className="px-5 py-2.5 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13.5px] font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            {tempSelection === 'auto' ? 'Continue with Auto Mode' : 'Apply for this chat'}
          </button>
        </div>
      </div>
    </div>
  );
}
