import { useEffect, useRef, useState } from 'react';
import {
  Download,
  ArrowLeft,
  FileArchive,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  MessageSquare,
  Paperclip,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import CustomOfferCard from './CustomOfferCard';
import CustomOfferModal from './CustomOfferModal';
import { chatApi } from '../services/chatApi';

const ACCEPTED_ATTACHMENT_EXTENSIONS = new Set([
  'pdf',
  'doc',
  'docx',
  'jpg',
  'jpeg',
  'png',
  'zip',
]);
const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024;

function formatFileSize(sizeBytes) {
  if (sizeBytes < 1024) return `${sizeBytes} B`;
  if (sizeBytes < 1024 * 1024) return `${(sizeBytes / 1024).toFixed(1)} KB`;
  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ChatAttachmentCard({ attachment }) {
  const [previewUrl, setPreviewUrl] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const isImage = attachment.mimeType?.startsWith('image/');
  const fileType = attachment.fileName?.split('.').pop()?.toUpperCase() || 'FILE';
  const FileIcon = attachment.mimeType === 'application/zip' ? FileArchive : FileText;

  useEffect(() => {
    if (!isImage || !attachment.id) return undefined;
    const controller = new AbortController();
    let objectUrl;

    chatApi.downloadAttachment(attachment.id, controller.signal)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setDownloadError('Preview unavailable');
        }
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [attachment.id, isImage]);

  const handleDownload = async () => {
    if (!attachment.id || downloading) return;
    setDownloading(true);
    setDownloadError('');
    let temporaryUrl;
    try {
      let downloadUrl = previewUrl;
      if (!downloadUrl) {
        const blob = await chatApi.downloadAttachment(attachment.id);
        temporaryUrl = URL.createObjectURL(blob);
        downloadUrl = temporaryUrl;
      }
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = attachment.fileName || 'attachment';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      setDownloadError(error.response?.data?.message || 'Unable to download this file.');
    } finally {
      if (temporaryUrl) URL.revokeObjectURL(temporaryUrl);
      setDownloading(false);
    }
  };

  return (
    <div className="w-full max-w-[280px] overflow-hidden rounded-xl border border-sky-100 bg-white/95 text-slate-800 shadow-sm">
      {isImage && previewUrl ? (
        <img
          src={previewUrl}
          alt={attachment.fileName || 'Image attachment'}
          className="max-h-48 w-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="flex items-center gap-3 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-500/10 to-emerald-500/10 text-sky-600">
            {isImage ? <ImageIcon className="h-5 w-5" /> : <FileIcon className="h-5 w-5" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold">{attachment.fileName || 'Attachment'}</p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {fileType} · {formatFileSize(attachment.sizeBytes || 0)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!attachment.id || downloading}
            aria-label={`Download ${attachment.fileName || 'attachment'}`}
            title="Download file"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sky-700 transition hover:bg-sky-50 disabled:opacity-50"
          >
            {downloading
              ? <LoaderCircle className="h-4 w-4 animate-spin" />
              : <Download className="h-4 w-4" />}
          </button>
        </div>
      )}
      {isImage && previewUrl && (
        <div className="flex items-center gap-3 border-t border-sky-100 p-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold">{attachment.fileName || 'Image attachment'}</p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {fileType} · {formatFileSize(attachment.sizeBytes || 0)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!attachment.id || downloading}
            aria-label={`Download ${attachment.fileName || 'image'}`}
            title="Download image"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sky-700 transition hover:bg-sky-50 disabled:opacity-50"
          >
            {downloading
              ? <LoaderCircle className="h-4 w-4 animate-spin" />
              : <Download className="h-4 w-4" />}
          </button>
        </div>
      )}
      {downloadError && (
        <p className="border-t border-rose-100 px-3 py-1.5 text-[10px] text-rose-600">
          {downloadError}
        </p>
      )}
    </div>
  );
}

export default function ChatWindow({
  conversation,
  messages,
  currentUserId,
  wsConnected,
  loadingMessages,
  onExitConversation,
  onSendMessage,
  onUploadAttachment,
  onSendOffer,
  onAcceptOffer,
  onDeclineOffer,
}) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [offerActionLoading, setOfferActionLoading] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [attachmentError, setAttachmentError] = useState('');
  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);
  const nextAttachmentKey = useRef(0);
  const attachmentsRef = useRef(attachments);

  useEffect(() => {
    attachmentsRef.current = attachments;
  }, [attachments]);

  useEffect(() => () => {
    attachmentsRef.current.forEach((attachment) => {
      if (attachment.previewUrl) URL.revokeObjectURL(attachment.previewUrl);
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!conversation) {
    return (
      <div className="h-full rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 p-[2.5px]">
        <div className="flex h-full flex-col items-center justify-center rounded-[13.5px] bg-white/70 p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-sky-500/15 to-emerald-500/15 text-sky-600">
            <MessageSquare className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-800">Select a Conversation</h3>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            Choose a chat from the left or start a new conversation to message buyers or sellers in real time.
          </p>
        </div>
      </div>
    );
  }

  const otherParticipant =
    conversation.participantIds?.find((id) => id !== currentUserId) || 'User';
  const isSellerInConv =
    currentUserId != null &&
    conversation.sellerId != null &&
    String(currentUserId) === String(conversation.sellerId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((!text.trim() && attachments.length === 0) || sending) return;
    setSending(true);
    setAttachmentError('');
    try {
      const uploadedAttachments = [];
      for (const attachment of attachments) {
        if (attachment.uploaded) {
          uploadedAttachments.push(attachment.uploaded);
          continue;
        }

        const uploaded = await onUploadAttachment(attachment.file, (event) => {
          if (!event.total) return;
          const progress = Math.round((event.loaded * 100) / event.total);
          setAttachments((current) => current.map((item) => (
            item.key === attachment.key ? { ...item, progress } : item
          )));
        });
        uploadedAttachments.push(uploaded);
        setAttachments((current) => current.map((item) => (
          item.key === attachment.key ? { ...item, uploaded, progress: 100 } : item
        )));
      }

      await onSendMessage(text.trim(), uploadedAttachments);
      setText('');
      attachments.forEach((attachment) => {
        if (attachment.previewUrl) URL.revokeObjectURL(attachment.previewUrl);
      });
      setAttachments([]);
    } catch (error) {
      setAttachmentError(
        error.response?.data?.message || error.message || 'Unable to send your message.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleSelectFiles = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    const acceptedFiles = [];
    const rejectedFiles = [];

    selectedFiles.forEach((file) => {
      const extension = file.name.split('.').pop()?.toLowerCase();
      if (!extension || !ACCEPTED_ATTACHMENT_EXTENSIONS.has(extension)) {
        rejectedFiles.push(`${file.name}: unsupported file type`);
      } else if (file.size === 0 || file.size > MAX_ATTACHMENT_SIZE_BYTES) {
        rejectedFiles.push(`${file.name}: file must be between 1 byte and 10 MB`);
      } else {
        acceptedFiles.push(file);
      }
    });

    setAttachmentError(rejectedFiles.join('. '));
    setAttachments((current) => [
      ...current,
      ...acceptedFiles.map((file) => {
        nextAttachmentKey.current += 1;
        return {
          key: nextAttachmentKey.current,
          file,
          previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : '',
          progress: 0,
          uploaded: null,
        };
      }),
    ]);
    event.target.value = '';
  };

  const handleRemoveAttachment = (attachmentKey) => {
    setAttachments((current) => {
      const removed = current.find((attachment) => attachment.key === attachmentKey);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return current.filter((attachment) => attachment.key !== attachmentKey);
    });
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
    <div className="h-full rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 p-[2.5px]">
      <div className="flex h-full flex-col overflow-hidden rounded-[13.5px] border border-slate-300/80 bg-white/70">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-cyan-950 px-5 py-3.5 bg-gradient-to-r from-sky-800 via-cyan-800 to-emerald-800">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitConversation}
              aria-label="Exit conversation"
              title="Back to conversations"
              className="shrink-0 rounded-full p-1.5 text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={2.5} />
            </button>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-emerald-400 text-sm font-bold text-white shadow-sm">
              {otherParticipant.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-bold text-white">User #{otherParticipant.slice(-6)}</p>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                {conversation.gigId && <span>Gig: {conversation.gigId}</span>}
                {!wsConnected && (
                  <span className="font-medium text-amber-300">Reconnecting...</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setOfferModalOpen(true)}
              disabled={!isSellerInConv}
              title={!isSellerInConv ? 'Only the seller can send a custom offer' : undefined}
              className="glass-btn-secondary !px-3.5 !py-2 text-xs text-sky-700"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
              Send Custom Offer
            </button>
          </div>
        </div>

        {/* Messages List */}
        <div className="chat-message-scroll flex-1 space-y-3 overflow-y-auto px-5 py-4">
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
                      <>
                        {msg.content?.trim() && (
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
                        {msg.attachments?.map((attachment, attachmentIndex) => (
                          <ChatAttachmentCard
                            key={attachment.id || attachment.url || attachmentIndex}
                            attachment={attachment}
                          />
                        ))}
                      </>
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
          className="space-y-2 border-t border-slate-300/80 bg-white/50 px-4 py-3 backdrop-blur-md"
        >
          {attachments.length > 0 && (
            <div className="max-h-36 space-y-2 overflow-y-auto">
              {attachments.map((attachment) => (
                <div
                  key={attachment.key}
                  className="flex items-center gap-3 rounded-xl border border-sky-100 bg-white/75 p-2"
                >
                  {attachment.previewUrl ? (
                    <img
                      src={attachment.previewUrl}
                      alt=""
                      className="h-10 w-10 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-sky-500/10 to-emerald-500/10 text-sky-600">
                      {attachment.file.name.toLowerCase().endsWith('.zip')
                        ? <FileArchive className="h-5 w-5" />
                        : <FileText className="h-5 w-5" />}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-700">
                      {attachment.file.name}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {formatFileSize(attachment.file.size)}
                      {attachment.uploaded ? ' · Uploaded' : ''}
                    </p>
                    {sending && (
                      <div
                        className="mt-1 h-1 overflow-hidden rounded-full bg-sky-100"
                        role="progressbar"
                        aria-label={`Uploading ${attachment.file.name}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={attachment.progress}
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-[width]"
                          style={{ width: `${attachment.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveAttachment(attachment.key)}
                    disabled={sending}
                    aria-label={`Remove ${attachment.file.name}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {attachmentError && (
            <p role="alert" className="text-xs text-rose-600">{attachmentError}</p>
          )}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your message..."
              disabled={sending}
              className="glass-input min-w-0 flex-1"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip"
              multiple
              onChange={handleSelectFiles}
              className="hidden"
              tabIndex={-1}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={sending}
              aria-label="Attach files"
              title="Attach files"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-white/80 text-sky-700 shadow-sm transition hover:bg-sky-50 disabled:opacity-50"
            >
              <Paperclip className="h-5 w-5" />
            </button>
            <button
              type="submit"
              disabled={(!text.trim() && attachments.length === 0) || sending}
              aria-label="Send message"
              className="glass-btn-primary !h-11 !w-11 !shrink-0 !rounded-xl !border-2 !border-slate-800 !p-0 !shadow-[0_4px_0_#0f172a] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 active:!shadow-none"
            >
              {sending
                ? <LoaderCircle className="h-5 w-5 animate-spin" />
                : <Send className="h-5 w-5" />}
            </button>
          </div>
        </form>

        <CustomOfferModal
          isOpen={offerModalOpen}
          onClose={() => setOfferModalOpen(false)}
          conversation={conversation}
          onSubmitOffer={onSendOffer}
        />
      </div>
    </div>
  );
}