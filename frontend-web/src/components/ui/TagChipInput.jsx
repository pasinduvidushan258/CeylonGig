import { useState } from 'react';
import { Plus, X } from 'lucide-react';

export default function TagChipInput({
  label,
  items = [],
  onChange,
  placeholder = 'Type and press Enter',
  maxItems = 20,
  tone = 'emerald', // 'emerald' | 'sky'
}) {
  const [draft, setDraft] = useState('');

  const chipStyle =
    tone === 'sky'
      ? 'border-sky-200/80 bg-sky-50/80 text-sky-700'
      : 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700';

  const addItem = () => {
    const value = draft.trim();
    if (!value) return;
    if (items.length >= maxItems) return;
    if (items.some((item) => item.toLowerCase() === value.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...items, value.slice(0, 50)]);
    setDraft('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addItem();
    }
  };

  const removeItem = (target) => {
    onChange(items.filter((item) => item !== target));
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700">{label}</label>
        <span className="text-xs text-slate-400">
          {items.length} / {maxItems}
        </span>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          maxLength={50}
          disabled={items.length >= maxItems}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={items.length >= maxItems ? `Maximum ${maxItems} reached` : placeholder}
          className="glass-input flex-1"
        />
        <button
          type="button"
          onClick={addItem}
          disabled={!draft.trim() || items.length >= maxItems}
          className="glass-btn-secondary shrink-0 px-3.5"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </div>

      {items.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {items.map((item) => (
            <span
              key={item}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-sm ${chipStyle}`}
            >
              {item}
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => removeItem(item)}
                className="rounded-full p-0.5 transition hover:bg-white/70"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
