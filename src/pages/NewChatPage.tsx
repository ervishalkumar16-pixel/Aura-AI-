import {
  Archive,
  ArrowUp,
  Check,
  Columns,
  Edit3,
  FileText,
  Globe,
  History,
  Image as ImageIcon,
  Mail,
  Mic,
  MicOff,
  Paperclip,
  Plus,
  Presentation,
  RotateCcw,
  Square,
  Star,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import firestoreRulesText from '../../firestore.rules?raw';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { ProviderLogo } from '../components/ProviderLogo';
import { useAura } from '../context/AuraContext';
import {
  createFirestoreConversation,
  deleteFirestoreConversation,
  deleteFirestoreMessagesAfter,
  recordFirestoreUsage,
  saveFirestoreMessage,
  subscribeMessages,
  updateFirestoreConversation,
  updateFirestoreMessageFeedback,
} from '../services/firestoreService';
import type { ChatAttachment, ChatMessage, UsageSummary } from '../types/aura';

const CYCLING_PLACEHOLDERS = [
  'Help me decide between two job offers',
  'Explain inflation in simple terms',
  'Create a 30-day plan to learn Python',
  'Summarize this PDF into key actions',
];

export function NewChatPage() {
  const {
    firebaseUser,
    user,
    settings,
    usage,
    setUsage,
    models,
    selectedModelId,
    setModelModalOpen,
    activeConversationId,
    setActiveConversationId,
    activeProjectId,
    activeExpert,
    setActiveExpert,
    draftPrompt,
    setDraftPrompt,
    conversations,
    refreshAll,
    getAuthHeaders,
    firestorePermissionError,
    setFirestorePermissionError,
    retryFirestoreSetup,
    navigate,
    toast,
    t,
  } = useAura();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [streamingMeta, setStreamingMeta] = useState<{
    modelId: string;
    displayName: string;
    provider: string;
    providerKey: string;
    routingReason?: string;
  } | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [renamingConvId, setRenamingConvId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [recording, setRecording] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [verifyBannerDismissed, setVerifyBannerDismissed] = useState(false);
  const [quotaBlocked, setQuotaBlocked] = useState<{ code: string; message: string } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<unknown>(null);

  useEffect(() => {
    if (draftPrompt) {
      setInput(draftPrompt);
      setDraftPrompt('');
    }
  }, [draftPrompt, setDraftPrompt]);

  useEffect(() => {
    const timer = setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % CYCLING_PLACEHOLDERS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!activeConversationId || !firebaseUser?.uid) {
      setMessages([]);
      return;
    }
    const unsub = subscribeMessages(firebaseUser.uid, activeConversationId, (rows) => {
      setMessages(rows);
    });
    return () => unsub();
  }, [activeConversationId, firebaseUser?.uid]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  const selectedModel = models.find((m) => m.id === selectedModelId || m.model_id === selectedModelId);

  const isQuotaExhausted = Boolean(
    quotaBlocked ||
      (usage &&
        ((usage.planId === 'free' && usage.messageLimit !== null && usage.messagesUsed >= usage.messageLimit) ||
          (usage.messageLimit !== null && usage.messageLimit > 0 && usage.messagesUsed >= usage.messageLimit) ||
          (usage.tokenLimit !== null && usage.tokenLimit > 0 && usage.tokensUsed >= usage.tokenLimit)))
  );

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      if (file.size > 8 * 1024 * 1024) {
        toast(`${file.name} exceeds 8MB limit`, 'error');
        continue;
      }
      if (file.type.startsWith('image/')) {
        const dataUrl = await new Promise<string>((resolve) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ''));
          r.readAsDataURL(file);
        });
        const base64 = dataUrl.split(',')[1] || '';
        setAttachments((prev) => [
          ...prev,
          { name: file.name, mimeType: file.type, dataBase64: base64, previewUrl: dataUrl },
        ]);
      } else {
        const text = await file.text().catch(() => '');
        setAttachments((prev) => [
          ...prev,
          {
            name: file.name,
            mimeType: file.type || 'text/plain',
            textContent: text || `[Binary document: ${file.name}, ${file.size} bytes]`,
          },
        ]);
      }
    }
    e.target.value = '';
  };

  const toggleVoiceInput = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      toast('Speech recognition is not supported in this browser.', 'info');
      return;
    }

    if (recording && recognitionRef.current) {
      (recognitionRef.current as { stop: () => void }).stop();
      setRecording(false);
      return;
    }

    const rec = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    const langMap: Record<string, string> = { en: 'en-US', hi: 'hi-IN', bn: 'bn-IN', ne: 'ne-NP' };
    rec.lang = langMap[settings?.language || 'en'] || 'en-US';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setRecording(false);
    rec.onend = () => setRecording(false);
    recognitionRef.current = rec;
    setRecording(true);
    rec.start();
  };

  const speakText = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/[#`*]/g, ''));
    const voices = window.speechSynthesis.getVoices();
    const pref = settings?.read_aloud_voice || 'female';
    const match = voices.find((v) =>
      pref === 'male' ? /male|david|alex|daniel/i.test(v.name) : /female|samantha|victoria|karen|zira/i.test(v.name)
    );
    if (match) utter.voice = match;
    window.speechSynthesis.speak(utter);
  };

  const sendMessage = async (
    promptText: string,
    opts?: { regenerateFromMessageId?: string; editMessageId?: string }
  ) => {
    const trimmed = promptText.trim();
    if (!trimmed || streaming || !firebaseUser) return;
    if (isQuotaExhausted && !opts?.regenerateFromMessageId) {
      return;
    }

    const uid = firebaseUser.uid;
    const currentAttachments = [...attachments];
    const targetConvId =
      activeConversationId || `conv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const isNewConv = !activeConversationId;
    const clientRequestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    let priorHistory = messages.map((m) => ({ role: m.role, content: m.content }));

    if (opts?.editMessageId) {
      const targetMsg = messages.find((m) => m.id === opts.editMessageId);
      if (targetMsg) {
        const idx = messages.findIndex((m) => m.id === opts.editMessageId);
        priorHistory = messages.slice(0, idx).map((m) => ({ role: m.role, content: m.content }));
        await deleteFirestoreMessagesAfter(uid, targetConvId, targetMsg.created_at);
      }
    } else if (opts?.regenerateFromMessageId) {
      const targetMsg = messages.find((m) => m.id === opts.regenerateFromMessageId);
      if (targetMsg) {
        const idx = messages.findIndex((m) => m.id === opts.regenerateFromMessageId);
        priorHistory = messages.slice(0, Math.max(0, idx - 1)).map((m) => ({ role: m.role, content: m.content }));
        await deleteFirestoreMessagesAfter(uid, targetConvId, targetMsg.created_at);
      }
    } else {
      setInput('');
      setAttachments([]);
    }

    setStreaming(true);
    setStreamingText('');
    setStreamingMeta(null);

    try {
      const controller = new AbortController();
      abortRef.current = controller;

      const authHeaders = await getAuthHeaders();
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        credentials: 'include',
        signal: controller.signal,
        body: JSON.stringify({
          conversationId: targetConvId,
          requestId: clientRequestId,
          message: trimmed,
          modelSelection: selectedModelId,
          projectId: activeProjectId || undefined,
          expertId: activeExpert?.id || undefined,
          expertInstructions: activeExpert?.instructions || undefined,
          attachments: currentAttachments,
          history: priorHistory.slice(-20),
          regenerateFromMessageId: opts?.regenerateFromMessageId,
          editMessageId: opts?.editMessageId,
        }),
      });

      if (!response.ok) {
        const errPayload = (await response.json().catch(() => ({}))) as {
          code?: string;
          error?: string;
          usage?: UsageSummary;
        };
        if (response.status === 402) {
          if (errPayload.usage) setUsage(errPayload.usage);
          setQuotaBlocked({
            code: errPayload.code || 'FREE_LIMIT_REACHED',
            message: errPayload.error || "You've used all 15 free messages.",
          });
          if (!opts?.editMessageId && !opts?.regenerateFromMessageId && !input.trim()) {
            setInput(trimmed);
          }
          return;
        }
        throw new Error(errPayload.error || 'Failed to stream response');
      }

      if (isNewConv) {
        const title = trimmed.slice(0, 56) + (trimmed.length > 56 ? '...' : '');
        await createFirestoreConversation(uid, {
          conversationId: targetConvId,
          title,
          selectedModel: selectedModelId,
          projectId: activeProjectId,
          expertId: activeExpert?.id,
        });
        setActiveConversationId(targetConvId);
      }

      if (!opts?.regenerateFromMessageId) {
        const userMsgId = `msg_${Date.now()}_u_${Math.random().toString(36).slice(2, 6)}`;
        await saveFirestoreMessage(uid, targetConvId, {
          messageId: userMsgId,
          role: 'user',
          content: trimmed,
          attachments: currentAttachments,
        });
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulatedText = '';
      let activeModelId = selectedModelId;
      let activeProvider = 'Google';
      let doneMeta: {
        messageId?: string;
        requestId?: string;
        tokensIn?: number | null;
        tokensOut?: number | null;
        totalTokens?: number | null;
        usageReported?: boolean;
        messageCounted?: boolean;
        latencyMs?: number;
        usage?: UsageSummary;
      } = {};

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const rawEvent of events) {
            const lines = rawEvent.split('\n');
            const eventLine = lines.find((l) => l.startsWith('event:'));
            const dataLine = lines.find((l) => l.startsWith('data:'));
            if (!eventLine || !dataLine) continue;
            const eventName = eventLine.slice(6).trim();
            const payload = JSON.parse(dataLine.slice(5).trim());

            if (eventName === 'meta') {
              activeModelId = payload.model.modelId || payload.model.id;
              activeProvider = payload.model.provider || 'Google';
              setStreamingMeta({
                modelId: activeModelId,
                displayName: payload.model.displayName,
                provider: activeProvider,
                providerKey: payload.model.providerKey,
                routingReason: payload.routing?.reason,
              });
            } else if (eventName === 'token') {
              accumulatedText += payload.text || '';
              setStreamingText(accumulatedText);
            } else if (eventName === 'error') {
              toast(payload.error || 'Model error', 'error');
            } else if (eventName === 'done') {
              doneMeta = {
                messageId: payload.messageId,
                requestId: payload.requestId,
                tokensIn: payload.tokensIn ?? null,
                tokensOut: payload.tokensOut ?? null,
                totalTokens: payload.totalTokens ?? null,
                usageReported: Boolean(payload.usageReported),
                messageCounted: Boolean(payload.messageCounted),
                latencyMs: payload.latencyMs,
                usage: payload.usage,
              };
            }
          }
        }
      }

      if (accumulatedText.trim().length > 0) {
        const assistantMsgId =
          doneMeta.messageId || `msg_${Date.now()}_a_${Math.random().toString(36).slice(2, 6)}`;
        await saveFirestoreMessage(uid, targetConvId, {
          messageId: assistantMsgId,
          role: 'assistant',
          content: accumulatedText,
          model: activeModelId,
          provider: activeProvider,
          usage: {
            tokensIn: doneMeta.tokensIn ?? null,
            tokensOut: doneMeta.tokensOut ?? null,
            latencyMs: doneMeta.latencyMs,
            usageReported: doneMeta.usageReported,
          },
        });

        await recordFirestoreUsage(uid, {
          usageId: `use_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          requestId: doneMeta.requestId || clientRequestId,
          model: activeModelId,
          provider: activeProvider,
          inputTokens: doneMeta.tokensIn ?? null,
          outputTokens: doneMeta.tokensOut ?? null,
          totalTokens: doneMeta.totalTokens ?? null,
          usageReported: Boolean(doneMeta.usageReported),
          messageCounted: Boolean(doneMeta.messageCounted),
          freeMessagesUsed: doneMeta.usage?.freeMessagesUsed,
          tokensUsed: doneMeta.usage?.tokensUsed,
          tokensRemaining: doneMeta.usage?.tokensRemaining ?? null,
        }).catch(() => {});
      }

      if (doneMeta.usage) {
        setUsage(doneMeta.usage);
      } else {
        await refreshAll();
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        if (!opts?.editMessageId && !opts?.regenerateFromMessageId && !input.trim()) {
          setInput(trimmed);
        }
        let msg = err instanceof Error ? err.message : 'Chat error';
        if (msg.includes('Missing or insufficient permissions') || msg.includes('permission-denied')) {
          setFirestorePermissionError(true);
          msg = 'Firestore permission denied — publish firestore.rules in Firebase Console for aura-ai-b4879.';
        }
        toast(msg, 'error');
      }
    } finally {
      setStreaming(false);
      setStreamingText('');
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  const firstName = (user?.name || firebaseUser?.displayName || 'there').split(' ')[0];
  const isEmptyState = messages.length === 0 && !streaming;

  const filteredConvs = conversations.filter(
    (c) => !c.archived && c.title.toLowerCase().includes(historySearch.trim().toLowerCase())
  );

  const isFreePlan = (usage?.planId || 'free') === 'free';
  const freeLeft = usage?.messagesRemaining ?? Math.max(0, (usage?.freeMessagesAllowed ?? 15) - (usage?.freeMessagesUsed ?? 0));

  const composerBox = isQuotaExhausted ? (
    <div className="w-full max-w-[700px] mx-auto rounded-[24px] bg-[#FAFAFB] dark:bg-[#171A21] border border-[#E5E7EB] dark:border-[#262A34] shadow-[0_6px_28px_rgba(0,0,0,0.05)] p-5 sm:p-6 space-y-4">
      <div className="space-y-1">
        <div className="text-[16px] font-semibold text-[#171717] dark:text-white">
          {isFreePlan
            ? `You've used all ${usage?.messageLimit ?? usage?.freeMessagesAllowed ?? 15} free messages.`
            : quotaBlocked?.message || 'Your current plan usage limit has been reached.'}
        </div>
        <p className="text-[13.5px] text-[#555] dark:text-[#9CA3AF]">
          Choose a plan to continue using AURA AI.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => navigate('pricing')}
          className="px-4 py-2 rounded-xl bg-[#171717] dark:bg-white text-white dark:text-[#171717] text-[13px] font-semibold hover:opacity-90 transition-opacity"
        >
          View Plans
        </button>
        <button
          type="button"
          onClick={() => navigate('pricing', { hash: '#compare' })}
          className="px-4 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#0F1115] text-[13px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
        >
          Compare Plans
        </button>
        <button
          type="button"
          onClick={() => navigate('subscription')}
          className="px-4 py-2 rounded-xl border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#0F1115] text-[13px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
        >
          Manage Subscription
        </button>
      </div>
    </div>
  ) : (
    <div className="w-full max-w-[700px] mx-auto rounded-[24px] bg-white dark:bg-[#171A21] border border-[#E5E7EB] dark:border-[#262A34] shadow-[0_6px_28px_rgba(0,0,0,0.05)] p-3.5 sm:p-4 transition-shadow focus-within:border-[#CBD5E1] dark:focus-within:border-[#3B4252]">
      {activeExpert && (
        <div className="mb-2 flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#F7F7F8] dark:bg-[#20242D] text-[12px]">
          <span>
            Active Expert: <strong>{activeExpert.name}</strong>
          </span>
          <button type="button" onClick={() => setActiveExpert(null)} className="text-[#777] hover:text-[#171717]">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {attachments.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-2">
          {attachments.map((att, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#F7F7F8] dark:bg-[#20242D] border border-[#EAEAEA] dark:border-[#262A34] text-[12px]"
            >
              {att.previewUrl ? (
                <img src={att.previewUrl} alt={att.name} className="w-6 h-6 rounded object-cover" />
              ) : (
                <FileText className="w-4 h-4 text-[#777]" />
              )}
              <span className="max-w-[140px] truncate">{att.name}</span>
              <button
                type="button"
                onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                className="text-[#888] hover:text-[#DE5264]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <textarea
        rows={isEmptyState ? 2 : 1}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && settings?.enter_to_send !== 0) {
            e.preventDefault();
            sendMessage(input);
          }
        }}
        placeholder={isEmptyState ? CYCLING_PLACEHOLDERS[placeholderIdx] : t.chat.placeholder}
        className="w-full resize-none bg-transparent text-[14.5px] text-[#171717] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none px-1.5 py-1"
      />

      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <label
            title="Attach image or document"
            className="w-8 h-8 rounded-full border border-[#EAEAEA] dark:border-[#262A34] flex items-center justify-center text-[#555] dark:text-[#9CA3AF] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" />
            <input
              type="file"
              multiple
              accept="image/*,.pdf,.txt,.md,.csv,.json,.docx,.xlsx,.ts,.tsx,.js,.py"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setModelModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] text-[13px] font-medium text-[#444] dark:text-[#D1D5DB] transition-colors whitespace-nowrap"
          >
            {selectedModelId === 'auto' || !selectedModel ? (
              <span>{t.chat.auto}</span>
            ) : (
              <>
                <ProviderLogo providerKey={selectedModel.provider_key} size={15} />
                <span className="max-w-[140px] truncate">{selectedModel.display_name}</span>
              </>
            )}
            <span className="text-[10px] opacity-60">▾</span>
          </button>

          <button
            type="button"
            onClick={toggleVoiceInput}
            title={recording ? 'Stop recording' : 'Voice input'}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
              recording
                ? 'bg-[#DE5264]/15 text-[#DE5264]'
                : 'text-[#666] dark:text-[#9CA3AF] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]'
            }`}
          >
            {recording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {streaming ? (
            <button
              type="button"
              onClick={handleStop}
              title="Stop generation"
              className="w-8 h-8 rounded-full bg-[#171717] dark:bg-white text-white dark:text-[#171717] flex items-center justify-center"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => sendMessage(input)}
              disabled={!input.trim()}
              title="Send message"
              className="w-8 h-8 rounded-full bg-[#171717] dark:bg-white text-white dark:text-[#171717] flex items-center justify-center disabled:opacity-30 hover:opacity-90 transition-opacity"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      <div className="flex-1 flex flex-col h-full min-w-0 relative">
        {firebaseUser && !firebaseUser.emailVerified && !verifyBannerDismissed && (
          <div className="bg-[#FFFBEB] dark:bg-[#261E0B] border-b border-[#FDE68A] dark:border-[#4D3B12] px-4 py-2 flex items-center justify-between gap-3 text-[12.5px]">
            <div className="flex items-center gap-2 text-[#92400E] dark:text-[#FCD34D]">
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>Please verify your email address ({firebaseUser.email}) to secure your account.</span>
              <button
                type="button"
                onClick={() => navigate('verify-email')}
                className="font-semibold underline ml-1"
              >
                Verify now
              </button>
            </div>
            <button
              type="button"
              onClick={() => setVerifyBannerDismissed(true)}
              className="text-[#92400E] dark:text-[#FCD34D] p-0.5"
              title="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {firestorePermissionError && (
          <div className="bg-[#FFF1F2] dark:bg-[#2A1519] border-b border-[#FECDD3] dark:border-[#5C232D] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
            <div className="text-[#9F1239] dark:text-[#FDA4AF]">
              <strong>Firestore Rules Required (`aura-ai-b4879`):</strong> Publish the project&apos;s{' '}
              <code>firestore.rules</code> in Firebase Console to save your profile and chat history.
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(firestoreRulesText);
                  toast('firestore.rules copied! Paste & Publish in Firebase Console.', 'success');
                }}
                className="px-2.5 py-1 rounded-lg bg-[#9F1239] text-white text-[12px] font-medium hover:opacity-90"
              >
                Copy Rules
              </button>
              <a
                href="https://console.firebase.google.com/project/aura-ai-b4879/firestore/databases/-default-/rules"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg border border-[#FDA4AF] text-[#9F1239] dark:text-[#FDA4AF] text-[12px] font-medium hover:bg-white/50 dark:hover:bg-black/20"
              >
                Open Firebase Rules
              </a>
              <button
                type="button"
                onClick={() => retryFirestoreSetup()}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] text-[#171717] dark:text-white text-[12px] font-medium"
              >
                Retry Sync
              </button>
            </div>
          </div>
        )}

        {/* Top subtle controls */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 shrink-0 z-10">
          <div className="flex items-center gap-2">
            {activeConversationId && (
              <button
                type="button"
                onClick={() => {
                  setActiveConversationId(null);
                  setMessages([]);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
              >
                <Plus className="w-3.5 h-3.5" /> New Chat
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isFreePlan && (
              <button
                type="button"
                onClick={() => navigate('subscription')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12px] font-medium text-[#555] dark:text-[#D1D5DB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] tabular-nums"
              >
                <span>
                  {freeLeft} of {usage?.messageLimit ?? 15} free left
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('history')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium text-[#555] dark:text-[#D1D5DB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <History className="w-3.5 h-3.5" />
              <span>All History</span>
            </button>
            <button
              type="button"
              onClick={() => setHistoryOpen((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] text-[12.5px] font-medium text-[#555] dark:text-[#D1D5DB] hover:bg-[#F7F7F8] dark:hover:bg-[#20242D]"
            >
              <History className="w-3.5 h-3.5" />
              <span>Chats ({filteredConvs.length})</span>
            </button>
          </div>
        </div>

        {isEmptyState ? (
          <div className="flex-1 flex flex-col items-center justify-center px-4 pb-12 aura-ambient-halo">
            <h1 className="text-center text-[24px] sm:text-[30px] font-medium tracking-tight text-[#171717] dark:text-white mb-7">
              Hi {firstName}, {t.chat.greeting}
            </h1>

            {composerBox}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {[
                { label: t.chat.websites, icon: Globe, page: 'websites' as const },
                { label: t.chat.videos, icon: Video, page: 'videostudio' as const },
                { label: t.chat.slides, icon: Presentation, page: 'slides' as const },
                { label: t.chat.images, icon: ImageIcon, page: 'imagestudio' as const },
                { label: t.chat.compare, icon: Columns, page: 'compare' as const },
              ].map((qa) => {
                const Icon = qa.icon;
                return (
                  <button
                    key={qa.label}
                    type="button"
                    onClick={() => navigate(qa.page)}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-[#171A21] border border-[#EAEAEA] dark:border-[#262A34] text-[13px] font-medium text-[#374151] dark:text-[#E5E7EB] shadow-2xs hover:bg-[#F7F7F8] dark:hover:bg-[#20242D] transition-colors whitespace-nowrap"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#666] dark:text-[#9CA3AF]" />
                    <span>{qa.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
              <div className="max-w-[740px] mx-auto space-y-6">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    {msg.role === 'user' ? (
                      <div className="max-w-[85%] rounded-2xl px-4 py-3 bg-[#F1F1F2] dark:bg-[#20242D] text-[14.5px] text-[#171717] dark:text-white">
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mb-2 flex flex-wrap gap-1.5">
                            {msg.attachments.map((a, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 text-[11.5px] px-2 py-0.5 rounded bg-white/70 dark:bg-black/30"
                              >
                                <Paperclip className="w-3 h-3" /> {a.name}
                              </span>
                            ))}
                          </div>
                        )}
                        {editingMsgId === msg.id ? (
                          <div className="space-y-2 min-w-[260px]">
                            <textarea
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              className="w-full p-2 rounded-lg border border-[#D1D5DB] dark:border-[#374151] bg-white dark:bg-[#0F1115] text-[13.5px]"
                              rows={3}
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingMsgId(null)}
                                className="px-2.5 py-1 text-[12px] rounded-md border border-[#EAEAEA]"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const txt = editingText;
                                  setEditingMsgId(null);
                                  sendMessage(txt, { editMessageId: msg.id });
                                }}
                                className="px-2.5 py-1 text-[12px] rounded-md bg-[#171717] text-white"
                              >
                                Save & Resend
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="whitespace-pre-wrap">{msg.content}</div>
                        )}
                        {editingMsgId !== msg.id && (
                          <div className="mt-1 flex justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMsgId(msg.id);
                                setEditingText(msg.content);
                              }}
                              title="Edit prompt"
                              className="text-[11px] text-[#777] hover:text-[#171717] dark:hover:text-white flex items-center gap-1"
                            >
                              <Edit3 className="w-3 h-3" /> Edit
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="w-full space-y-2">
                        {settings?.show_model_labels !== 0 && (
                          <div className="flex items-center gap-2 text-[12px] text-[#666] dark:text-[#9CA3AF]">
                            <ProviderLogo
                              providerKey={(msg.provider || 'google').toLowerCase().includes('nvidia') ? 'nvidia' : 'google'}
                              size={16}
                            />
                            <span className="font-medium text-[#171717] dark:text-white">
                              {models.find((m) => m.model_id === msg.model_id)?.display_name || msg.model_id || 'Assistant'}
                            </span>
                            <span>·</span>
                            <span>{msg.provider || 'Google'}</span>
                          </div>
                        )}

                        <MarkdownRenderer content={msg.content} />

                        <div className="flex items-center gap-3 pt-1 text-[12px] text-[#777]">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(msg.content);
                              toast('Response copied', 'success');
                            }}
                            className="hover:text-[#171717] dark:hover:text-white"
                          >
                            Copy
                          </button>
                          <button
                            type="button"
                            onClick={() => speakText(msg.content)}
                            className="flex items-center gap-1 hover:text-[#171717] dark:hover:text-white"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> Read
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const prevUser = [...messages].reverse().find((m) => m.role === 'user');
                              if (prevUser) {
                                sendMessage(prevUser.content, { regenerateFromMessageId: msg.id });
                              }
                            }}
                            className="flex items-center gap-1 hover:text-[#171717] dark:hover:text-white"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Regenerate
                          </button>
                          {firebaseUser && activeConversationId && (
                            <>
                              <button
                                type="button"
                                title="Helpful response"
                                onClick={() =>
                                  updateFirestoreMessageFeedback(
                                    firebaseUser.uid,
                                    activeConversationId,
                                    msg.id,
                                    msg.feedback === 'up' ? '' : 'up'
                                  )
                                }
                                className={`hover:text-[#16A36A] ${msg.feedback === 'up' ? 'text-[#16A36A]' : ''}`}
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Not helpful"
                                onClick={() =>
                                  updateFirestoreMessageFeedback(
                                    firebaseUser.uid,
                                    activeConversationId,
                                    msg.id,
                                    msg.feedback === 'down' ? '' : 'down'
                                  )
                                }
                                className={`hover:text-[#DE5264] ${msg.feedback === 'down' ? 'text-[#DE5264]' : ''}`}
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {streaming && (
                  <div className="w-full space-y-2">
                    {streamingMeta && (
                      <div className="flex items-center gap-2 text-[12px] text-[#666] dark:text-[#9CA3AF]">
                        <ProviderLogo providerKey={streamingMeta.providerKey} size={16} />
                        <span className="font-medium text-[#171717] dark:text-white">{streamingMeta.displayName}</span>
                        {streamingMeta.routingReason && <span>· {streamingMeta.routingReason}</span>}
                      </div>
                    )}
                    <MarkdownRenderer content={streamingText || 'Thinking...'} />
                  </div>
                )}
                <div ref={bottomRef} />
              </div>
            </div>

            <div className="px-4 pb-4 pt-2 shrink-0 bg-gradient-to-t from-white via-white dark:from-[#0F1115] dark:via-[#0F1115]">
              {composerBox}
            </div>
          </>
        )}
      </div>

      {/* Collapsible Conversation History Drawer */}
      {historyOpen && (
        <div className="w-[280px] shrink-0 border-l border-[#EAEAEA] dark:border-[#262A34] bg-[#FAFAFB] dark:bg-[#14171D] flex flex-col h-full">
          <div className="p-3.5 border-b border-[#EAEAEA] dark:border-[#262A34] flex items-center justify-between">
            <span className="text-[13.5px] font-semibold">Conversations</span>
            <button type="button" onClick={() => setHistoryOpen(false)} className="p-1 text-[#777]">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-2.5">
            <input
              type="text"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Search chats..."
              className="w-full px-3 py-1.5 rounded-lg border border-[#EAEAEA] dark:border-[#262A34] bg-white dark:bg-[#0F1115] text-[12.5px]"
            />
          </div>
          <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1">
            {filteredConvs.length === 0 ? (
              <div className="text-[12.5px] text-[#777] text-center py-8">No conversations yet.</div>
            ) : (
              filteredConvs.map((c) => {
                const isFav = Boolean(c.favourite || c.pinned === 1);
                return (
                  <div
                    key={c.id}
                    className={`group flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg text-[12.5px] cursor-pointer ${
                      activeConversationId === c.id
                        ? 'bg-[#EAECEF] dark:bg-[#20242D] font-medium'
                        : 'hover:bg-[#F1F1F2] dark:hover:bg-[#1C2029]'
                    }`}
                    onClick={() => setActiveConversationId(c.id)}
                  >
                    {renamingConvId === c.id ? (
                      <div className="flex items-center gap-1 flex-1" onClick={(e) => e.stopPropagation()}>
                        <input
                          value={renameText}
                          onChange={(e) => setRenameText(e.target.value)}
                          className="flex-1 px-1.5 py-0.5 text-[12px] rounded border border-[#347FE0] bg-white dark:bg-[#0F1115]"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            if (!firebaseUser) return;
                            await updateFirestoreConversation(firebaseUser.uid, c.id, { title: renameText });
                            setRenamingConvId(null);
                          }}
                          className="text-[#16A36A]"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="truncate flex-1">{c.title}</span>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => {
                              if (firebaseUser) {
                                updateFirestoreConversation(firebaseUser.uid, c.id, { favourite: !isFav });
                              }
                            }}
                            title="Favourite"
                            className={`p-0.5 ${isFav ? 'text-[#EAB308]' : 'text-[#777]'}`}
                          >
                            <Star className={`w-3 h-3 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingConvId(c.id);
                              setRenameText(c.title);
                            }}
                            title="Rename"
                            className="p-0.5 text-[#777]"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (firebaseUser) {
                                updateFirestoreConversation(firebaseUser.uid, c.id, { archived: true });
                                if (activeConversationId === c.id) setActiveConversationId(null);
                              }
                            }}
                            title="Archive"
                            className="p-0.5 text-[#777]"
                          >
                            <Archive className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!firebaseUser) return;
                              await deleteFirestoreConversation(firebaseUser.uid, c.id);
                              if (activeConversationId === c.id) setActiveConversationId(null);
                            }}
                            title="Delete"
                            className="p-0.5 text-[#DE5264]"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
