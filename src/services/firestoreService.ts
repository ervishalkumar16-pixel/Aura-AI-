import type { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from '../lib/firebase';
import type { ChatAttachment, ChatMessage, ConversationItem, PlanId } from '../types/aura';

export interface FirestoreUserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  createdAt?: Timestamp | string;
  lastLoginAt?: Timestamp | string;
  accountStatus: 'active' | 'suspended';
  preferredModel: string;
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'hi' | 'bn' | 'ne';
  subscriptionPlan: PlanId;
  currentPlan?: PlanId;
  subscriptionStatus?: string;
  freeMessagesAllowed?: number;
  freeMessagesUsed?: number;
  tokenAllowance?: number | null;
  tokensUsed?: number;
  tokensRemaining?: number | null;
}

export interface FirestoreUsageRecord {
  usageId: string;
  uid: string;
  requestId: string;
  model: string;
  provider: string;
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
  usageReported: boolean;
  messageCounted: boolean;
  createdAt: string;
}

function toIsoDate(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
}

function toMillis(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'string') return Date.parse(val) || 0;
  if (typeof (val as Timestamp).toMillis === 'function') return (val as Timestamp).toMillis();
  return 0;
}

export async function ensureFirestoreUserProfile(
  fbUser: FirebaseUser,
  overrides?: { displayName?: string; photoURL?: string }
): Promise<FirestoreUserProfile> {
  const path = `users/${fbUser.uid}`;
  const userRef = doc(db, 'users', fbUser.uid);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const displayName =
        (overrides?.displayName || fbUser.displayName || fbUser.email?.split('@')[0] || 'AURA User')
          .trim()
          .slice(0, 100) || 'AURA User';
      const rawEmail = (fbUser.email || '').trim();
      const email = (rawEmail.length >= 3 ? rawEmail : `${fbUser.uid}@aura.local`).slice(0, 200);
      const photoURL = (overrides?.photoURL || fbUser.photoURL || '').slice(0, 65536);

      const newProfile = {
        uid: fbUser.uid,
        displayName,
        email,
        photoURL,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        accountStatus: 'active' as const,
        preferredModel: 'auto',
        theme: 'light' as const,
        language: 'en' as const,
        subscriptionPlan: 'free' as const,
        currentPlan: 'free' as const,
        subscriptionStatus: 'free',
        freeMessagesAllowed: 15,
        freeMessagesUsed: 0,
        tokenAllowance: 0,
        tokensUsed: 0,
        tokensRemaining: 0,
      };
      await setDoc(userRef, newProfile);
      const createdSnap = await getDoc(userRef);
      return (createdSnap.data() as FirestoreUserProfile) || newProfile;
    }

    await updateDoc(userRef, {
      lastLoginAt: serverTimestamp(),
    });
    return snap.data() as FirestoreUserProfile;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: FirestoreUserProfile | null) => void
): () => void {
  const path = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  return onSnapshot(
    userRef,
    (snap) => {
      onData(snap.exists() ? (snap.data() as FirestoreUserProfile) : null);
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, path);
    }
  );
}

