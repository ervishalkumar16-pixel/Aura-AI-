import {
  Archive,
  ArchiveRestore,
  Check,
  Edit3,
  History as HistoryIcon,
  MessageSquarePlus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useAura } from '../context/AuraContext';
import { deleteFirestoreConversation, updateFirestoreConversation } from '../services/firestoreService';

export function HistoryPage() {
  const {
    firebaseUser,
    conversations,
    activeConversationId,
    setActiveConversationId,
    models,
    navigate,
    toast,
  } = useAura();

  const [tab, setTab] = useState<'all' | 'favourites' | 'archived'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const pageSize = 20;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations.filter((c) => {
      if (tab === 'favourites' && !c.favourite && c.pinned !== 1) return false;
      if (tab === 'archived' && !c.archived) return false;
      if (tab === 'all' && c.archived) return false;
      if (q && !c.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [conversations, tab, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const openChat = (id: string) => {
    setActiveConversationId(id);
    navigate('newchat');
  };

  const handleRename = async (id: string) => {
    if (!firebaseUser) return;
    try {
      await updateFirestoreConversation(firebaseUser.uid, id, { title: editTitle });
      setEditingId(null);
      toast('Conversation renamed', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Rename failed', 'error');
    }
  };

  const handleToggleFav = async (id: string, current: boolean) => {
    if (!firebaseUser) return;
    try {
      await updateFirestoreConversation(firebaseUser.uid, id, { favourite: !current });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleToggleArchive = async (id: string, current: boolean) => {
    if (!firebaseUser) return;
    try {
      await updateFirestoreConversation(firebaseUser.uid, id, { archived: !current });
      toast(current ? 'Conversation restored' : 'Conversation archived', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!firebaseUser) return;
    try {
      await deleteFirestoreConversation(firebaseUser.uid, id);
      if (activeConversationId === id) setActiveConversationId(null);
      toast('Conversation deleted', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-8 py-7 bg-white dark:bg-[#0F1115]">
      <div className="max-w-[920px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-semibold tracking-tight text-[#171717] dark:text-white flex items-center gap-2">
              <HistoryIcon className="w-5 h-5" /> Conversation History
            </h1>
            <p className="text-[13px] text-[#777] dark:text-[#9CA3AF] mt-0.5">
              Synced across your devices in real time via Cloud Firestore.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveConversationId(null);
              navigate('newchat');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-semibold hover:opacity-90"
          >
            <MessageSquarePlus className="w-4 h-4" /> New Chat
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Active' },
                { id: 'favourites', label: 'Favourites' },
                { id: 'archived', label: 'Archived' },
              ] as const
            ).map((tItem) => (
              <button
                key={tItem.id}
                type="button"
                onClick={() => {
                  setTab(tItem.id);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                  tab === tItem.id
                    ? 'bg-[#171717] text-white dark:bg-white dark:text-[#171717]'
                    : 'bg-[#F7F7F8] dark:bg-[#171A21] text-[#666] dark:text-[#9CA3AF]'
                }`}
              >
                {tItem.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-[280px]">
            <Search className="w-4 h-4 text-[#888] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search conversations..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] text-[13px]"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] divide-y divide-[#EAEAEA] dark:divide-[#262A34]">
          {visible.length === 0 ? (
            <div className="py-14 px-6 text-center space-y-2">
              <div className="text-[14px] font-medium text-[#171717] dark:text-white">No conversations found</div>
              <p className="text-[13px] text-[#777] dark:text-[#9CA3AF]">
                {tab === 'archived'
                  ? 'Archived chats will appear here.'
                  : 'Start a new conversation to save it automatically to your account.'}
              </p>
            </div>
          ) : (
            visible.map((c) => {
              const mdlName =
                models.find((m) => m.id === c.model_id || m.model_id === c.model_id)?.display_name ||
                (c.model_id === 'auto' ? 'Auto Mode' : c.model_id);
              const isFav = Boolean(c.favourite || c.pinned === 1);
              const isArch = Boolean(c.archived);

              return (
                <div
                  key={c.id}
                  onClick={() => editingId !== c.id && openChat(c.id)}
                  className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FAFAFB] dark:hover:bg-[#1C2029] cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    {editingId === c.id ? (
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          autoFocus
                          className="flex-1 px-2.5 py-1 rounded-lg border border-[#347FE0] bg-white dark:bg-[#0F1115] text-[13.5px]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRename(c.id)}
                          className="p-1.5 rounded-lg bg-[#16A36A] text-white"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="text-[14px] font-medium text-[#171717] dark:text-white truncate">
                          {c.title}
                        </div>
                        <div className="text-[12px] text-[#777] dark:text-[#9CA3AF] mt-0.5 flex items-center gap-2">
                          <span>{mdlName}</span>
                          <span>·</span>
                          <span>Updated {new Date(c.updated_at).toLocaleString()}</span>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => handleToggleFav(c.id, isFav)}
                      title={isFav ? 'Remove favourite' : 'Favourite'}
                      className={`p-2 rounded-lg hover:bg-[#F1F1F2] dark:hover:bg-[#20242D] ${
                        isFav ? 'text-[#EAB308]' : 'text-[#888]'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(c.id);
                        setEditTitle(c.title);
                      }}
                      title="Rename"
                      className="p-2 rounded-lg text-[#777] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleArchive(c.id, isArch)}
                      title={isArch ? 'Unarchive' : 'Archive'}
                      className="p-2 rounded-lg text-[#777] hover:bg-[#F1F1F2] dark:hover:bg-[#20242D]"
                    >
                      {isArch ? <ArchiveRestore className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      title="Delete"
                      className="p-2 rounded-lg text-[#DE5264] hover:bg-[#FFF1F2] dark:hover:bg-[#2A1519]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between text-[12.5px] text-[#777]">
            <span>
              Page {safePage} of {totalPages} ({filtered.length} chats)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
