import {
  Archive,
  ArrowLeft,
  FileText,
  FolderOpen,
  LayoutGrid,
  List,
  MessageSquarePlus,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAura } from '../context/AuraContext';
import type { ProjectFileItem, ProjectItem } from '../types/aura';

export function ProjectsPage() {
  const {
    projects,
    refreshProjects,
    activeProjectId,
    setActiveProjectId,
    setActiveConversationId,
    conversations,
    navigate,
    apiFetch,
    toast,
    t,
  } = useAura();

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'updated' | 'name'>('updated');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [createOpen, setCreateOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newInstr, setNewInstr] = useState('');
  const [newUseMem, setNewUseMem] = useState(true);

  const [projectFiles, setProjectFiles] = useState<ProjectFileItem[]>([]);

  const selectedProject: ProjectItem | undefined = projects.find((p) => p.id === activeProjectId);

  useEffect(() => {
    if (!activeProjectId) {
      setProjectFiles([]);
      return;
    }
    apiFetch<ProjectFileItem[]>(`/api/projects/${activeProjectId}/files`)
      .then(setProjectFiles)
      .catch(() => setProjectFiles([]));
  }, [activeProjectId, apiFetch]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const created = await apiFetch<ProjectItem>('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: newName.trim(),
          instructions: newInstr.trim(),
          useAccountMemory: newUseMem,
        }),
      });
      await refreshProjects();
      setCreateOpen(false);
      setNewName('');
      setNewInstr('');
      setActiveProjectId(created.id);
      toast('Project created', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to create project', 'error');
    }
  };

  const handleUploadProjectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedProject) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const textExtract = file.type.startsWith('text/') || /\.(md|txt|csv|json|ts|js|py)$/i.test(file.name)
      ? await file.text().catch(() => '')
      : '';
    try {
      await apiFetch(`/api/projects/${selectedProject.id}/files`, {
        method: 'POST',
        body: JSON.stringify({
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          sizeBytes: file.size,
          textExtract,
        }),
      });
      const files = await apiFetch<ProjectFileItem[]>(`/api/projects/${selectedProject.id}/files`);
      setProjectFiles(files);
      toast('File added to project', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'File upload failed', 'error');
    }
    e.target.value = '';
  };

  const visibleProjects = projects
    .filter((p) => p.archived === 0 && p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) =>
      sortBy === 'name'
        ? a.name.localeCompare(b.name)
        : new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );

  // Selected Project Workspace
  if (selectedProject) {
    const projectChats = conversations.filter((c) => c.project_id === selectedProject.id);
    return (
      <div className="h-full overflow-y-auto px-4 sm:px-8 py-6">
        <div className="max-w-[960px] mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveProjectId(null)}
                className="flex items-center gap-1 text-[13px] text-[#666] hover:text-[#171717]"
              >
                <ArrowLeft className="w-4 h-4" /> All Projects
              </button>
              <h1 className="text-[22px] font-semibold">{selectedProject.name}</h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveConversationId(null);
                  navigate('newchat');
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium"
              >
                <MessageSquarePlus className="w-4 h-4" /> New Project Chat
              </button>
              <button
                type="button"
                onClick={async () => {
                  await apiFetch(`/api/projects/${selectedProject.id}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ archived: true }),
                  });
                  setActiveProjectId(null);
                  refreshProjects();
                  toast('Project archived', 'info');
                }}
                title="Archive project"
                className="p-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[#666]"
              >
                <Archive className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await apiFetch(`/api/projects/${selectedProject.id}`, { method: 'DELETE' });
                  setActiveProjectId(null);
                  refreshProjects();
                  toast('Project deleted', 'info');
                }}
                title="Delete project"
                className="p-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[#DE5264]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Project Instructions */}
            <div className="p-5 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] space-y-3">
              <div className="text-[14px] font-semibold">Project Instructions</div>
              <textarea
                rows={4}
                defaultValue={selectedProject.instructions}
                onBlur={async (e) => {
                  await apiFetch(`/api/projects/${selectedProject.id}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ instructions: e.target.value }),
                  });
                  refreshProjects();
                }}
                placeholder="Add goals, context, tone..."
                className="w-full p-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#0F1115] text-[13px]"
              />
              <label className="flex items-center justify-between text-[12.5px] text-[#666] pt-1">
                <span>Use account memory in this project</span>
                <input
                  type="checkbox"
                  checked={selectedProject.use_account_memory === 1}
                  onChange={async (e) => {
                    await apiFetch(`/api/projects/${selectedProject.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ useAccountMemory: e.target.checked }),
                    });
                    refreshProjects();
                  }}
                />
              </label>
            </div>

            {/* Project Files */}
            <div className="p-5 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold">Project Files ({projectFiles.length})</span>
                <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12px] font-medium cursor-pointer hover:bg-[#F7F7F8]">
                  <Upload className="w-3.5 h-3.5" /> Upload
                  <input type="file" onChange={handleUploadProjectFile} className="hidden" />
                </label>
              </div>
              {projectFiles.length === 0 ? (
                <div className="py-6 text-center text-[12.5px] text-[#777]">No files uploaded yet.</div>
              ) : (
                <div className="space-y-1.5">
                  {projectFiles.map((f) => (
                    <div key={f.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F7F7F8] dark:bg-[#20242D] text-[12.5px]">
                      <span className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-[#777]" />
                        {f.name}
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/api/projects/${selectedProject.id}/files/${f.id}`, { method: 'DELETE' });
                          setProjectFiles((prev) => prev.filter((x) => x.id !== f.id));
                        }}
                        className="text-[#DE5264]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Project Conversations */}
          <div className="space-y-2">
            <h3 className="text-[14px] font-semibold">Project Conversations ({projectChats.length})</h3>
            {projectChats.length === 0 ? (
              <div className="p-6 text-center rounded-xl border border-dashed border-[#EAEAEA] dark:border-[#262A34] text-[13px] text-[#777]">
                No chats in this project yet. Start one with “New Project Chat”.
              </div>
            ) : (
              <div className="space-y-2">
                {projectChats.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setActiveConversationId(c.id);
                      navigate('newchat');
                    }}
                    className="w-full p-3.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] flex items-center justify-between hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] text-left"
                  >
                    <span className="text-[13.5px] font-medium">{c.title}</span>
                    <span className="text-[12px] text-[#777]">{new Date(c.updated_at).toLocaleDateString()}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-8 py-6">
      <div className="max-w-[1100px] mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[24px] font-semibold tracking-tight text-[#171717] dark:text-white">
            {t.studios.projectsTitle}
          </h1>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium"
          >
            <Plus className="w-4 h-4" /> New Project
          </button>
        </div>

        {/* Search + Sort + Grid/List matching video 00:25 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-[420px]">
            <Search className="w-4 h-4 text-[#888] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#171A21] text-[13px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'updated' | 'name')}
              className="px-3 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] text-[12.5px]"
            >
              <option value="updated">Sort by: Last Updated</option>
              <option value="name">Sort by: Name</option>
            </select>

            <div className="flex items-center p-1 rounded-xl border border-[#EAEAEA] dark:border-[#262A34]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-[#F1F1F2] dark:bg-[#20242D]' : ''}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-[#F1F1F2] dark:bg-[#20242D]' : ''}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Empty State matching video 00:25 */}
        {visibleProjects.length === 0 ? (
          <div className="py-24 flex flex-col items-center text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#F7F7F8] dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] flex items-center justify-center">
              <FolderOpen className="w-6 h-6 text-[#666]" />
            </div>
            <h2 className="text-[18px] font-semibold">Looking to start a project?</h2>
            <p className="text-[13.5px] text-[#777] max-w-[380px]">
              Upload materials, set custom instructions and organize conversations in one space.
            </p>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="mt-2 px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium"
            >
              + New Project
            </button>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-2.5'}>
            {visibleProjects.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveProjectId(p.id)}
                className="w-full p-5 rounded-2xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#171A21] hover:bg-[#FAFAFB] dark:hover:bg-[#1B1F27] text-left transition-colors"
              >
                <div className="text-[15px] font-semibold text-[#171717] dark:text-white">{p.name}</div>
                <p className="mt-1 text-[12.5px] text-[#777] line-clamp-2">
                  {p.instructions || 'No custom instructions yet'}
                </p>
                <div className="mt-3 text-[11.5px] text-[#888]">
                  Updated {new Date(p.updated_at).toLocaleDateString()}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Create Project Modal matching video 00:24 */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
          <form
            onSubmit={handleCreateProject}
            className="w-full max-w-[480px] rounded-2xl bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-[17px] font-semibold">Create a project</h3>
                <p className="text-[12.5px] text-[#777] mt-0.5">
                  Keep chats, files, and instructions together in one workspace.
                </p>
              </div>
              <button type="button" onClick={() => setCreateOpen(false)} className="text-[#777]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium mb-1">What are you working on?</label>
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Name your project"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[13.5px]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium mb-1">Project instructions</label>
              <textarea
                rows={3}
                value={newInstr}
                onChange={(e) => setNewInstr(e.target.value)}
                placeholder="Add goals, context, tone or anything AI should know..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-transparent text-[13.5px]"
              />
            </div>

            <div className="flex items-center justify-between py-2 px-3 rounded-xl bg-[#F7F7F8] dark:bg-[#20242D]">
              <div className="pr-3">
                <div className="text-[13px] font-medium">Use account memory in this project</div>
                <div className="text-[11.5px] text-[#777]">
                  Share your saved memory context with conversations inside this project.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNewUseMem((v) => !v)}
                className={`w-10 h-5.5 rounded-full p-0.5 transition-colors shrink-0 ${
                  newUseMem ? 'bg-[#16A36A]' : 'bg-[#D1D5DB]'
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                    newUseMem ? 'translate-x-4.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] text-[13px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-medium"
              >
                Create project
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
