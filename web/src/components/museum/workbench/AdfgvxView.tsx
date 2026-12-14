'use client';

import React, { useState } from 'react';
import { AlertTriangle, Lock, Unlock } from 'lucide-react';

const OFFLINE_ERROR_MSG = 'Could not reach encryption server — is the API running?';

export function AdfgvxView() {
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [text, setText] = useState('ATTACK AT 1200');
  const [transKey, setTransKey] = useState('PRIVACY');
  const [fractionated, setFractionated] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRun = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const endpoint = mode === 'encrypt' ? '/api/adfgvx/encrypt' : '/api/adfgvx/decrypt';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, transposition_key: transKey }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'ADFGVX request failed' }));
        throw new Error(err.detail || 'ADFGVX request failed');
      }
      const data = await res.json();
      setFractionated(data.fractionated || '');
      setResult(mode === 'encrypt' ? data.ciphertext : data.plaintext);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setErrorMsg(err instanceof TypeError || !msg ? OFFLINE_ERROR_MSG : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 text-xs" data-testid="adfgvx-view">
      <div className="flex rounded-lg p-1 bg-archive-surface border border-archive-rule gap-1">
        <button
          type="button"
          data-testid="adfgvx-mode-encrypt"
          onClick={() => setMode('encrypt')}
          className={`flex-1 py-1.5 rounded-md font-semibold flex items-center justify-center gap-1 ${
            mode === 'encrypt' ? 'bg-archive-prussian text-archive-raised' : 'text-archive-secondary'
          }`}
        >
          <Lock className="w-3 h-3" /> Encrypt
        </button>
        <button
          type="button"
          data-testid="adfgvx-mode-decrypt"
          onClick={() => setMode('decrypt')}
          className={`flex-1 py-1.5 rounded-md font-semibold flex items-center justify-center gap-1 ${
            mode === 'decrypt' ? 'bg-archive-prussian text-archive-raised' : 'text-archive-secondary'
          }`}
        >
          <Unlock className="w-3 h-3" /> Decrypt
        </button>
      </div>

      <div className="p-3 rounded-xl bg-archive-surface border border-archive-rule space-y-2">
        <div>
          <label htmlFor="adfgvx-text" className="block text-[11px] text-archive-ink mb-1">
            {mode === 'encrypt' ? 'Alphanumeric Plaintext' : 'ADFGVX Ciphertext'}
          </label>
          <input
            id="adfgvx-text"
            data-testid="adfgvx-text-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-archive-paper border border-archive-rule font-mono text-archive-prussian"
          />
        </div>
        <div>
          <label htmlFor="adfgvx-key" className="block text-[11px] text-archive-secondary mb-1">
            Transposition Key
          </label>
          <input
            id="adfgvx-key"
            data-testid="adfgvx-key-input"
            type="text"
            value={transKey}
            onChange={(e) => setTransKey(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-archive-paper border border-archive-rule font-mono text-archive-ink"
          />
        </div>
        <button
          type="button"
          data-testid="adfgvx-run-btn"
          onClick={handleRun}
          disabled={loading}
          className="w-full py-2 rounded-lg bg-archive-prussian hover:bg-archive-prussian-hover text-archive-raised font-bold"
        >
          {mode === 'encrypt' ? 'Fractionate & Transpose' : 'Untranspose & Decode'}
        </button>
      </div>

      {result && (
        <div className="p-3 rounded-xl bg-archive-paper border border-archive-rule space-y-1.5 font-mono" data-testid="adfgvx-result">
          {fractionated && (
            <div className="text-[11px] text-lime-300 break-all">
              6×6 Fractionated: {fractionated}
            </div>
          )}
          <div className="text-sm text-archive-prussian break-all">{result}</div>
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
