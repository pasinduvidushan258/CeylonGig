import { Check, Clock, RefreshCw, Sparkles, X } from 'lucide-react';

const STATUS_BADGE = {
  PENDING: 'border-sky-200 bg-sky-50 text-sky-700',
  ACCEPTED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  DECLINED: 'border-rose-200 bg-rose-50 text-rose-700',
  EXPIRED: 'border-slate-200 bg-slate-100 text-slate-500',
};

export default function CustomOfferCard({
  offer,
  currentUserId,
  onAccept,
  onDecline,
  actionLoading,
}) {
  if (!offer) return null;

  const isBuyer = currentUserId === offer.buyerId;
  const isPending = offer.status === 'PENDING';
  const badgeStyle = STATUS_BADGE[offer.status] || STATUS_BADGE.PENDING;

  return (
    <div className="mt-2 w-full max-w-sm rounded-2xl border border-sky-200/80 bg-white/85 p-4 text-slate-800 shadow-md shadow-sky-500/10 backdrop-blur-md">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-sky-600">
          <Sparkles className="h-3.5 w-3.5" />
          Custom Offer
        </div>
        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle}`}>
          {offer.status}
        </span>
      </div>

      <h4 className="mt-2 text-sm font-bold text-slate-800">{offer.gigTitle}</h4>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{offer.description}</p>

      <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2">
        <span className="text-xs font-medium text-slate-500">Offer Price</span>
        <span className="bg-gradient-to-r from-sky-600 to-emerald-600 bg-clip-text text-base font-bold text-transparent">
          {offer.currency || 'LKR'} {Number(offer.price || 0).toLocaleString('en-LK', { minimumFractionDigits: 2 })}
        </span>
      </div>

      <div className="mt-2.5 flex items-center gap-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-sky-500" />
          {offer.deliveryDays} {offer.deliveryDays === 1 ? 'day' : 'days'} delivery
        </span>
        <span className="inline-flex items-center gap-1">
          <RefreshCw className="h-3.5 w-3.5 text-emerald-500" />
          {offer.revisions} {offer.revisions === 1 ? 'revision' : 'revisions'}
        </span>
      </div>

      {isBuyer && isPending && (
        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            disabled={actionLoading}
            onClick={() => onAccept(offer.offerId)}
            className="glass-btn-primary flex-1 !py-2 text-xs"
          >
            <Check className="h-3.5 w-3.5" />
            Accept Offer
          </button>
          <button
            type="button"
            disabled={actionLoading}
            onClick={() => onDecline(offer.offerId)}
            className="glass-btn-secondary !py-2 text-xs text-rose-600 hover:border-rose-200 hover:text-rose-700"
          >
            <X className="h-3.5 w-3.5" />
            Decline
          </button>
        </div>
      )}
    </div>
  );
}