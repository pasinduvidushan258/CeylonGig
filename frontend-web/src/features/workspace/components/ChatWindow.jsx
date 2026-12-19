import { useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, Sparkles, Wifi, WifiOff } from 'lucide-react';
import CustomOfferCard from './CustomOfferCard';
import CustomOfferModal from './CustomOfferModal';

export default function ChatWindow({
  conversation,
  messages,
  currentUserId,
  wsConnected,
  loadingMessages,
  onSendMessage,
  onSendOffer,
  onAcceptOffer,
  onDeclineOffer,
}) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [offerActionLoading, setOfferActionLoading] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!conversation) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-sky-500/15 to-emerald-500/15 text-sky-600">
          <MessageSquare className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-base font-bold text-slate-800">Select a Conversation</h3>
        <p className="mt-1 max-w-xs text-xs text-slate-500">
          Choose a chat from the left or start a new conversation to message buyers or sellers in real time.
        </p>
      </div>
    );
  }

  const otherParticipant =
    conversation.participantIds?.find((id) => id !== currentUserId) || 'User';
  const isSellerInConv = currentUserId === conversation.sellerId;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await onSendMessage(text.trim());
      setText('');
    } finally {
      setSending(false);
    }
  };

  const handleOfferAccept = async (offerId) => {
    setOfferActionLoading(true);
    try {
      await onAcceptOffer(offerId);
    } finally {
      setOfferActionLoading(false);
    }
  };

  const handleOfferDecline = async (offerId) => {
    setOfferActionLoading(true);
    try {
      await onDeclineOffer(offerId);
    } finally {
      setOfferActionLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Chat Header */}
      <div className="flex items-center justify-between border-b border-slate-200/70 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-emerald-400 text-sm font-bold text-white shadow-sm">
            {otherParticipant.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">User #{otherParticipant.slice(-6)}</p>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              {conversation.gigId && <span>Gig: {conversation.gigId}</span>}
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  wsConnected ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {wsConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                {wsConnected ? 'Live' : 'REST'}
              </span>
            </div>
          </div>
        </div>

        {isSellerInConv && (
          <button
            type="button"
            onClick={() => setOfferModalOpen(true)}
            className="glass-btn-secondary !px-3.5 !py-2 text-xs text-sky-700"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
            Send Custom Offer
          </button>
        )}
      </div>

      {/* Messages List */}
      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {loadingMessages ? (
          <p className="text-center text-xs text-slate-400">Loading messages...</p>
        ) : messages.length === 0 ? (
          <p className="text-center text-xs text-slate-400">No messages yet. Say hello!</p>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUserId;
            return (
              <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[78%] ${isMine ? 'items-end' : 'items-start'} flex flex-col`}>
                  {msg.type === 'CUSTOM_OFFER' && msg.customOffer ? (
                    <CustomOfferCard
                      offer={msg.customOffer}
                      currentUserId={currentUserId}
                      onAccept={handleOfferAccept}
                      onDecline={handleOfferDecline}
                      actionLoading={offerActionLoading}
                    />
                  ) : (
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                        isMine
                          ? 'rounded-br-sm bg-gradient-to-r from-sky-500 to-emerald-500 text-white'
                          : 'rounded-bl-sm border border-white/80 bg-white/85 text-slate-800'
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                    </div>
                  )}
                  <span className="mt-1 px-1 text-[10px] text-slate-400">
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : ''}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Message Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-slate-200/70 bg-white/50 px-4 py-3 backdrop-blur-md"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your message..."
          className="glass-input flex-1"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="glass-btn-primary !px-4 !py-2.5"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>

      <CustomOfferModal
        isOpen={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        conversation={conversation}
        onSubmitOffer={onSendOffer}
      />
    </div>
  );
}