'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Lock,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  createInitialRatchetSession,
  getMessageSecurityStatus,
  sendRatchetMessage,
  SIGNAL_ILLUSTRATIVE_NOTICE,
  toggleKeyCompromise,
  type MessageSecurityStatus,
  type RatchetParty,
  type RatchetSessionState,
} from '@/src/data/signalWalkthrough';
import { EXHIBIT_CATALOG, type ExhibitCatalogEntry } from '@/src/data/exhibitCatalog';

const SIMULATOR_EXHIBIT_IDS = ['ecc', 'diffie-hellman', 'hkdf', 'hmac-hash', 'aes-gcm'];

const SAMPLE_PROMPTS: Record<RatchetParty, string[]> = {
  alice: [
    'Confirming key fingerprint matches.',
    'Sending second message on the same chain.',
    'Fresh reply after DH ratchet rotation.',
  ],
  bob: [
    'Acknowledged — rotating my ephemeral DH key.',
    'Follow-up on Bob’s symmetric chain.',
    'Archive vault locked; session healed.',
  ],
};

function statusLabel(status: MessageSecurityStatus): string {
  switch (status) {
    case 'forward-secret':
      return 'Protected (Forward Secrecy)';
    case 'exposed':
      return 'Exposed to Attacker';
    case 'healed':
      return 'Healed (Post-Compromise Security)';
    default:
      return 'Confidential (AEAD)';
  }
}

function statusBadgeClass(status: MessageSecurityStatus): string {
  switch (status) {
    case 'forward-secret':
    case 'healed':
      return 'border-archive-verdigris/40 bg-archive-verdigris-tint text-archive-verdigris';
    case 'exposed':
      return 'border-archive-vermilion/40 bg-archive-vermilion-tint text-archive-vermilion';
    default:
      return 'border-archive-rule bg-archive-surface text-archive-secondary';
  }
}

/**
 * Interactive Double Ratchet & Key Compromise Simulator.
 * Demonstrates Symmetric-Key Ratcheting (Forward Secrecy) and DH Ratcheting
 * (Post-Compromise Security / Self-Healing) using deterministic synthetic keys.
 */
