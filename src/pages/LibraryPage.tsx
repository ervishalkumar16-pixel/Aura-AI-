import {
  BookOpen,
  Download,
  Edit3,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Plus,
  Presentation,
  Search,
  Star,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { useAura } from '../context/AuraContext';
import type { LibraryItem } from '../types/aura';

const LIBRARY_TABS: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'favourites', label: 'Favourites' },
  { id: 'image', label: 'Images' },
  { id: 'file', label: 'Files' },
  { id: 'video', label: 'Videos' },
  { id: 'document', label: 'Documents' },
  { id: 'presentation', label: 'Presentations' },
  { id: 'website', label: 'Websites' },
];

export function LibraryPage() {
  const { library, refreshLibrary, apiFetch, toast, t } = useAura();
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'title'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [previewItem, setPreviewItem] = useState<LibraryItem | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState('');

  const handleUploadNew = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      toast('File must be under 6MB', 'error');
      return;
    }
    const isImg = file.type.startsWith('image/');
    const dataUrl = isImg
      ? await new Promise<string>((r) => {
          const fr = new FileReader();
          fr.onload = () => r(String(fr.result || ''));
          fr.readAsDataURL(file);
        })
      : '';
    const textContent = !isImg ? await file.text().catch(() => '') : '';

    await apiFetch('/api/library', {
      method: 'POST',
      body: JSON.stringify({
        type: isImg ? 'image' : /\.(pdf|doc|docx|txt|md)$/i.test(file.name) ? 'document' : 'file',
        title: file.name,
        previewUrl: dataUrl,
        content: { text: textContent.slice(0, 30000), size: file.size, mimeType: file.type },
      }),
    });
    await refreshLibrary();
    toast('Added to Library', 'success');
    e.target.value = '';
  };

  const filtered = library
    .filter((item) => {
      if (tab === 'favourites' && !item.favourite) return false;
      if (tab !== 'all' && tab !== 'favourites' && item.type !== tab) return false;
      if (search.trim() && !item.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) =>
      sortOrder === 'title'
        ? a.title.localeCompare(b.title)
        : new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );

  const iconForType = (type: string) => {
    switch (type) {
      case 'image':
        return ImageIcon;
      case 'video':
        return Video;
      case 'presentation':
        return Presentation;
      case 'website':
        return Globe;
      case 'document':
        return FileText;
      default:
        return BookOpen;
    }
  };

  const handleDownload = (item: LibraryItem) => {
    if (item.preview_url) {
      const a = document.createElement('a');
      a.href = item.preview_url;
      a.download = `${item.title}.png`;
      a.click();
      return;
    }
    const blob = new Blob([JSON.stringify(item.content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title.replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-8 py-6">
      <div className="max-w-[1120px] mx-auto space-y-6">
        {/* Top Header matching video 00:26 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[24px] font-semibold tracking-tight text-[#171717] dark:text-white">
            {t.studios.libraryTitle}
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-56">
              <Search className="w-4 h-4 text-[#888] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search library..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] text-[13px]"
              />
            </div>

            <label className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium cursor-pointer">
              <Plus className="w-4 h-4" /> New
              <input type="file" onChange={handleUploadNew} className="hidden" />
            </label>
          </div>
        </div>

        {/* Category Tabs + Sort + Grid/List */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEAEA] dark:border-[#262A34] pb-3">
          <div className="flex items-center gap-1 overflow-x-auto">
            {LIBRARY_TABS.map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setTab(tb.id)}
                className={`px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap ${
                  tab === tb.id ? 'bg-[#F1F1F2] dark:bg-[#20242D] text-[#171717] dark:text-white' : 'text-[#777]'
                }`}
              >
                {tb.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'title')}
              className="px-2.5 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[12.5px]"
            >
              <option value="newest">Newest</option>
              <option value="title">Title</option>
            </select>
            <div className="flex items-center p-0.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-[#F1F1F2] dark:bg-[#20242D]' : ''}`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-[#F1F1F2] dark:bg-[#20242D]' : ''}`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {filtered.length === 0 ? (
          <div className="py-28 text-center text-[13.5px] text-[#777]">
            Nothing here yet. Anything you upload or generate will appear in your library.
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4' : 'space-y-2'}>
            {filtered.map((item) => {
              const Icon = iconForType(item.type);
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    {item.preview_url && (
                      <img
                        src={item.preview_url}
                        alt={item.title}
                        className="w-full h-32 object-cover rounded-xl mb-3 border border-[#EAEAEA] dark:border-[#262A34]"
                      />
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Icon className="w-4 h-4 text-[#777] shrink-0" />
                        {renamingId === item.id ? (
                          <input
                            value={renameVal}
                            onChange={(e) => setRenameVal(e.target.value)}
                            onBlur={async () => {
                              await apiFetch(`/api/library/${item.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ title: renameVal }),
                              });
                              setRenamingId(null);
                              refreshLibrary();
                            }}
                            autoFocus
                            className="text-[13px] font-medium px-1.5 py-0.5 border border-[#347FE0] rounded bg-transparent w-full"
                          />
                        ) : (
                          <span className="text-[13.5px] font-medium truncate">{item.title}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/api/library/${item.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ favourite: !item.favourite }),
                          });
                          refreshLibrary();
                        }}
                        className={item.favourite ? 'text-[#E49A43]' : 'text-[#999]'}
                      >
                        <Star className={`w-4 h-4 ${item.favourite ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <div className="text-[11.5px] text-[#888] capitalize mt-1">
                      {item.type} · {new Date(item.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#EAEAEA] dark:border-[#262A34] text-[#666]">
                    <button type="button" onClick={() => setPreviewItem(item)} title="Preview" className="p-1 hover:text-[#171717]">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingId(item.id);
                        setRenameVal(item.title);
                      }}
                      title="Rename"
                      className="p-1 hover:text-[#171717]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => handleDownload(item)} title="Download" className="p-1 hover:text-[#171717]">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/library/${item.id}`, { method: 'DELETE' });
                        refreshLibrary();
                        toast('Deleted from Library', 'info');
                      }}
                      title="Delete"
                      className="p-1 text-[#DE5264]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-[680px] max-h-[85vh] flex flex-col rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EAEAEA] dark:border-[#262A34]">
              <span className="font-semibold text-[15px]">{previewItem.title}</span>
              <button type="button" onClick={() => setPreviewItem(null)} className="text-[#777]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto">
              {previewItem.preview_url ? (
                <img src={previewItem.preview_url} alt={previewItem.title} className="max-w-full rounded-xl mx-auto" />
              ) : (
                <pre className="text-[12.5px] font-mono whitespace-pre-wrap bg-[#F7F7F8] dark:bg-[#0F1115] p-4 rounded-xl">
                  {JSON.stringify(previewItem.content, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
