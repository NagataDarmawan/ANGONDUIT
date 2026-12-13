'use client';

import type React from 'react';
import { Trash2 } from 'lucide-react';

interface MasterItem {
  id: string;
  label: string;
  sublabel?: string;
}

interface MasterManagerShellProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  error: string | null;
  isLoading: boolean;
  loadingText: string;
  emptyText: string;
  deleteTitle: string;
  items: MasterItem[];
  onRemove: (id: string) => void;
  form: React.ReactNode;
}

export function MasterManagerShell({
  title,
  subtitle,
  icon,
  error,
  isLoading,
  loadingText,
  emptyText,
  deleteTitle,
  items,
  onRemove,
  form,
}: MasterManagerShellProps) {
  return (
    <div className="flex flex-col rounded-2xl border border-border-subtle bg-bg-surface p-5">
      <div className="mb-4 flex items-center gap-3 border-b border-border-subtle pb-3.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          {icon}
        </div>
        <div>
          <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
          <p className="text-[11px] text-text-muted">{subtitle}</p>
        </div>
      </div>

      {error && (
        <p className="mb-3 rounded-xl border border-loss/30 bg-loss-soft px-3 py-2 text-[11px] text-loss">
          {error}
        </p>
      )}

      {form}

      <div className="flex-1 divide-y divide-border-subtle/50 overflow-y-auto">
        {isLoading ? (
          <p className="py-6 text-center text-xs text-text-muted">
            {loadingText}
          </p>
        ) : items.length === 0 ? (
          <p className="py-6 text-center text-xs text-text-muted">{emptyText}</p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between py-2.5 text-xs"
            >
              {item.sublabel ? (
                <div className="flex flex-col">
                  <span className="font-medium text-text-primary">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-text-muted">
                    {item.sublabel}
                  </span>
                </div>
              ) : (
                <span className="font-medium text-text-primary">
                  {item.label}
                </span>
              )}

              <button
                type="button"
                onClick={() => onRemove(item.id)}
                title={deleteTitle}
                className="rounded-lg p-1.5 text-text-muted transition hover:bg-loss-soft hover:text-loss"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}