export function DoubleRatchetSimulator() {
  const [session, setSession] = useState<RatchetSessionState>(() => createInitialRatchetSession());
  const [activeSender, setActiveSender] = useState<RatchetParty>('bob');
  const [draft, setDraft] = useState('');

  const relatedExhibits = useMemo(() => {
    const map = new Map<string, ExhibitCatalogEntry>();
    for (const entry of EXHIBIT_CATALOG) {
      map.set(entry.id, entry);
    }
    return SIMULATOR_EXHIBIT_IDS.map((id) => map.get(id)).filter(
      (entry): entry is ExhibitCatalogEntry => Boolean(entry)
    );
  }, []);

  const willTriggerDhRatchet =
    session.lastSender !== null && session.lastSender !== activeSender;

  const isCompromised = Boolean(session.compromise?.active);
  const isHealed =
    isCompromised &&
    session.compromise !== null &&
    session.dhEpoch > session.compromise.compromisedEpoch;

  const handleSend = (sender: RatchetParty, text?: string) => {
    const samplePool = SAMPLE_PROMPTS[sender];
    const fallback = samplePool[session.messages.length % samplePool.length];
    const messageText = (text ?? draft).trim() || fallback;
    setSession((prev) => sendRatchetMessage(prev, sender, messageText));
    setDraft('');
  };

  const handleToggleCompromise = () => {
    setSession((prev) => toggleKeyCompromise(prev));
  };

  const handleReset = () => {
    setSession(createInitialRatchetSession());
    setActiveSender('bob');
    setDraft('');
  };

  return (
    <div className="space-y-6">
      {/* Illustrative notice */}
      <div
        data-testid="ratchet-illustrative-notice"
        className="border border-archive-rule bg-archive-surface px-4 py-3 text-xs text-archive-secondary leading-relaxed"
      >
        <strong className="font-semibold text-archive-vermilion">
          Deterministic Educational Simulation:
        </strong>{' '}
        {SIGNAL_ILLUSTRATIVE_NOTICE} Every key update below follows the Signal Double Ratchet state
        transitions without real cryptographic primitives or network transport.
      </div>

      {/* Key Compromise Control & Live Security Verdict Bar */}
      <div
        data-testid="compromise-status-banner"
        className={`border p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
          !isCompromised
            ? 'border-archive-rule bg-archive-raised'
            : isHealed
              ? 'border-archive-verdigris bg-archive-verdigris-tint'
              : 'border-archive-vermilion bg-archive-vermilion-tint'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          {!isCompromised ? (
            <ShieldCheck className="w-5 h-5 text-archive-verdigris shrink-0 mt-0.5" aria-hidden="true" />
          ) : isHealed ? (
            <ShieldCheck className="w-5 h-5 text-archive-verdigris shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-archive-vermilion shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="space-y-1">
            <p
              aria-live="polite"
              className={`text-sm font-semibold ${
                !isCompromised
                  ? 'text-archive-ink'
                  : isHealed
                    ? 'text-archive-verdigris'
                    : 'text-archive-vermilion'
              }`}
            >
              {!isCompromised && 'Session Healthy — No Key State Compromised'}
              {isCompromised &&
                !isHealed &&
                `Key State Compromised at Epoch ${session.compromise?.compromisedEpoch} — Attacker Holds Current Chain Key`}
              {isCompromised &&
                isHealed &&
                `Self-Healed at Epoch ${session.dhEpoch} — Fresh DH Ratchet Locked Attacker Out`}
            </p>
            <p className="text-xs text-archive-secondary leading-relaxed max-w-[70ch]">
              {!isCompromised &&
                'Send messages as Alice or Bob to observe Symmetric vs. DH Ratchet steps, or trigger a simulated key compromise to test Forward Secrecy and Post-Compromise Security.'}
              {isCompromised &&
                !isHealed &&
                `Past messages (#1–#${session.compromise?.compromisedAtMessageCount}) stay safe via Forward Secrecy, but new messages in Epoch ${session.dhEpoch} are exposed. Send a message from ${session.lastSender === 'alice' ? 'Bob' : 'Alice'} to trigger a DH Ratchet and heal the channel.`}
              {isCompromised &&
                isHealed &&
                'The turn change generated a fresh ephemeral X25519 key pair unknown to the attacker, re-seeding the Root Key (Post-Compromise Security) while earlier messages remained protected by Forward Secrecy.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="toggle-compromise-btn"
            aria-pressed={isCompromised}
            onClick={handleToggleCompromise}
            className={`inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian ${
              isCompromised
                ? 'border-archive-ink bg-archive-ink text-archive-raised hover:bg-archive-secondary'
                : 'border-archive-vermilion bg-archive-vermilion text-archive-raised hover:opacity-90'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isCompromised ? 'Clear Key Compromise' : 'Simulate Key Compromise'}
            </span>
          </button>

          <button
            type="button"
            data-testid="reset-ratchet-btn"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-paper px-3 py-2 text-xs font-medium text-archive-ink hover:border-archive-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Live Ratchet State Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Current Ratchet Keys & Composer */}
        <div className="lg:col-span-5 space-y-5">
          <section
            aria-label="Current Double Ratchet key state"
            data-testid="ratchet-key-state"
            className="border border-archive-ink bg-archive-raised p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 border-b border-archive-rule pb-3">
              <h3 className="font-display text-lg font-medium text-archive-ink">
                Live Ratchet State
              </h3>
              <span
                data-testid="ratchet-epoch-badge"
                className="border border-archive-prussian/30 bg-archive-prussian-tint px-2.5 py-0.5 text-xs font-mono font-semibold text-archive-prussian tabular-nums"
              >
                DH Epoch {session.dhEpoch}
              </span>
            </div>

            <dl className="space-y-3 text-xs">
              <div className="space-y-1">
                <dt className="font-mono font-semibold text-archive-prussian flex items-center justify-between">
                  <span>Root Key (RK_{session.dhEpoch})</span>
                  <span className="text-[11px] font-normal text-archive-muted">HKDF-SHA-256</span>
                </dt>
                <dd
                  data-testid="ratchet-root-key"
                  className="font-mono text-archive-ink bg-archive-paper border border-archive-rule-subtle px-2.5 py-1.5 break-all"
                >
                  {session.rootKeyHex}
                </dd>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-archive-rule">
                <div className="space-y-1">
                  <dt className="font-mono font-semibold text-archive-ink">
                    Alice DH Public
                  </dt>
                  <dd className="font-mono text-[11px] text-archive-secondary bg-archive-paper border border-archive-rule-subtle px-2 py-1 break-all">
                    {session.aliceDhPublicHex}
                  </dd>
                  <dt className="font-mono text-[11px] text-archive-muted pt-1">
                    Alice Chain (N={session.aliceMessageCount})
                  </dt>
                  <dd
                    data-testid="alice-chain-key"
                    className="font-mono text-[11px] text-archive-ink bg-archive-paper border border-archive-rule-subtle px-2 py-1 break-all"
                  >
                    {session.aliceChainKeyHex}
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="font-mono font-semibold text-archive-ink">
                    Bob DH Public
                  </dt>
                  <dd className="font-mono text-[11px] text-archive-secondary bg-archive-paper border border-archive-rule-subtle px-2 py-1 break-all">
                    {session.bobDhPublicHex}
                  </dd>
                  <dt className="font-mono text-[11px] text-archive-muted pt-1">
                    Bob Chain (N={session.bobMessageCount})
                  </dt>
                  <dd
                    data-testid="bob-chain-key"
                    className="font-mono text-[11px] text-archive-ink bg-archive-paper border border-archive-rule-subtle px-2 py-1 break-all"
                  >
                    {session.bobChainKeyHex}
                  </dd>
                </div>
              </div>

              <div className="pt-2 border-t border-archive-rule flex items-center justify-between text-[11px] font-mono">
                <span className="text-archive-muted">Attacker Knowledge</span>
                <span
                  data-testid="attacker-knowledge"
                  className={
                    !isCompromised
                      ? 'text-archive-verdigris font-semibold'
                      : isHealed
                        ? 'text-archive-verdigris font-semibold'
                        : 'text-archive-vermilion font-semibold'
                  }
                >
                  {!isCompromised && 'None (Ciphertext Only)'}
                  {isCompromised && !isHealed && `Holds Epoch ${session.compromise?.compromisedEpoch} RK + CK`}
                  {isCompromised && isHealed && `Evicted (Stale Epoch ${session.compromise?.compromisedEpoch})`}
                </span>
              </div>
            </dl>
          </section>

          {/* Message Composer */}
          <section
            aria-label="Send simulated message"
            className="border border-archive-rule bg-archive-raised p-5 space-y-4"
          >
            <div className="space-y-1">
              <h3 className="font-display text-lg font-medium text-archive-ink">
                Send Next Message
              </h3>
              <p className="text-xs text-archive-secondary">
                Choose who speaks next. Repeating the same sender advances only the Symmetric
                Ratchet; switching senders triggers a DH Ratchet step.
              </p>
            </div>

            <div
              role="group"
              aria-label="Select message sender"
              className="grid grid-cols-2 border border-archive-rule bg-archive-paper"
            >
              <button
                type="button"
                aria-pressed={activeSender === 'alice'}
                onClick={() => setActiveSender('alice')}
                className={`px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian ${
                  activeSender === 'alice'
                    ? 'bg-archive-ink text-archive-raised'
                    : 'text-archive-secondary hover:bg-archive-wash hover:text-archive-ink'
                }`}
              >
                Alice → Bob
              </button>
              <button
                type="button"
                aria-pressed={activeSender === 'bob'}
                onClick={() => setActiveSender('bob')}
                className={`px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-archive-prussian ${
                  activeSender === 'bob'
                    ? 'bg-archive-ink text-archive-raised'
                    : 'text-archive-secondary hover:bg-archive-wash hover:text-archive-ink'
                }`}
              >
                Bob → Alice
              </button>
            </div>

            {/* Next-step prediction pill */}
            <div
              data-testid="next-step-preview"
              className={`border px-3 py-2 text-xs flex items-center gap-2 ${
                willTriggerDhRatchet
                  ? 'border-archive-prussian/35 bg-archive-prussian-tint text-archive-prussian'
                  : 'border-archive-rule bg-archive-surface text-archive-secondary'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {willTriggerDhRatchet
                  ? `Turn change: triggers DH Ratchet (Epoch ${session.dhEpoch + 1}) + fresh KDF chain${
                      isCompromised && !isHealed ? ' — heals compromise' : ''
                    }.`
                  : `Same sender: advances Symmetric-Key Ratchet only (Epoch ${session.dhEpoch}).`}
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(activeSender);
              }}
              className="space-y-3"
            >
              <label htmlFor="ratchet-message-input" className="sr-only">
                Message plaintext
              </label>
              <input
                id="ratchet-message-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Type a message as ${activeSender === 'alice' ? 'Alice' : 'Bob'} (or leave blank for sample)...`}
                className="w-full border border-archive-rule bg-archive-paper px-3 py-2 text-xs sm:text-sm text-archive-ink placeholder:text-archive-muted focus:border-archive-prussian focus:outline-none focus:ring-2 focus:ring-archive-prussian/20"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  data-testid="send-ratchet-message-btn"
                  className="inline-flex items-center gap-2 bg-archive-prussian px-4 py-2 text-xs sm:text-sm font-medium text-archive-raised hover:bg-archive-prussian-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Send as {activeSender === 'alice' ? 'Alice' : 'Bob'}</span>
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right: Ratchet Message Ledger */}
        <section
          aria-label="Double Ratchet message transcript"
          data-testid="ratchet-transcript"
          className="lg:col-span-7 border border-archive-rule bg-archive-raised p-5 space-y-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-archive-rule pb-3">
            <h3 className="font-display text-lg sm:text-xl font-medium text-archive-ink">
              Message &amp; Ratchet Ledger
            </h3>
            <span className="text-xs font-mono text-archive-muted tabular-nums">
              {session.messages.length} {session.messages.length === 1 ? 'message' : 'messages'}
            </span>
          </div>

          <ol className="divide-y divide-archive-rule">
            {session.messages.map((msg) => {
              const status = getMessageSecurityStatus(msg, session.compromise);
              const isExposed = status === 'exposed';

              return (
                <li
                  key={msg.id}
                  data-testid={`ratchet-msg-${msg.id}`}
                  className="py-4 first:pt-1 last:pb-1 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      <span className="font-semibold text-archive-ink tabular-nums">#{msg.id}</span>
                      <span className="font-sans font-semibold text-archive-ink capitalize">
                        {msg.sender} → {msg.recipient}
                      </span>
                      <span
                        className={`border px-2 py-0.5 text-[11px] ${
                          msg.dhRatchetTriggered
                            ? 'border-archive-prussian/40 bg-archive-prussian-tint text-archive-prussian font-semibold'
                            : 'border-archive-rule bg-archive-paper text-archive-secondary'
                        }`}
                      >
                        {msg.dhRatchetTriggered
                          ? `DH Ratchet (Epoch ${msg.dhEpoch}) + Symmetric`
                          : `Symmetric Ratchet (Epoch ${msg.dhEpoch}, N=${msg.chainIndex})`}
                      </span>
                    </div>

                    <span
                      data-testid={`ratchet-msg-status-${msg.id}`}
                      className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-medium ${statusBadgeClass(status)}`}
                    >
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      <span>{statusLabel(status)}</span>
                    </span>
                  </div>

                  <p className="text-sm text-archive-ink leading-relaxed bg-archive-paper border border-archive-rule-subtle px-3 py-2">
                    {msg.plaintext}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="bg-archive-surface px-2.5 py-1.5 border border-archive-rule-subtle break-all">
                      <span className="text-archive-muted">MK_{msg.chainIndex}: </span>
                      <span className="text-archive-ink">{msg.messageKeyHex}</span>
                    </div>
                    <div
                      className={`px-2.5 py-1.5 border break-all ${
                        isExposed
                          ? 'border-archive-vermilion/35 bg-archive-vermilion-tint text-archive-vermilion'
                          : 'border-archive-rule-subtle bg-archive-surface text-archive-secondary'
                      }`}
                    >
                      <span className="font-semibold">Attacker sees: </span>
                      {isExposed ? `"${msg.plaintext}"` : `AEAD ${msg.ciphertextPreviewHex}`}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Related Museum Exhibits */}
          {relatedExhibits.length > 0 && (
            <div className="space-y-2.5 pt-4 border-t border-archive-rule">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-archive-muted">
                Underlying Cryptographic Primitives
              </h4>
              <div className="flex flex-wrap gap-2">
                {relatedExhibits.map((exhibit) => (
                  <Link
                    key={exhibit.id}
                    href={`/exhibits/${exhibit.slug}`}
                    className="inline-flex items-center gap-1.5 border border-archive-rule bg-archive-paper px-3 py-1.5 text-xs font-medium text-archive-ink hover:border-archive-ink hover:text-archive-prussian transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-archive-prussian"
                  >
                    <span>{exhibit.name}</span>
                    <ArrowRight className="w-3 h-3 text-archive-prussian" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
