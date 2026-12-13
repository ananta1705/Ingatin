'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface CustomSelectOption {
  value: string;
  label: string;
  dotColor?: string;
  hint?: string;
}

interface CustomSelectProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  options: CustomSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  inlineMenu?: boolean;
  onChange: (value: string) => void;
}

export function CustomSelect({
  id,
  ariaLabel,
  value,
  options,
  placeholder = 'Pilih opsi',
  disabled = false,
  inlineMenu = false,
  onChange,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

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

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl border px-3.5 text-left text-sm font-semibold transition outline-none ${
          open
            ? 'border-[#1F6FD1] bg-[var(--surface-card)] ring-2 ring-[#1F6FD1]/20'
            : 'border-[var(--border-warm)] bg-[var(--surface-warm)] hover:border-[#1F6FD1]/60'
        } text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-55`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selectedOption?.dotColor ? (
            <span
              style={{ backgroundColor: selectedOption.dotColor }}
              className="h-2.5 w-2.5 shrink-0 rounded-full"
            />
          ) : null}
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-200 ${
            open ? 'rotate-180 text-[#1F6FD1]' : ''
          }`}
        />
      </button>

      {open ? (
        <ul
          role="listbox"
          aria-labelledby={id}
          className={`${
            inlineMenu
              ? 'mt-1.5 w-full'
              : 'absolute top-full right-0 left-0 z-40 mt-1.5'
          } max-h-60 overflow-y-auto rounded-2xl border border-[var(--border-warm)] bg-[var(--surface-card)] p-1.5 ingatin-shadow animate-fade-up`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition ${
                    isSelected
                      ? 'bg-[var(--pastel-peach)]/85 font-extrabold text-[var(--text-primary)]'
                      : 'font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-warm)]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {opt.dotColor ? (
                      <span
                        style={{ backgroundColor: opt.dotColor }}
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                      />
                    ) : null}
                    <span className="truncate">{opt.label}</span>
                    {opt.hint ? (
                      <span className="text-xs font-semibold text-[var(--text-secondary)]">
                        {opt.hint}
                      </span>
                    ) : null}
                  </span>
                  {isSelected ? (
                    <Check className="h-4 w-4 shrink-0 text-[#1F6FD1]" strokeWidth={2.8} />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
