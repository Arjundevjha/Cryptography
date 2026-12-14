'use client';

import React, { useState, useMemo } from 'react';
import { Binary, RotateCcw } from 'lucide-react';

const DEFAULT_SHANNON_MSG = 'SECRET MESSAGE';

export function ShannonEntropyLab() {
  const [shannonMessage, setShannonMessage] = useState(DEFAULT_SHANNON_MSG);
  const [otpSeed, setOtpSeed] = useState(42);

  const shannonStats = useMemo(() => {
    const clean = shannonMessage.toUpperCase().replace(/[^A-Z]/g, '');
    if (clean.length === 0) return { plaintextEntropy: 0, ciphertextEntropy: 0, otpKey: '', ciphertext: '' };

    const counts: Record<string, number> = {};
    for (const ch of clean) {
      counts[ch] = (counts[ch] || 0) + 1;
    }
    let pEntropy = 0;
    for (const count of Object.values(counts)) {
      const p = count / clean.length;
      if (p > 0) pEntropy -= p * Math.log2(p);
    }

    let s = otpSeed;
    const keyChars: string[] = [];
    const cipherChars: string[] = [];
    for (let i = 0; i < clean.length; i++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const kVal = s % 26;
      keyChars.push(String.fromCharCode(65 + kVal));
      const mVal = clean.charCodeAt(i) - 65;
      const cVal = (mVal ^ kVal) % 26;
      cipherChars.push(String.fromCharCode(65 + cVal));
    }

    const cCounts: Record<string, number> = {};
    for (const ch of cipherChars) {
      cCounts[ch] = (cCounts[ch] || 0) + 1;
    }
    let cEntropy = 0;
    for (const count of Object.values(cCounts)) {
      const p = count / cipherChars.length;
      if (p > 0) cEntropy -= p * Math.log2(p);
    }

    return {
      plaintextEntropy: Number(pEntropy.toFixed(3)),
      ciphertextEntropy: Number(cEntropy.toFixed(3)),
      otpKey: keyChars.join(''),
      ciphertext: cipherChars.join(''),
    };
  }, [shannonMessage, otpSeed]);

  return (
    <div className="space-y-4">
      <p className="p-3.5 rounded-xl bg-archive-paper border border-archive-prussian/35 text-xs text-archive-ink font-sans leading-relaxed">
        Shannon proved that a One-Time Pad achieves <strong>Perfect Secrecy</strong> ($H(M|C) = H(M)$) by maximizing ciphertext entropy so that every plaintext remains equally probable to an eavesdropper.
      </p>

      <div>
        <label htmlFor="shannon-message-input" className="text-xs font-sans font-semibold text-archive-secondary block mb-1.5">
          Plaintext Input Message
        </label>
        <input
          id="shannon-message-input"
          type="text"
          value={shannonMessage}
          onChange={(e) => setShannonMessage(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-archive-paper border border-archive-rule text-archive-ink font-mono text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian transition-colors"
          placeholder="Enter message..."
        />
      </div>

      {/* Entropy Comparison Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl bg-archive-paper border border-archive-rule">
          <div className="text-xs font-sans font-semibold text-archive-secondary">Plaintext Entropy H(M)</div>
          <div className="text-xl font-bold font-mono text-archive-prussian mt-1">
            {shannonStats.plaintextEntropy}{' '}
            <span className="text-[11px] text-archive-secondary font-normal">bits/char</span>
          </div>
          <p className="text-[11px] text-archive-muted mt-1 font-sans">Contains natural language redundancy</p>
        </div>

        <div className="p-3.5 rounded-xl bg-archive-paper border border-archive-verdigris/40">
          <div className="text-xs font-sans font-semibold text-archive-verdigris">OTP Ciphertext H(C)</div>
          <div className="text-xl font-bold font-mono text-archive-verdigris mt-1">
            {shannonStats.ciphertextEntropy}{' '}
            <span className="text-[11px] text-archive-secondary font-normal">bits/char</span>
          </div>
          <p className="text-[11px] text-archive-secondary mt-1 font-sans">Uniform distribution (statistically opaque)</p>
        </div>
      </div>

      {/* One-Time Pad XOR Stream Visualizer */}
      <div className="p-3.5 rounded-xl bg-archive-paper border border-archive-rule space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-sans font-semibold flex items-center gap-1.5 text-archive-prussian">
            <Binary className="w-3.5 h-3.5" /> One-Time Pad Stream
          </span>
          <button
            onClick={() => setOtpSeed((prev) => prev + 1)}
            aria-label="Re-roll One-Time Pad keystream seed"
            className="flex items-center gap-1 text-xs font-sans text-archive-prussian hover:text-archive-prussian rounded px-1.5 py-0.5 focus-visible:ring-2 focus-visible:ring-archive-prussian focus-visible:outline-none transition-colors"
          >
            <RotateCcw className="w-3 h-3" /> Re-roll Keystream
          </button>
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between p-2 rounded bg-archive-paper">
            <span className="font-sans text-archive-muted">Plaintext (M):</span>
            <span className="font-mono text-archive-ink font-bold tracking-wider">{shannonMessage.toUpperCase()}</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded bg-archive-paper">
            <span className="font-sans text-archive-muted">Random Key (K):</span>
            <span className="font-mono text-archive-prussian font-bold tracking-wider">{shannonStats.otpKey}</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded bg-archive-verdigris-tint border border-archive-verdigris/40">
            <span className="font-sans text-archive-verdigris font-semibold">XOR Ciphertext:</span>
            <span className="font-mono text-archive-verdigris font-bold tracking-wider">{shannonStats.ciphertext}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
