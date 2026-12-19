import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useNotifications } from '../../../context/NotificationContext';
import { chatApi } from '../services/chatApi';
import { extractApiError } from '../../../utils/apiError';
import AlertBanner from '../../../components/ui/AlertBanner';
import ChatWindow from '../components/ChatWindow';

export default function MessagesPage() {
  const { user } = useAuth();
  const { stompClient, wsConnected } = useNotifications();
  const { conversationId } = useParams();
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [error, setError] = useState('');

  // Quick "New Chat" modal state (useful for testing & direct messaging)
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [recipientId, setRecipientId] = useState('');
  const [gigId, setGigId] = useState('');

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
    navigate(`/messages/${conv.id}`, { replace: true });
  };

  const handleSendMessage = async (content) => {
    if (!activeConv) return;
    if (stompClient && wsConnected) {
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
        type: 'TEXT',
        content,
      });
      setMessages((prev) => [...prev, saved]);
    }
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

  const handleStartNewChat = async (e) => {
    e.preventDefault();
    if (!recipientId.trim()) return;
    setError('');
    try {
      const conv = await chatApi.startOrGetConversation({
        recipientId: recipientId.trim(),
        sellerId: recipientId.trim(),
        gigId: gigId.trim() || undefined,
      });
      setNewChatOpen(false);
      setRecipientId('');
      setGigId('');
      await loadConversations();
      handleSelectConversation(conv);
    } catch (err) {
      setError(extractApiError(err, 'Could not start conversation.'));
    }
  };

  const filteredConversations = conversations.filter((c) => {
    const other = c.participantIds?.find((id) => id !== user?.id) || '';
    return (
      other.toLowerCase().includes(search.toLowerCase()) ||
      (c.lastMessagePreview || '').toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-4">
      <AlertBanner type="error" message={error} />

      <div className="glass-card grid h-[76vh] min-h-[540px] grid-cols-1 overflow-hidden md:grid-cols-12">
        {/* Left Sidebar: Conversations */}
        <aside className="flex flex-col border-b border-slate-200/70 md:col-span-4 md:border-b-0 md:border-r">
          <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-3.5">
            <h2 className="text-base font-bold text-slate-800">Messages</h2>
            <button
              type="button"
              onClick={() => setNewChatOpen((prev) => !prev)}
              className="glass-btn-secondary !px-3 !py-1.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              New Chat
            </button>
          </div>

          {newChatOpen && (
            <form onSubmit={handleStartNewChat} className="space-y-2 border-b border-slate-200/70 bg-sky-50/50 p-3">
              <input
                value={recipientId}
                onChange={(e) => setRecipientId(e.target.value)}
                placeholder="Recipient User ID"
                required
                className="glass-input !py-2 text-xs"
              />
              <input
                value={gigId}
                onChange={(e) => setGigId(e.target.value)}
                placeholder="Gig ID (optional)"
                className="glass-input !py-2 text-xs"
              />
              <button type="submit" className="glass-btn-primary w-full !py-2 text-xs">
                Start Conversation
              </button>
            </form>
          )}

          <div className="p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chats..."
                className="glass-input !py-2 !pl-9 text-xs"
              />
            </div>
          </div>

          <div className="flex-1 space-y-1 overflow-y-auto px-2 pb-3">
            {loadingConvs ? (
              <p className="py-8 text-center text-xs text-slate-400">Loading conversations...</p>
            ) : filteredConversations.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">No conversations found.</p>
            ) : (
              filteredConversations.map((conv) => {
                const other = conv.participantIds?.find((id) => id !== user?.id) || 'User';
                const unread = conv.unreadCounts?.[user?.id] || 0;
                const isActive = activeConv?.id === conv.id;

                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectConversation(conv)}
                    className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition ${
                      isActive
                        ? 'bg-gradient-to-r from-sky-500/15 to-emerald-500/15 ring-1 ring-sky-200/80'
                        : 'hover:bg-white/70'
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-emerald-400 text-xs font-bold text-white">
                      {other.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          User #{other.slice(-6)}
                        </p>
                        {unread > 0 && (
                          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-500 px-1.5 text-[10px] font-bold text-white">
                            {unread}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-500">
                        {conv.lastMessagePreview || 'No messages yet'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Panel: Active Chat */}
        <section className="h-full overflow-hidden md:col-span-8">
          <ChatWindow
            conversation={activeConv}
            messages={messages}
            currentUserId={user?.id}
            wsConnected={wsConnected}
            loadingMessages={loadingMsgs}
            onSendMessage={handleSendMessage}
            onSendOffer={handleSendOffer}
            onAcceptOffer={handleAcceptOffer}
            onDeclineOffer={handleDeclineOffer}
          />
        </section>
      </div>
    </div>
  );
}