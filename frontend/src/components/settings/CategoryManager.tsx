'use client';

import type React from 'react';
import { useState } from 'react';
import { FolderKanban, Plus } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { MasterManagerShell } from './MasterManagerShell';

export function CategoryManager() {
  const {
    categories,
    isLoading,
    isSubmitting,
    error,
    addCategory,
    removeCategory,
  } = useCategories();
  const [name, setName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    if (await addCategory(trimmed)) setName('');
  };

  return (
    <MasterManagerShell
      title="Kategori Instrumen"
      subtitle="Kelompok aset di database MySQL."
      icon={<FolderKanban className="h-4 w-4" />}
      error={error}
      isLoading={isLoading}
      loadingText="Memuat kategori..."
      emptyText="Belum ada kategori instrumen."
      deleteTitle="Hapus kategori"
      items={categories.map((item) => ({ id: item.id, label: item.name }))}
      onRemove={removeCategory}
      form={
        <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama kategori (mis. Reksa Dana)"
            className="min-w-0 flex-1 rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            title="Tambah Kategori"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-accent px-3 py-2 text-bg-base transition hover:bg-accent-hover disabled:opacity-60"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
          </button>
        </form>
      }
    />
  );
}