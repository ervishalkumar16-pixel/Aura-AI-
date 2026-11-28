import { BookOpen, Cpu, Folder, MessageSquare, Search, Users, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAura } from '../context/AuraContext';

interface SearchResults {
  conversations: Array<{ id: string; title: string; updated_at: string }>;
  projects: Array<{ id: string; name: string; updated_at: string }>;
  library: Array<{ id: string; title: string; type: string }>;
  models: Array<{ id: string; display_name: string; provider: string; enabled: number }>;
  customExperts: Array<{ id: string; name: string; category: string }>;
}

export function SearchModal() {
  const {
    searchModalOpen,
    setSearchModalOpen,
    conversations,
    apiFetch,
    navigate,
    setActiveConversationId,
    setActiveProjectId,
    setSelectedModelId,
  } = useAura();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResults | null>(null);

  useEffect(() => {
    if (!searchModalOpen) return;
    const timer = setTimeout(async () => {
      try {
        const data = await apiFetch<SearchResults>(`/api/search?q=${encodeURIComponent(query)}`);
        const q = query.trim().toLowerCase();
        const fsMatches = conversations
          .filter((c) => !c.archived && (!q || c.title.toLowerCase().includes(q)))
          .slice(0, 8)
          .map((c) => ({ id: c.id, title: c.title, updated_at: c.updated_at }));
        setResults({
          ...data,
          conversations: fsMatches.length > 0 ? fsMatches : data.conversations,
        });
      } catch {
        setResults(null);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [query, searchModalOpen, apiFetch, conversations]);

  if (!searchModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/45">
      <div className="w-full max-w-[600px] rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#EAEAEA] dark:border-[#262A34]">
          <Search className="w-4 h-4 text-[#777]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations, models, projects, library, experts..."
            className="flex-1 bg-transparent text-[14px] text-[#171717] dark:text-white focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchModalOpen(false)}
            className="p-1 rounded-lg text-[#777] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[400px] overflow-y-auto p-3 space-y-4">
          {results?.conversations && results.conversations.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-[#888]">Conversations</div>
              {results.conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setActiveConversationId(c.id);
                    navigate('newchat');
                    setSearchModalOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-[13.5px] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                >
                  <MessageSquare className="w-4 h-4 text-[#777]" />
                  <span className="truncate">{c.title}</span>
                </button>
              ))}
            </div>
          )}

          {results?.projects && results.projects.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-[#888]">Projects</div>
              {results.projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActiveProjectId(p.id);
                    navigate('projects');
                    setSearchModalOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-[13.5px] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                >
                  <Folder className="w-4 h-4 text-[#777]" />
                  <span className="truncate">{p.name}</span>
                </button>
              ))}
            </div>
          )}

          {results?.library && results.library.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-[#888]">Library</div>
              {results.library.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    navigate('library');
                    setSearchModalOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-[13.5px] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                >
                  <BookOpen className="w-4 h-4 text-[#777]" />
                  <span className="truncate flex-1">{l.title}</span>
                  <span className="text-[11px] text-[#888] capitalize">{l.type}</span>
                </button>
              ))}
            </div>
          )}

          {results?.models && results.models.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-[#888]">Models</div>
              {results.models.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    if (m.enabled) setSelectedModelId(m.id);
                    navigate('newchat');
                    setSearchModalOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-[13.5px] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                >
                  <Cpu className="w-4 h-4 text-[#777]" />
                  <span className="truncate flex-1">{m.display_name}</span>
                  <span className="text-[11px] text-[#888]">{m.provider}</span>
                </button>
              ))}
            </div>
          )}

          {results?.customExperts && results.customExperts.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-[#888]">My Experts</div>
              {results.customExperts.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => {
                    navigate('experts');
                    setSearchModalOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-[13.5px] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
                >
                  <Users className="w-4 h-4 text-[#777]" />
                  <span className="truncate">{e.name}</span>
                </button>
              ))}
            </div>
          )}

          {results &&
            results.conversations.length === 0 &&
            results.projects.length === 0 &&
            results.library.length === 0 &&
            results.models.length === 0 && (
              <div className="py-10 text-center text-[13px] text-[#777]">
                No matching items found.
              </div>
            )}
        </div>
      </div>
    </div>
  );
}
