import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

/**
 * Accessible glassmorphic password field with an explicit visibility toggle button.
 */
export default function PasswordInput({
  id,
  name,
  value,
  onChange,
  autoComplete = 'current-password',
  placeholder = '••••••••',
  required = false,
  minLength,
  maxLength,
  enterKeyHint,
  className = '',
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Lock
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        enterKeyHint={enterKeyHint}
        className={`glass-input pl-10 pr-12 ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-pressed={visible}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100/80 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-sky-500"
      >
        {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
