import { ArrowUp, Clock, Info, Mic, Monitor, Plus, Ratio, Volume2, VolumeX } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { StudioCollageBanner } from '../components/StudioCollageBanner';
import { useAura } from '../context/AuraContext';

export function VideoStudioPage() {
  const { setModelModalOpen, setPricingModalOpen, apiFetch, toast, t } = useAura();

  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('Auto');
  const [duration, setDuration] = useState('5s');
  const [resolution, setResolution] = useState('480p');
  const [audioOn, setAudioOn] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [jobs, setJobs] = useState<
    Array<{ id: string; prompt: string; status: string; error_message: string; created_at: string }>
  >([]);

  useEffect(() => {
    apiFetch<typeof jobs>('/api/media/jobs?kind=video').then(setJobs).catch(() => {});
  }, [apiFetch]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast('Describe your video first', 'info');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/api/videos/generate', {
        method: 'POST',
        body: JSON.stringify({ prompt, aspectRatio, duration, resolution, audio: audioOn }),
      });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Paid plan required for video generation', 'info');
      setPricingModalOpen(true);
      apiFetch<typeof jobs>('/api/media/jobs?kind=video').then(setJobs).catch(() => {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-white dark:bg-[#0F1115]">
      <StudioCollageBanner variant="video" />

      <div className="max-w-[980px] mx-auto px-4 sm:px-6 -mt-6 relative z-10 pb-14 space-y-6">
        <div className="text-center">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#171717] dark:text-white">
            {t.studios.videoTitle}
          </h1>
          <p className="text-[14px] text-[#777] dark:text-[#9CA3AF] mt-1">{t.studios.videoSubtitle}</p>
        </div>

        {/* Video Composer matching video 00:10 & 00:46 */}
        <div className="max-w-[700px] mx-auto rounded-[24px] bg-white dark:bg-[#171A21] border border-[#E5E7EB] dark:border-[#262A34] shadow-[0_6px_28px_rgba(0,0,0,0.05)] p-4">
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your video..."
            className="w-full resize-none bg-transparent text-[14.5px] text-[#171717] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                title="Add reference image/video"
                onClick={() => toast('Reference media attachment supported once paid video provider is enabled.', 'info')}
                className="w-8 h-8 rounded-full border border-[#EAEAEA] dark:border-[#262A34] flex items-center justify-center text-[#555] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
              >
                <Plus className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1 px-2 py-1 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12px]">
                <Ratio className="w-3.5 h-3.5 text-[#777]" />
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                  className="bg-transparent focus:outline-none"
                >
                  <option value="Auto">Auto</option>
                  <option value="16:9">16:9</option>
                  <option value="9:16">9:16</option>
                  <option value="1:1">1:1</option>
                </select>
              </div>

              <div className="flex items-center gap-1 px-2 py-1 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12px]">
                <Clock className="w-3.5 h-3.5 text-[#777]" />
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="bg-transparent focus:outline-none"
                >
                  <option value="5s">5s</option>
                  <option value="8s">8s</option>
                  <option value="10s">10s</option>
                  <option value="15s">15s</option>
                  <option value="20s">20s</option>
                </select>
              </div>

              <div className="flex items-center gap-1 px-2 py-1 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12px]">
                <Monitor className="w-3.5 h-3.5 text-[#777]" />
                <select
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  className="bg-transparent focus:outline-none"
                >
                  <option value="480p">480p</option>
                  <option value="720p">720p</option>
                  <option value="1080p">1080p</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setAudioOn((v) => !v)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12px]"
              >
                {audioOn ? <Volume2 className="w-3.5 h-3.5 text-[#16A36A]" /> : <VolumeX className="w-3.5 h-3.5 text-[#777]" />}
                <span>{audioOn ? 'On' : 'Off'}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setModelModalOpen(true)}
                className="px-3 py-1.5 rounded-full text-[13px] font-medium text-[#444] dark:text-[#D1D5DB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
              >
                Auto ▾
              </button>
              <button
                type="button"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#666] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
              >
                <Mic className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleGenerate}
                className="w-8 h-8 rounded-full bg-[#171717] dark:bg-white text-white dark:text-[#171717] flex items-center justify-center disabled:opacity-40"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Paid Feature Notice matching video 00:10 */}
        <div className="max-w-[700px] mx-auto flex justify-center">
          <button
            type="button"
            onClick={() => setPricingModalOpen(true)}
            className="flex items-center gap-2 text-[12.5px] text-[#777] dark:text-[#9CA3AF] hover:text-[#171717] dark:hover:text-white transition-colors"
          >
            <Info className="w-3.5 h-3.5" />
            <span>{t.studios.videoPaidNotice}</span>
          </button>
        </div>

        {/* Job History */}
        {jobs.length > 0 && (
          <div className="max-w-[700px] mx-auto pt-4 space-y-2">
            <h3 className="text-[14px] font-semibold">Recent Video Requests</h3>
            {jobs.map((j) => (
              <div
                key={j.id}
                className="p-3 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] flex items-center justify-between gap-3 text-[12.5px]"
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{j.prompt}</div>
                  <div className="text-[#777] text-[11.5px] mt-0.5">{j.error_message}</div>
                </div>
                <span className="text-[11px] font-medium text-[#D97706] shrink-0">Upgrade Required</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