export async function updateFirestoreUserProfile(
  uid: string,
  patch: Partial<
    Pick<
      FirestoreUserProfile,
      | 'displayName'
      | 'photoURL'
      | 'preferredModel'
      | 'theme'
      | 'language'
      | 'freeMessagesUsed'
      | 'tokensUsed'
      | 'tokensRemaining'
    >
  >
) {
  const path = `users/${uid}`;
  const payload: Record<string, unknown> = {
    lastLoginAt: serverTimestamp(),
  };
  if (patch.displayName !== undefined) payload.displayName = patch.displayName.trim().slice(0, 100);
  if (patch.photoURL !== undefined) payload.photoURL = patch.photoURL.slice(0, 65536);
  if (patch.preferredModel !== undefined) payload.preferredModel = patch.preferredModel.slice(0, 120);
  if (patch.theme !== undefined) payload.theme = patch.theme;
  if (patch.language !== undefined) payload.language = patch.language;
  if (patch.freeMessagesUsed !== undefined) payload.freeMessagesUsed = Math.max(0, Math.floor(patch.freeMessagesUsed));
  if (patch.tokensUsed !== undefined) payload.tokensUsed = Math.max(0, Math.floor(patch.tokensUsed));
  if (patch.tokensRemaining !== undefined) {
    payload.tokensRemaining =
      patch.tokensRemaining === null ? null : Math.max(0, Math.floor(patch.tokensRemaining));
  }

  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function recordFirestoreUsage(
  uid: string,
  params: {
    usageId: string;
    requestId: string;
    model: string;
    provider: string;
    inputTokens: number | null;
    outputTokens: number | null;
    totalTokens: number | null;
    usageReported: boolean;
    messageCounted: boolean;
    freeMessagesUsed?: number;
    tokensUsed?: number;
    tokensRemaining?: number | null;
  }
) {
  const path = `users/${uid}/usage/${params.usageId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'usage', params.usageId), {
      usageId: params.usageId,
      uid,
      requestId: params.requestId.slice(0, 128),
      model: params.model.slice(0, 120),
      provider: params.provider.slice(0, 80),
      inputTokens: params.inputTokens ?? null,
      outputTokens: params.outputTokens ?? null,
      totalTokens: params.totalTokens ?? null,
      usageReported: Boolean(params.usageReported),
      messageCounted: Boolean(params.messageCounted),
      createdAt: serverTimestamp(),
    });

    if (params.freeMessagesUsed !== undefined || params.tokensUsed !== undefined) {
      await updateFirestoreUserProfile(uid, {
        freeMessagesUsed: params.freeMessagesUsed,
        tokensUsed: params.tokensUsed,
        tokensRemaining: params.tokensRemaining,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export function subscribeUserUsageHistory(
  uid: string,
  onData: (rows: FirestoreUsageRecord[]) => void
): () => void {
  const path = `users/${uid}/usage`;
  const q = query(collection(db, 'users', uid, 'usage'), where('uid', '==', uid), limit(60));
  return onSnapshot(
    q,
    (snapshot) => {
      const rows = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            usageId: String(data.usageId || d.id),
            uid: String(data.uid || uid),
            requestId: String(data.requestId || ''),
            model: String(data.model || ''),
            provider: String(data.provider || ''),
            inputTokens: typeof data.inputTokens === 'number' ? data.inputTokens : null,
            outputTokens: typeof data.outputTokens === 'number' ? data.outputTokens : null,
            totalTokens: typeof data.totalTokens === 'number' ? data.totalTokens : null,
            usageReported: Boolean(data.usageReported),
            messageCounted: Boolean(data.messageCounted),
            createdAt: toIsoDate(data.createdAt),
            _sortMs: toMillis(data.createdAt),
          };
        })
        .sort((a, b) => b._sortMs - a._sortMs)
        .map(({ _sortMs: _s, ...r }) => r);
      onData(rows);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export function subscribeConversations(
  uid: string,
  onData: (items: ConversationItem[]) => void
): () => void {
  const path = `users/${uid}/conversations`;
  const q = query(collection(db, 'users', uid, 'conversations'), where('uid', '==', uid), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const rows = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            id: String(data.conversationId || d.id),
            user_id: String(data.uid || uid),
            project_id: data.projectId ? String(data.projectId) : null,
            expert_id: data.expertId ? String(data.expertId) : null,
            title: String(data.title || 'New Chat'),
            model_id: String(data.selectedModel || 'auto'),
            pinned: data.favourite ? 1 : 0,
            favourite: Boolean(data.favourite),
            archived: Boolean(data.archived),
            created_at: toIsoDate(data.createdAt),
            updated_at: toIsoDate(data.updatedAt),
            _sortMs: toMillis(data.updatedAt) || toMillis(data.createdAt),
          };
        })
        .sort((a, b) => {
          if (b.pinned !== a.pinned) return b.pinned - a.pinned;
          return b._sortMs - a._sortMs;
        })
        .map(({ _sortMs: _s, ...item }) => item);

      onData(rows);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function createFirestoreConversation(
  uid: string,
  params: {
    conversationId: string;
    title: string;
    selectedModel: string;
    projectId?: string | null;
    expertId?: string | null;
  }
) {
  const path = `users/${uid}/conversations/${params.conversationId}`;
  try {
    if (auth.currentUser && auth.currentUser.uid === uid) {
      const userSnap = await getDoc(doc(db, 'users', uid));
      if (!userSnap.exists()) {
        await ensureFirestoreUserProfile(auth.currentUser);
      }
    }
    await setDoc(doc(db, 'users', uid, 'conversations', params.conversationId), {
      conversationId: params.conversationId,
      uid,
      title: params.title.trim().slice(0, 160) || 'New Chat',
      selectedModel: (params.selectedModel || 'auto').trim().slice(0, 120) || 'auto',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      archived: false,
      favourite: false,
      projectId: (params.projectId || '').slice(0, 128),
      expertId: (params.expertId || '').slice(0, 128),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateFirestoreConversation(
  uid: string,
  conversationId: string,
  patch: { title?: string; archived?: boolean; favourite?: boolean; selectedModel?: string }
) {
  const path = `users/${uid}/conversations/${conversationId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.title !== undefined) payload.title = patch.title.trim().slice(0, 160) || 'Untitled chat';
  if (patch.archived !== undefined) payload.archived = Boolean(patch.archived);
  if (patch.favourite !== undefined) payload.favourite = Boolean(patch.favourite);
  if (patch.selectedModel !== undefined) payload.selectedModel = patch.selectedModel.slice(0, 120);

  try {
    await updateDoc(doc(db, 'users', uid, 'conversations', conversationId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreConversation(uid: string, conversationId: string) {
  const convPath = `users/${uid}/conversations/${conversationId}`;
  try {
    const msgsSnap = await getDocs(
      query(
        collection(db, 'users', uid, 'conversations', conversationId, 'messages'),
        where('uid', '==', uid),
        where('conversationId', '==', conversationId),
        limit(250)
      )
    );
    const batch = writeBatch(db);
    msgsSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'users', uid, 'conversations', conversationId));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, convPath);
  }
}

export function subscribeMessages(
  uid: string,
  conversationId: string,
  onData: (messages: ChatMessage[]) => void
): () => void {
  const path = `users/${uid}/conversations/${conversationId}/messages`;
  const q = query(
    collection(db, 'users', uid, 'conversations', conversationId, 'messages'),
    where('uid', '==', uid),
    where('conversationId', '==', conversationId),
    limit(250)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const rows = snapshot.docs
        .map((d) => {
          const data = d.data();
          const usage = (data.usage || {}) as {
            tokensIn?: number | null;
            tokensOut?: number | null;
            latencyMs?: number;
            usageReported?: boolean;
          };
          return {
            id: String(data.messageId || d.id),
            conversation_id: String(data.conversationId || conversationId),
            role: (data.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
            content: String(data.content || ''),
            model_id: data.model ? String(data.model) : undefined,
            provider: data.provider ? String(data.provider) : undefined,
            attachments: Array.isArray(data.attachments) ? (data.attachments as ChatAttachment[]) : [],
            tokens_in: typeof usage.tokensIn === 'number' ? usage.tokensIn : null,
            tokens_out: typeof usage.tokensOut === 'number' ? usage.tokensOut : null,
            usage_reported: Boolean(usage.usageReported),
            latency_ms: usage.latencyMs,
            feedback: (data.feedback === 'up' || data.feedback === 'down' ? data.feedback : '') as '' | 'up' | 'down',
            created_at: toIsoDate(data.createdAt),
            _sortMs: toMillis(data.createdAt),
          };
        })
        .sort((a, b) => a._sortMs - b._sortMs)
        .map(({ _sortMs: _s, ...m }) => m);

      onData(rows);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function saveFirestoreMessage(
  uid: string,
  conversationId: string,
  params: {
    messageId: string;
    role: 'user' | 'assistant';
    content: string;
    model?: string;
    provider?: string;
    attachments?: ChatAttachment[];
    usage?: {
      tokensIn?: number | null;
      tokensOut?: number | null;
      latencyMs?: number;
      usageReported?: boolean;
    };
    feedback?: '' | 'up' | 'down';
  }
) {
  const path = `users/${uid}/conversations/${conversationId}/messages/${params.messageId}`;
  const safeAttachments = (params.attachments || []).slice(0, 10).map((a) => ({
    name: String(a.name || '').slice(0, 160),
    mimeType: String(a.mimeType || 'application/octet-stream').slice(0, 100),
    hasData: Boolean(a.dataBase64 || a.textContent || a.previewUrl),
  }));

  try {
    await setDoc(doc(db, 'users', uid, 'conversations', conversationId, 'messages', params.messageId), {
      messageId: params.messageId,
      uid,
      conversationId,
      role: params.role,
      content: String(params.content || '').slice(0, 100000),
      model: String(params.model || '').slice(0, 120),
      provider: String(params.provider || '').slice(0, 80),
      createdAt: serverTimestamp(),
      attachments: safeAttachments,
      usage: {
        tokensIn: typeof params.usage?.tokensIn === 'number' ? params.usage.tokensIn : null,
        tokensOut: typeof params.usage?.tokensOut === 'number' ? params.usage.tokensOut : null,
        latencyMs: Number(params.usage?.latencyMs || 0),
        usageReported: Boolean(params.usage?.usageReported),
      },
      feedback: params.feedback || '',
    });
    await updateDoc(doc(db, 'users', uid, 'conversations', conversationId), {
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateFirestoreMessageFeedback(
  uid: string,
  conversationId: string,
  messageId: string,
  feedback: '' | 'up' | 'down'
) {
  const path = `users/${uid}/conversations/${conversationId}/messages/${messageId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'conversations', conversationId, 'messages', messageId), {
      feedback,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreMessagesAfter(
  uid: string,
  conversationId: string,
  targetCreatedAtIso: string
) {
  const path = `users/${uid}/conversations/${conversationId}/messages`;
  try {
    const msgsSnap = await getDocs(
      query(
        collection(db, 'users', uid, 'conversations', conversationId, 'messages'),
        where('uid', '==', uid),
        where('conversationId', '==', conversationId),
        limit(250)
      )
    );
    const cutoff = Date.parse(targetCreatedAtIso) || 0;
    const batch = writeBatch(db);
    msgsSnap.docs.forEach((d) => {
      const ms = toMillis(d.data().createdAt);
      if (ms >= cutoff) batch.delete(d.ref);
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

async function compressImageToAvatarDataUrl(file: File): Promise<string> {
  const imgUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Invalid image file'));
      el.src = imgUrl;
    });
    const canvas = document.createElement('canvas');
    const size = 160;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    const minDim = Math.min(img.width, img.height);
    const sx = (img.width - minDim) / 2;
    const sy = (img.height - minDim) / 2;
    ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', 0.8);
  } finally {
    URL.revokeObjectURL(imgUrl);
  }
}

export async function uploadProfilePicture(uid: string, file: File): Promise<string> {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowed.includes(file.type)) {
    throw new Error('Profile picture must be JPEG, PNG, WebP, or GIF.');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('Profile picture must be 2 MB or smaller.');
  }

  try {
    const storageRef = ref(storage, `avatars/${uid}/profile_${Date.now()}`);
    await uploadBytes(storageRef, file, { contentType: file.type });
    return await getDownloadURL(storageRef);
  } catch {
    return await compressImageToAvatarDataUrl(file);
  }
}

export async function deleteUserFirestoreData(uid: string) {
  const path = `users/${uid}`;
  try {
    const convsSnap = await getDocs(
      query(collection(db, 'users', uid, 'conversations'), where('uid', '==', uid), limit(100))
    );
    for (const convDoc of convsSnap.docs) {
      await deleteFirestoreConversation(uid, convDoc.id);
    }
    await deleteDoc(doc(db, 'users', uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
