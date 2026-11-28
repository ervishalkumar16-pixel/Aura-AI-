import { Edit3, Info, MessageSquare, Plus, Search, Trash2, X } from 'lucide-react';
import React, { useState } from 'react';
import { useAura } from '../context/AuraContext';
import { BUILTIN_EXPERTS, LEGENDS_PERSONAS } from '../data/catalogues';

const EXPERT_CATEGORIES = [
  'All',
  'Career & Growth',
  'Money & Legal',
  'Health & Wellness',
  'Lifestyle & Skills',
  'Education',
  'Technology',
  'Business',
  'Writing',
  'Marketing',
];

function ExpertAvatarArt({ name, accent }: { name: string; accent: string }) {
  const initial = name.charAt(0).toUpperCase();
  return (
    <div
      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-semibold text-[18px] shrink-0 relative overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${accent} 0%, #171717 140%)` }}
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 w-full h-full opacity-25">
        <circle cx="34" cy="14" r="10" fill="#FFFFFF" />
        <circle cx="12" cy="38" r="14" fill="#FFFFFF" />
      </svg>
      <span className="relative z-10">{initial}</span>
    </div>
  );
}

export function ExpertsPage() {
  const {
    customExperts,
    refreshCustomExperts,
    models,
    setActiveExpert,
    setActiveConversationId,
    setSelectedModelId,
    navigate,
    apiFetch,
    toast,
    t,
  } = useAura();

  const [tab, setTab] = useState<'experts' | 'legends' | 'myexperts'>('experts');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  // Create/Edit Custom Expert modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Technology');
  const [formDesc, setFormDesc] = useState('');
  const [formInstr, setFormInstr] = useState('');
  const [formModel, setFormModel] = useState('auto');
  const [formColor, setFormColor] = useState('#16A36A');

  const openExpertChat = (exp: { id: string; name: string; instructions: string; modelId?: string }) => {
    setActiveConversationId(null);
    setActiveExpert(exp);
    if (exp.modelId && exp.modelId !== 'auto') {
      setSelectedModelId(exp.modelId);
    }
    navigate('newchat');
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormName('');
    setFormCategory('Technology');
    setFormDesc('');
    setFormInstr('');
    setFormModel('auto');
    setFormColor('#16A36A');
    setModalOpen(true);
  };

  const handleSaveCustomExpert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formInstr.trim()) {
      toast('Name and instructions are required', 'error');
      return;
    }
    try {
      if (editingId) {
        await apiFetch(`/api/experts/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: formName,
            category: formCategory,
            description: formDesc,
            instructions: formInstr,
            modelId: formModel,
            avatarColor: formColor,
          }),
        });
        toast('Expert updated', 'success');
      } else {
        await apiFetch('/api/experts', {
          method: 'POST',
          body: JSON.stringify({
            name: formName,
            category: formCategory,
            description: formDesc,
            instructions: formInstr,
            modelId: formModel,
            avatarColor: formColor,
          }),
        });
        toast('Custom expert created', 'success');
      }
      await refreshCustomExperts();
      setModalOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save expert', 'error');
    }
  };

  const filteredBuiltin = BUILTIN_EXPERTS.filter((e) => {
    if (category !== 'All' && e.category !== category) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return e.name.toLowerCase().includes(q) || e.description.toLowerCase().includes(q);
    }
    return true;
  });

  const filteredLegends = LEGENDS_PERSONAS.filter((e) =>
    search.trim() ? e.name.toLowerCase().includes(search.toLowerCase()) || e.description.toLowerCase().includes(search.toLowerCase()) : true
  );

  const filteredCustom = customExperts.filter((e) =>
    search.trim() ? e.name.toLowerCase().includes(search.toLowerCase()) || e.description.toLowerCase().includes(search.toLowerCase()) : true
  );

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-8 py-6">
      <div className="max-w-[1100px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[24px] font-semibold tracking-tight text-[#171717] dark:text-white">
              {t.studios.expertsTitle}
            </h1>
            <p className="text-[13.5px] text-[#777] dark:text-[#9CA3AF] mt-0.5">
              Specialized AI assistants, labeled AI personas, and your own custom experts.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium"
          >
            <Plus className="w-4 h-4" /> Create Expert
          </button>
        </div>

        {/* Tabs + Search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F7F7F8] dark:bg-[#171A21]">
            {[
              { id: 'experts', label: 'Experts' },
              { id: 'legends', label: 'Legends' },
              { id: 'myexperts', label: `My Experts (${customExperts.length})` },
            ].map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setTab(tb.id as typeof tab)}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                  tab === tb.id ? 'bg-white dark:bg-[#20242D] shadow-2xs' : 'text-[#666] dark:text-[#9CA3AF]'
                }`}
              >
                {tb.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#888] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search experts..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] text-[13px]"
            />
          </div>
        </div>

        {tab === 'experts' && (
          <>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {EXPERT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap shrink-0 ${
                    category === cat
                      ? 'bg-[#171717] text-white dark:bg-white dark:text-[#171717]'
                      : 'bg-[#F7F7F8] dark:bg-[#171A21] text-[#666] dark:text-[#9CA3AF]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBuiltin.map((exp) => (
                <div
                  key={exp.id}
                  className="p-5 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <ExpertAvatarArt name={exp.name} accent={exp.accent} />
                      <div className="min-w-0">
                        <div className="text-[11.5px] text-[#777] dark:text-[#9CA3AF]">{exp.category}</div>
                        <h3 className="text-[15px] font-semibold text-[#171717] dark:text-white truncate">{exp.name}</h3>
                      </div>
                    </div>
                    <p className="text-[13px] text-[#555] dark:text-[#D1D5DB] leading-relaxed">{exp.description}</p>
                    {exp.isHealth && (
                      <div className="flex items-start gap-1.5 text-[11px] text-[#777]">
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>Informational wellness guidance only; does not replace licensed medical professionals.</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openExpertChat({ id: exp.id, name: exp.name, instructions: exp.instructions })}
                    className="w-full py-2 px-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] text-[13px] font-medium flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Open Chat
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'legends' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] text-[12.5px] text-[#666] dark:text-[#9CA3AF]">
              All Legends entries are clearly labeled AI personas for educational dialogue and do not represent endorsements by real individuals.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredLegends.map((leg) => (
                <div
                  key={leg.id}
                  className="p-5 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <ExpertAvatarArt name={leg.name} accent={leg.accent} />
                      <div>
                        <div className="text-[11.5px] text-[#777]">{leg.category} · AI Persona</div>
                        <h3 className="text-[15px] font-semibold">{leg.name}</h3>
                      </div>
                    </div>
                    <p className="text-[13px] text-[#555] dark:text-[#D1D5DB]">{leg.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openExpertChat({ id: leg.id, name: leg.name, instructions: leg.instructions })}
                    className="w-full py-2 px-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] text-[13px] font-medium flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Open Chat
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'myexperts' && (
          <div>
            {filteredCustom.length === 0 ? (
              <div className="py-16 text-center border border-dashed border-[#EAEAEA] dark:border-[#262A34] rounded-2xl space-y-3">
                <div className="text-[15px] font-medium">No custom experts yet</div>
                <p className="text-[13px] text-[#777]">Create an expert with tailored system instructions and preferred model.</p>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium"
                >
                  + Create Custom Expert
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCustom.map((ce) => (
                  <div
                    key={ce.id}
                    className="p-5 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <ExpertAvatarArt name={ce.name} accent={ce.avatar_color || '#16A36A'} />
                          <div className="min-w-0">
                            <div className="text-[11.5px] text-[#777]">{ce.category}</div>
                            <h3 className="text-[15px] font-semibold truncate">{ce.name}</h3>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(ce.id);
                              setFormName(ce.name);
                              setFormCategory(ce.category);
                              setFormDesc(ce.description);
                              setFormInstr(ce.instructions);
                              setFormModel(ce.model_id);
                              setFormColor(ce.avatar_color);
                              setModalOpen(true);
                            }}
                            className="p-1.5 text-[#777] hover:text-[#171717]"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await apiFetch(`/api/experts/${ce.id}`, { method: 'DELETE' });
                              await refreshCustomExperts();
                              toast('Expert deleted', 'info');
                            }}
                            className="p-1.5 text-[#DE5264]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[13px] text-[#555] dark:text-[#D1D5DB] line-clamp-2">{ce.description || ce.instructions}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openExpertChat({ id: ce.id, name: ce.name, instructions: ce.instructions, modelId: ce.model_id })
                      }
                      className="w-full py-2 px-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] text-[13px] font-medium flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Open Chat
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create / Edit Custom Expert Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleSaveCustomExpert}
            className="w-full max-w-[500px] rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold">{editingId ? 'Edit Expert' : 'Create Custom Expert'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-[#777]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium mb-1">Expert Name</label>
              <input
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g., Nepali Tax Guide"
                className="w-full px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[13.5px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12.5px] font-medium mb-1">Category</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13px]"
                >
                  {EXPERT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12.5px] font-medium mb-1">Preferred Model</label>
                <select
                  value={formModel}
                  onChange={(e) => setFormModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13px]"
                >
                  <option value="auto">Auto Mode</option>
                  {models
                    .filter((m) => m.enabled && m.api_type === 'chat')
                    .map((m) => (
                      <option key={m.id} value={m.id}>{m.display_name}</option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium mb-1">Short Description</label>
              <input
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                placeholder="What does this expert help with?"
                className="w-full px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[13.5px]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium mb-1">System Instructions</label>
              <textarea
                required
                rows={4}
                value={formInstr}
                onChange={(e) => setFormInstr(e.target.value)}
                placeholder="Describe tone, domain rules, and behavior..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[13.5px]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium"
              >
                Save Expert
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
