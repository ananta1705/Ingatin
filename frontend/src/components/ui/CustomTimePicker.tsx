'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Clock } from 'lucide-react';

interface CustomTimePickerProps {
  value: string;
  disabled?: boolean;
  ariaLabel?: string;
  inlinePanel?: boolean;
  onChange: (nextTime: string) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINUTES = Array.from({ length: 12 }, (_, i) =>
  String(i * 5).padStart(2, '0'),
);
const TIME_PRESETS = ['08:00', '09:00', '10:00', '17:00', '19:00', '20:00'];

export function CustomTimePicker({
  value,
  disabled = false,
  ariaLabel = 'Pilih jam',
  inlinePanel = false,
  onChange,
}: CustomTimePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [hour = '09', minute = '00'] = value.split(':');

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const minuteOptions = MINUTES.includes(minute)
    ? MINUTES
    : [...MINUTES, minute].sort();

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3 text-sm font-extrabold transition ${
          open
            ? 'border-[#1F6FD1] bg-[var(--surface-card)] ring-2 ring-[#1F6FD1]/20'
            : 'border-[var(--border-warm)] bg-[var(--surface-card)] hover:border-[#1F6FD1]/60'
        } text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-50`}
      >
        <Clock className="h-4 w-4 text-[#1F6FD1]" />
        <span className="tabular-nums">{value}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[var(--text-secondary)] transition-transform ${
            open ? 'rotate-180 text-[#1F6FD1]' : ''
          }`}
        />
      </button>

      {open ? (
        <div
          className={`${
            inlinePanel
              ? 'mt-2 w-full sm:w-64'
              : 'absolute top-full right-0 z-40 mt-2 w-64'
          } rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-card)] p-3 ingatin-shadow animate-fade-up`}
        >
          <div className="flex flex-wrap gap-1.5 pb-2.5 border-b border-[var(--border-warm)]">
            {TIME_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  onChange(preset);
                  setOpen(false);
                }}
                className={`rounded-full px-2.5 py-1 text-xs font-extrabold transition ${
                  value === preset
                    ? 'bg-[#1F6FD1] text-white'
                    : 'bg-[var(--surface-warm)] text-[var(--text-primary)] hover:bg-[var(--pastel-peach)]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <div>
              <p className="mb-1 text-center text-[11px] font-extrabold uppercase text-[var(--text-secondary)]">
                Jam
              </p>
              <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                {HOURS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => onChange(`${h}:${minute}`)}
                    className={`w-full rounded-xl py-1.5 text-center text-xs font-extrabold tabular-nums transition ${
                      h === hour
                        ? 'bg-[var(--pastel-peach)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-warm)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1 text-center text-[11px] font-extrabold uppercase text-[var(--text-secondary)]">
                Menit
              </p>
              <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                {minuteOptions.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      onChange(`${hour}:${m}`);
                      setOpen(false);
                    }}
                    className={`w-full rounded-xl py-1.5 text-center text-xs font-extrabold tabular-nums transition ${
                      m === minute
                        ? 'bg-[var(--pastel-peach)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-warm)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
