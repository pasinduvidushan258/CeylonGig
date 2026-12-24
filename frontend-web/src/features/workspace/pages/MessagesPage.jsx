import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MessageCircle, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useNotifications } from '../../../context/NotificationContext';
import { chatApi } from '../services/chatApi';
import { extractApiError } from '../../../utils/apiError';
import AlertBanner from '../../../components/ui/AlertBanner';
import ChatWindow from '../components/ChatWindow';
import { authApi } from '../../identity/services/authApi';

function NewChatPanel({ activeMode, onStartConversation }) {
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [recipientId, setRecipientId] = useState('');
  const [gigId, setGigId] = useState('');
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [sellerLookupLoading, setSellerLookupLoading] = useState(false);
  const [sellerLookupAttempted, setSellerLookupAttempted] = useState(false);
  const [sellerLookupError, setSellerLookupError] = useState('');

  const handleLookupSeller = async () => {
    const id = recipientId.trim();
    if (activeMode !== 'BUYER' || !id || sellerLookupLoading) return;
    setSellerLookupLoading(true);
    setSellerLookupAttempted(true);
    setSelectedSeller(null);
    setSellerLookupError('');
    try {
      const response = await authApi.getPublicProfile(id);
      const candidate = response.data;
      if (!candidate?.roles?.includes('SELLER')) {
        setSellerLookupError('No seller found for that user ID.');
        return;
      }
      setSelectedSeller(candidate);
    } catch (err) {
      setSellerLookupError(extractApiError(err, 'Could not find a seller with that user ID.'));
    } finally {
      setSellerLookupLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (activeMode !== 'BUYER' || !selectedSeller) return;
    const started = await onStartConversation(selectedSeller.id, gigId.trim() || undefined);
    if (started) {
      setNewChatOpen(false);
      setRecipientId('');
      setGigId('');
      setSelectedSeller(null);
      setSellerLookupAttempted(false);
      setSellerLookupError('');
    }
  };

  return (
    <>
      <div className="flex items-center justify-between border-b border-sky-100/80 bg-gradient-to-r from-sky-50/80 via-white/60 to-emerald-50/80 px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-500/15 to-emerald-500/15 text-sky-600">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-800">Messages</h2>
            <p className="text-[11px] text-slate-500">Your conversations</p>
          </div>
        </div>
        {activeMode === 'BUYER' && (
          <button
            type="button"
            onClick={() => setNewChatOpen((prev) => !prev)}
            className="glass-btn-primary shrink-0 !px-3 !py-2 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            New Chat
          </button>
        )}
      </div>

      {activeMode === 'BUYER' && newChatOpen && (
        <form onSubmit={handleSubmit} className="mx-3 mt-3 space-y-3 rounded-2xl border border-sky-100/80 bg-gradient-to-br from-sky-50/80 to-emerald-50/60 p-3 shadow-sm">
          <div className="flex gap-2">
            <input
              value={recipientId}
              onChange={(e) => {
                setRecipientId(e.target.value);
                setSelectedSeller(null);
                setSellerLookupAttempted(false);
                setSellerLookupError('');
              }}
              placeholder="Seller User ID"
              required
              className="glass-input !py-2.5 text-xs"
            />
            <button
              type="button"
              onClick={handleLookupSeller}
              disabled={!recipientId.trim() || sellerLookupLoading}
              className="glass-btn-secondary shrink-0 !px-3 !py-2.5 text-xs"
            >
              {sellerLookupLoading ? 'Checking...' : 'Find Seller'}
            </button>
          </div>
          {selectedSeller && (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
              Seller found: <span className="font-semibold">{selectedSeller.fullName}</span>
            </p>
          )}
          {sellerLookupAttempted && !selectedSeller && !sellerLookupLoading && (
            <p className="text-xs text-rose-600">
              {sellerLookupError || 'No seller found for that user ID.'}
            </p>
          )}
          <input
            value={gigId}
            onChange={(e) => setGigId(e.target.value)}
            placeholder="Gig ID (optional)"
            className="glass-input !py-2.5 text-xs"
          />
          <button
            type="submit"
            disabled={!selectedSeller || sellerLookupLoading}
            className="glass-btn-primary w-full !py-2 text-xs"
          >
            Start Conversation
          </button>
        </form>
      )}
    </>
  );
}

export default function MessagesPage() {
  const { user, activeMode } = useAuth();
  const { stompClient, wsConnected } = useNotifications();
  const { conversationId } = useParams();
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [chatVisible, setChatVisible] = useState(true);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [error, setError] = useState('');
  const [hiddenConversationIds, setHiddenConversationIds] = useState(() => new Set());

  const loadConversations = useCallback(async () => {
    try {
      const list = await chatApi.getMyConversations();
      setConversations(list);
      if (conversationId) {
        const found = list.find((c) => c.id === conversationId);
        if (found) setActiveConv(found);
      } else if (list.length > 0 && !activeConv) {
        setActiveConv(list[0]);
      }
    } catch (err) {
      setError(extractApiError(err, 'Failed to load conversations.'));
    } finally {
      setLoadingConvs(false);
    }
  }, [conversationId, activeConv]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Load messages + mark read when active conversation changes
  useEffect(() => {
    if (!activeConv?.id) return;
    let cancelled = false;

    const loadMessages = async () => {
      setLoadingMsgs(true);
      try {
        const page = await chatApi.getMessages(activeConv.id, 0, 50);
        if (!cancelled) {
          // Backend returns DESC order -> reverse to chronological order
          setMessages([...(page?.content || [])].reverse());
        }
        await chatApi.markConversationRead(activeConv.id);
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConv.id
              ? { ...c, unreadCounts: { ...c.unreadCounts, [user?.id]: 0 } }
              : c
          )
        );
      } catch (err) {
        if (!cancelled) setError(extractApiError(err, 'Failed to load messages.'));
      } finally {
        if (!cancelled) setLoadingMsgs(false);
      }
    };

    loadMessages();
    return () => {
      cancelled = true;
    };
  }, [activeConv?.id, user?.id]);

  // Subscribe to live STOMP topic for active conversation
  useEffect(() => {
    if (!stompClient || !wsConnected || !activeConv?.id) return;

    const sub = stompClient.subscribe(`/topic/conversations/${activeConv.id}`, (frame) => {
      try {
        const incoming = JSON.parse(frame.body);
        setMessages((prev) => {
          const exists = prev.some((m) => m.id === incoming.id);
          if (exists) {
            return prev.map((m) => (m.id === incoming.id ? incoming : m));
          }
          return [...prev, incoming];
        });
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConv.id
              ? { ...c, lastMessagePreview: incoming.content, lastMessageAt: incoming.createdAt }
              : c
          )
        );
      } catch (err) {
        console.error('Failed to parse incoming STOMP message:', err);
      }
    });

    return () => sub.unsubscribe();
  }, [stompClient, wsConnected, activeConv?.id]);

  const handleSelectConversation = (conv) => {
    setActiveConv(conv);
    setChatVisible(true);
    navigate(`/messages/${conv.id}`, { replace: true });
  };

  const handleRemoveConversation = (conversationId) => {
    if (!window.confirm('Remove this conversation from your list? Messages will not be deleted.')) {
      return;
    }
    setHiddenConversationIds((previous) => new Set(previous).add(conversationId));
  };

  const handleSendMessage = async (content, attachments = []) => {
    if (!activeConv) return;
    if (stompClient && wsConnected && attachments.length === 0) {
      stompClient.publish({
        destination: '/app/chat.send',
        body: JSON.stringify({
          conversationId: activeConv.id,
          type: 'TEXT',
          content,
        }),
      });
    } else {
      const saved = await chatApi.sendMessage({
        conversationId: activeConv.id,
        type: content.trim() ? 'TEXT' : 'ATTACHMENT',
        content: content.trim() || undefined,
        attachments,
      });
      if (!wsConnected) {
        setMessages((prev) => [...prev, saved]);
      }
    }
  };

  const handleUploadAttachment = (file, onUploadProgress) => {
    if (!activeConv) {
      throw new Error('Select a conversation before uploading a file.');
    }
    return chatApi.uploadAttachment(activeConv.id, file, onUploadProgress);
  };

  const handleSendOffer = async (offerPayload) => {
    const saved = await chatApi.sendCustomOffer(offerPayload);
    if (!wsConnected) {
      setMessages((prev) => [...prev, saved]);
    }
  };

  const handleAcceptOffer = async (offerId) => {
    const updated = await chatApi.acceptCustomOffer(offerId);
    setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  };

  const handleDeclineOffer = async (offerId) => {
    const updated = await chatApi.declineCustomOffer(offerId);
    setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  };

  const handleStartNewChat = async (sellerId, gigId) => {
    setError('');
    try {
      const conv = await chatApi.startOrGetConversation({
        recipientId: sellerId,
        sellerId,
        gigId,
      });
      await loadConversations();
      handleSelectConversation(conv);
      return true;
    } catch (err) {
      setError(extractApiError(err, 'Could not start conversation.'));
      return false;
    }
  };

  const filteredConversations = conversations.filter((c) => {
    if (hiddenConversationIds.has(c.id)) return false;
    const other = c.participantIds?.find((id) => id !== user?.id) || '';
    return (
      other.toLowerCase().includes(search.toLowerCase()) ||
      (c.lastMessagePreview || '').toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-4">
      <AlertBanner type="error" message={error} />

      <div className="glass-card grid h-[76vh] min-h-[540px] grid-cols-1 md:-mx-6 md:grid-cols-12 md:gap-x-4">
        {/* Left Sidebar: Conversations */}
        <aside className={`flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-sky-200/90 bg-white/65 shadow-[0_6px_20px_rgba(14,165,233,0.08)] ring-1 ring-white/70 backdrop-blur-md ${chatVisible ? 'md:col-span-4' : 'md:col-span-12'}`}>
          <NewChatPanel
            key={activeMode}
            activeMode={activeMode}
            onStartConversation={handleStartNewChat}
          />

          <div className="border-b border-sky-100/70 px-3 py-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chats..."
                className="glass-input !border-sky-100/80 !bg-white/85 !py-2.5 !pl-9 text-xs"
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
            {loadingConvs ? (
              <p className="py-8 text-center text-xs text-slate-400">Loading conversations...</p>
            ) : filteredConversations.length === 0 ? (
              <div className="mx-1 my-5 rounded-2xl border border-dashed border-sky-200/80 bg-white/45 px-3 py-6 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-500/10 to-emerald-500/10 text-sky-600">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <p className="mt-3 text-xs font-semibold text-slate-700">No conversations found</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  Try another search or start a new chat.
                </p>
              </div>
            ) : (
              filteredConversations.map((conv, index) => {
                const other = conv.participantIds?.find((id) => id !== user?.id) || 'User';
                const unread = conv.unreadCounts?.[user?.id] || 0;
                const isActive = activeConv?.id === conv.id;

                return (
                  <div key={conv.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => handleSelectConversation(conv)}
                      className={`flex w-full items-center gap-3 rounded-2xl py-2.5 pl-3 pr-12 text-left transition ${
                        isActive
                          ? 'bg-gradient-to-r from-sky-500/15 via-cyan-500/10 to-emerald-500/15 shadow-sm ring-1 ring-sky-200/80'
                          : 'hover:bg-white/75 hover:shadow-sm'
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-emerald-400 text-xs font-bold text-white shadow-sm ring-2 ring-white/80">
                        {other.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            User #{other.slice(-6)}
                          </p>
                          {unread > 0 && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 px-1.5 text-[10px] font-bold text-white shadow-sm">
                              {unread}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-slate-500">
                          {conv.lastMessagePreview || 'No messages yet'}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveConversation(conv.id)}
                      aria-label={`Remove conversation with User #${other.slice(-6)}`}
                      title="Remove conversation"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 opacity-100 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    {index < filteredConversations.length - 1 && (
                      <div className="mt-1 h-px bg-gradient-to-r from-transparent via-sky-100 to-transparent" aria-hidden="true" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Panel: Active Chat */}
        {chatVisible && (
          <section className="h-full min-h-0 md:col-span-8">
            <ChatWindow
              conversation={activeConv}
              messages={messages}
              currentUserId={user?.id}
              wsConnected={wsConnected}
              loadingMessages={loadingMsgs}
              onSendMessage={handleSendMessage}
              onUploadAttachment={handleUploadAttachment}
              onSendOffer={handleSendOffer}
              onAcceptOffer={handleAcceptOffer}
              onDeclineOffer={handleDeclineOffer}
              onExitConversation={() => setChatVisible(false)}
            />
          </section>
        )}
      </div>
    </div>
  );
}