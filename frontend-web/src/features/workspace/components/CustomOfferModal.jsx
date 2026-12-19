import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import AlertBanner from '../../../components/ui/AlertBanner';
import { extractApiError } from '../../../utils/apiError';

export default function CustomOfferModal({
  isOpen,
  onClose,
  conversation,
  onSubmitOffer,
}) {
  const [form, setForm] = useState({
    gigId: conversation?.gigId || '',
    gigTitle: '',
    description: '',
    price: '5000',
    deliveryDays: '3',
    revisions: '2',
    validDays: '7',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await onSubmitOffer({
        conversationId: conversation.id,
        gigId: form.gigId.trim() || 'custom-gig',
        gigTitle: form.gigTitle.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        deliveryDays: Number(form.deliveryDays),
        revisions: Number(form.revisions),
        validDays: Number(form.validDays),
      });
      onClose();
    } catch (err) {
      setError(extractApiError(err, 'Failed to send custom offer.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 px-4 backdrop-blur-sm">
      <div className="glass-card w-full max-w-lg p-6">
        <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-500 to-emerald-500 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Create Custom Offer</h3>
              <p className="text-xs text-slate-500">Send a tailored price & timeline proposal</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <AlertBanner type="error" message={error} className="mt-4" />

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Gig Title</label>
            <input
              name="gigTitle"
              required
              value={form.gigTitle}
              onChange={handleChange}
              placeholder="e.g., Modern Business Logo Design"
              className="glass-input"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Gig ID</label>
            <input
              name="gigId"
              required
              value={form.gigId}
              onChange={handleChange}
              placeholder="e.g., gig_001"
              className="glass-input"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Offer Description</label>
            <textarea
              name="description"
              required
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe deliverables, scope, and source files..."
              className="glass-input resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="mb-1 block text-xs font-semibold text-slate-600">Price (LKR)</label>
              <input
                name="price"
                type="number"
                min="500"
                step="0.01"
                required
                value={form.price}
                onChange={handleChange}
                className="glass-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Days</label>
              <input
                name="deliveryDays"
                type="number"
                min="1"
                max="90"
                required
                value={form.deliveryDays}
                onChange={handleChange}
                className="glass-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Revisions</label>
              <input
                name="revisions"
                type="number"
                min="0"
                max="20"
                required
                value={form.revisions}
                onChange={handleChange}
                className="glass-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Valid (Days)</label>
              <input
                name="validDays"
                type="number"
                min="1"
                max="30"
                required
                value={form.validDays}
                onChange={handleChange}
                className="glass-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="glass-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="glass-btn-primary">
              {submitting ? 'Sending...' : 'Send Offer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}