'use client';

import React, { useState } from 'react';
import { AlertTriangle, Key } from 'lucide-react';

const OFFLINE_ERROR_MSG = 'Could not reach encryption server — is the API running?';

export function HkdfView() {
  const [ikm, setIkm] = useState('shared-ecdh-secret');
  const [salt, setSalt] = useState('museum-salt');
  const [info, setInfo] = useState('tls13-session-key');
  const [length, setLength] = useState(32);
  const [res, setRes] = useState<{ prk_hex: string; okm_hex: string; blocks: string[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleDerive = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/hkdf/derive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ikm, salt, info, length, ikm_format: 'text' }),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: 'HKDF derivation failed' }));
        throw new Error(err.detail || 'HKDF derivation failed');
      }
      setRes(await response.json());
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setErrorMsg(err instanceof TypeError || !msg ? OFFLINE_ERROR_MSG : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 text-xs" data-testid="hkdf-view">
      <div className="p-3 rounded-xl bg-archive-surface border border-archive-rule space-y-2">
        <div>
          <label htmlFor="hkdf-ikm" className="block text-[11px] text-archive-ink mb-1">Input Keying Material (IKM)</label>
          <input
            id="hkdf-ikm"
            data-testid="hkdf-ikm-input"
            type="text"
            value={ikm}
            onChange={(e) => setIkm(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-archive-paper border border-archive-rule font-mono text-archive-prussian"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="hkdf-salt" className="block text-[11px] text-archive-secondary mb-1">Salt</label>
            <input
              id="hkdf-salt"
              type="text"
              value={salt}
              onChange={(e) => setSalt(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-archive-paper border border-archive-rule font-mono text-archive-ink"
            />
          </div>
          <div>
            <label htmlFor="hkdf-info" className="block text-[11px] text-archive-secondary mb-1">Context Info</label>
            <input
              id="hkdf-info"
              type="text"
              value={info}
              onChange={(e) => setInfo(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-archive-paper border border-archive-rule font-mono text-pink-300"
            />
          </div>
        </div>
        <div>
          <label htmlFor="hkdf-len" className="block text-[11px] text-archive-secondary mb-1">Output Bytes: {length}</label>
          <input
            id="hkdf-len"
            type="range"
            min={16}
            max={96}
            step={16}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full accent-archive-prussian"
          />
        </div>
        <button
          type="button"
          data-testid="hkdf-derive-btn"
          onClick={handleDerive}
          disabled={loading}
          className="w-full py-2 rounded-lg bg-archive-prussian hover:bg-archive-prussian-hover text-archive-raised font-bold flex items-center justify-center gap-1.5"
        >
          <Key className="w-3.5 h-3.5" /> Extract &amp; Expand Key
        </button>
      </div>

      {res && (
        <div className="p-3 rounded-xl bg-archive-paper border border-archive-rule space-y-2 font-mono text-[11px]" data-testid="hkdf-result">
          <div className="text-pink-300 break-all">PRK: {res.prk_hex}</div>
          <div className="text-archive-verdigris break-all">OKM: {res.okm_hex}</div>
          <div className="text-archive-muted">Expand Blocks: {res.blocks.length}</div>
        </div>
      )}

      {errorMsg && (
        <div role="alert" className="p-2.5 rounded-lg bg-archive-vermilion-tint border border-archive-vermilion/40 text-archive-vermilion flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-archive-vermilion shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
