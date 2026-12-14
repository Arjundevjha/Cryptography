'use client';

import React, { useState } from 'react';
import { Cpu, AlertTriangle, Play, CheckCircle2, XCircle } from 'lucide-react';

const OFFLINE_ERROR_MSG = 'Could not reach encryption server — is the API running?';

interface MlKemDemoResponse {
  q: number;
  n: number;
  noise_bound: number;
  public_key: { A: number[][]; t: number[] };
  secret_key: { s: number[]; e: number[] };
  ciphertext: { u: number[]; v: number };
  encapsulation: {
    r: number[];
    e1: number[];
    e2: number;
    message_bit: number;
    shared_secret_hex: string;
  };
  decapsulation: {
    noisy_diff: number;
    centered_diff: number;
    recovered_bit: number;
    shared_secret_hex: string;
  };
  match: boolean;
}

export function PostQuantumKemView() {
  const [messageBit, setMessageBit] = useState<0 | 1>(1);
  const [noiseBound, setNoiseBound] = useState<number>(2);
  const [stage, setStage] = useState<1 | 2 | 3>(3);
  const [result, setResult] = useState<MlKemDemoResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRunKem = async (targetStage: 1 | 2 | 3 = 3) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/mlkem/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message_bit: messageBit,
          noise_bound: noiseBound,
          n: 4,
          q: 3329,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'ML-KEM demo failed' }));
        throw new Error(err.detail || 'ML-KEM demo failed');
      }
      const data: MlKemDemoResponse = await res.json();
      setResult(data);
      setStage(targetStage);
    } catch (err: unknown) {
      setErrorMsg(err instanceof TypeError || !(err instanceof Error) || !err.message ? OFFLINE_ERROR_MSG : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 text-xs" data-testid="post-quantum-kem-view">
      {/* Parameters */}
      <div className="p-3 rounded-xl bg-archive-surface border border-archive-rule space-y-2.5">
        <div className="font-display font-semibold text-archive-prussian flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5" /> Lattice LWE / ML-KEM Parameters (q=3329, n=4)
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <span id="mlkem-bit-label" className="block text-[11px] text-archive-secondary mb-1">
              Encapsulated Bit:
            </span>
            <div
              role="group"
              aria-labelledby="mlkem-bit-label"
              className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-archive-paper border border-archive-rule"
            >
              {([0, 1] as const).map((bit) => (
                <button
                  key={bit}
                  type="button"
                  data-testid={`mlkem-bit-${bit}`}
                  aria-pressed={messageBit === bit}
                  aria-label={`Set message bit to ${bit}`}
                  onClick={() => setMessageBit(bit)}
                  className={`py-1 rounded font-mono font-bold transition-colors focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:outline-none ${
                    messageBit === bit ? 'bg-archive-prussian text-archive-raised' : 'text-archive-secondary hover:text-archive-ink'
                  }`}
                >
                  {bit}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="mlkem-noise-bound" className="block text-[11px] text-archive-secondary mb-1">
              Noise Bound (e):
            </label>
            <input
              id="mlkem-noise-bound"
              type="number"
              min={0}
              max={500}
              data-testid="mlkem-noise-bound"
              value={noiseBound}
              onChange={(e) => setNoiseBound(Math.max(0, Math.min(500, parseInt(e.target.value, 10) || 0)))}
              className="w-full px-2.5 py-1 rounded-lg bg-archive-paper border border-archive-rule font-mono text-archive-ink focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          data-testid="mlkem-run-btn"
          onClick={() => handleRunKem(3)}
          disabled={loading}
          aria-label="Run ML-KEM Keygen, Encapsulate, and Decapsulate"
          className="w-full py-2 rounded-xl bg-archive-prussian hover:bg-archive-prussian-hover text-archive-raised font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:outline-none"
        >
          <Play className="w-3.5 h-3.5 fill-archive-raised" /> Run Keygen → Encapsulate → Decapsulate
        </button>
      </div>

      {errorMsg && (
        <div role="alert" aria-live="assertive" className="p-2.5 rounded-lg bg-archive-vermilion-tint border border-archive-vermilion/40 text-archive-vermilion flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-archive-vermilion shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {result && (
        <div className="space-y-2" data-testid="mlkem-results">
          {/* Phase selector */}
          <div className="grid grid-cols-3 gap-1 bg-archive-paper p-1 rounded-lg border border-archive-rule">
            {[
              { id: 1 as const, label: '1. Keygen' },
              { id: 2 as const, label: '2. Encapsulate' },
              { id: 3 as const, label: '3. Decapsulate' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStage(tab.id)}
                aria-pressed={stage === tab.id}
                aria-label={`View ML-KEM ${tab.label}`}
                className={`py-1 rounded text-[11px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:outline-none ${
                  stage === tab.id ? 'bg-archive-prussian text-archive-raised' : 'text-archive-secondary hover:text-archive-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {stage === 1 && (
            <div className="p-2.5 rounded-lg bg-archive-paper border border-archive-rule space-y-1 font-mono text-[11px]">
              <div className="text-archive-prussian font-sans font-semibold">Alice Keygen (t = A·s + e mod q)</div>
              <div className="text-archive-secondary">Public t: [{result.public_key.t.join(', ')}]</div>
              <div className="text-archive-muted">Secret s: [{result.secret_key.s.join(', ')}]</div>
              <div className="text-archive-muted">Noise e: [{result.secret_key.e.join(', ')}]</div>
            </div>
          )}

          {stage === 2 && (
            <div className="p-2.5 rounded-lg bg-archive-paper border border-archive-rule space-y-1 font-mono text-[11px]">
              <div className="text-archive-prussian font-sans font-semibold">Bob Encapsulates (with noise e₁, e₂)</div>
              <div className="text-archive-secondary">Ciphertext u: [{result.ciphertext.u.join(', ')}]</div>
              <div className="text-archive-secondary">Ciphertext v: {result.ciphertext.v}</div>
              <div className="text-archive-verdigris truncate">Bob Secret: {result.encapsulation.shared_secret_hex}</div>
            </div>
          )}

          {stage === 3 && (
            <div className="p-2.5 rounded-lg bg-archive-paper border border-archive-rule space-y-1 font-mono text-[11px]">
              <div className="text-archive-prussian font-sans font-semibold">Alice Decapsulates (v − s·u mod q)</div>
              <div className="text-archive-secondary">
                Noisy diff: {result.decapsulation.noisy_diff} (centered: {result.decapsulation.centered_diff})
              </div>
              <div className="text-archive-ink">
                Recovered bit: <span className="text-archive-prussian font-bold">{result.decapsulation.recovered_bit}</span>
              </div>
              <div className="text-archive-verdigris truncate">Alice Secret: {result.decapsulation.shared_secret_hex}</div>
            </div>
          )}

          <div
            data-testid="mlkem-match-badge"
            aria-live="polite"
            className={`p-2.5 rounded-lg border font-sans font-semibold flex items-center justify-between ${
              result.match
                ? 'bg-archive-verdigris-tint border-archive-verdigris/40 text-archive-verdigris'
                : 'bg-archive-vermilion-tint border-archive-vermilion/40 text-archive-vermilion'
            }`}
          >
            <span className="flex items-center gap-1.5">
              {result.match ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {result.match ? 'SHARED SECRET MATCHED' : 'DECAPSULATION ERROR (Noise Overflow)'}
            </span>
            <span className="font-mono text-[10px]">
              bit {result.encapsulation.message_bit} → {result.decapsulation.recovered_bit}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
