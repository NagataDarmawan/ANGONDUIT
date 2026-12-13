'use client';

import type React from 'react';
import { useState } from 'react';
import { Building2, Plus } from 'lucide-react';
import { usePlatforms } from '@/hooks/usePlatforms';
import { Select } from '@/components/ui/Select';
import { MasterManagerShell } from './MasterManagerShell';

const PLATFORM_TYPE_OPTIONS = [
  { value: 'Sekuritas', label: 'Sekuritas' },
  { value: 'Crypto Exchange', label: 'Crypto Exchange' },
  { value: 'Reksa Dana & Emas', label: 'Reksa Dana & Emas' },
  { value: 'Bank / RDN', label: 'Bank / RDN' },
];

export function PlatformManager() {
  const {
    platforms,
    isLoading,
    isSubmitting,
    error,
    addPlatform,
    removePlatform,
  } = usePlatforms();
  const [name, setName] = useState('');
  const [type, setType] = useState<string>('Sekuritas');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    if (await addPlatform({ name: trimmed, type })) setName('');
  };

  return (
    <MasterManagerShell
      title="Platform & Sekuritas"
      subtitle="Aplikasi investasi atau rekening di database MySQL."
      icon={<Building2 className="h-4 w-4" />}
      error={error}
      isLoading={isLoading}
      loadingText="Memuat platform..."
      emptyText="Belum ada platform terdaftar."
      deleteTitle="Hapus platform"
      items={platforms.map((item) => ({
        id: item.id,
        label: item.name,
        sublabel: item.type || '-',
      }))}
      onRemove={removePlatform}
      form={
        <form
          onSubmit={handleSubmit}
          className="mb-4 flex flex-col gap-2 sm:flex-row"
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama platform (mis. Bibit)"
            className="min-w-0 flex-1 rounded-xl border border-border-strong bg-bg-elevated px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
          <div className="flex gap-2">
            <div className="flex-1 sm:w-36">
              <Select
                value={type}
                onChange={(e) => setType(e.target.value)}
                options={PLATFORM_TYPE_OPTIONS}
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              title="Tambah Platform"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-accent px-3 py-2 text-bg-base transition hover:bg-accent-hover disabled:opacity-60"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
            </button>
          </div>
        </form>
      }
    />
  );
}