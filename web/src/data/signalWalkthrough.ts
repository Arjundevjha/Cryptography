import { EXHIBIT_CATALOG, type ExhibitCatalogEntry } from './exhibitCatalog';

export type SignalCryptographicRole =
  | 'key-exchange'
  | 'authentication'
  | 'key-derivation'
  | 'ratchet-state'
  | 'aead-message';

interface ConceptualPayloadField {
  name: string;
  value: string;
  note: string;
}

interface ConceptualPayload {
  label: string;
  illustrativeNotice: string;
  fields: ConceptualPayloadField[];
}

export interface SignalStage {
  id: string;
  order: number;
  title: string;
  direction: 'bob-to-server' | 'alice-to-bob' | 'both-endpoints' | 'conceptual';
  specSections: string[];
  simplifiedSummary: string;
  detailedExplanation: string;
  conceptualPayload: ConceptualPayload;
  securityProperty: string;
  cryptographicRoles: SignalCryptographicRole[];
  relatedExhibitIds: string[];
}

export interface X3dhOperation {
  id: 'DH1' | 'DH2' | 'DH3' | 'DH4';
  formula: string;
  aliceKey: string;
  bobKey: string;
  optional: boolean;
  securityRole: string;
  illustrativeOutput: string;
}

export interface SignalGlossaryTerm {
  id: string;
  term: string;
  shortDefinition: string;
  detailedNote: string;
  specSection: string;
  relatedExhibitIds: string[];
}

export interface SignalReference {
  id: string;
  code: string;
  title: string;
  publisher: string;
  url: string;
  accessedAt: string;
  scope: string;
}

export type RatchetParty = 'alice' | 'bob';

export type MessageSecurityStatus =
  | 'secure'
  | 'forward-secret'
  | 'exposed'
  | 'healed';

export interface RatchetCompromiseState {
  active: boolean;
  compromisedAtMessageCount: number;
  compromisedEpoch: number;
  compromisedHolder: RatchetParty;
}

export interface RatchetMessageRecord {
  id: number;
  sender: RatchetParty;
  recipient: RatchetParty;
  plaintext: string;
  dhEpoch: number;
  chainIndex: number;
  dhRatchetTriggered: boolean;
  senderDhPublicHex: string;
  rootKeyHex: string;
  chainKeyHex: string;
  messageKeyHex: string;
  ciphertextPreviewHex: string;
}

export interface RatchetSessionState {
  dhEpoch: number;
  lastSender: RatchetParty | null;
  aliceDhPublicHex: string;
  bobDhPublicHex: string;
  rootKeyHex: string;
  aliceChainKeyHex: string;
  bobChainKeyHex: string;
  aliceMessageCount: number;
  bobMessageCount: number;
  messages: RatchetMessageRecord[];
  compromise: RatchetCompromiseState | null;
}

const ROUTE_SAFE_PATTERN = /^[a-z0-9-]+$/;
const SIGNAL_SPEC_SECTION_PATTERN = /^(?:X3DH|Double Ratchet|XEdDSA) §\d+(?:\.\d+)*$/;
const VALID_ROLES = new Set<SignalCryptographicRole>([
  'key-exchange',
  'authentication',
  'key-derivation',
  'ratchet-state',
  'aead-message',
]);

export const SIGNAL_ILLUSTRATIVE_NOTICE =
  'Illustrative synthetic example — not wire-compatible and not real Signal network traffic.';

export const X3DH_OPERATIONS: X3dhOperation[] = [
  {
    id: 'DH1',
    formula: 'DH(IK_A, SPK_B)',
    aliceKey: 'IK_A (Alice Identity)',
    bobKey: 'SPK_B (Bob Signed Prekey)',
    optional: false,
    securityRole: 'Mutual authentication binding Alice’s long-term identity to Bob’s signed prekey.',
    illustrativeOutput: '0x4d82...a19c (synthetic 32 bytes)',
  },
  {
    id: 'DH2',
    formula: 'DH(EK_A, IK_B)',
    aliceKey: 'EK_A (Alice Ephemeral)',
    bobKey: 'IK_B (Bob Identity)',
    optional: false,
    securityRole: 'Mutual authentication + forward secrecy pairing Alice’s fresh ephemeral key with Bob’s identity.',
    illustrativeOutput: '0x91b4...3e07 (synthetic 32 bytes)',
  },
  {
    id: 'DH3',
    formula: 'DH(EK_A, SPK_B)',
    aliceKey: 'EK_A (Alice Ephemeral)',
    bobKey: 'SPK_B (Bob Signed Prekey)',
    optional: false,
    securityRole: 'Forward secrecy between Alice’s ephemeral key and Bob’s periodically rotated signed prekey.',
    illustrativeOutput: '0x6c2f...88d1 (synthetic 32 bytes)',
  },
  {
    id: 'DH4',
    formula: 'DH(EK_A, OPK_B)',
    aliceKey: 'EK_A (Alice Ephemeral)',
    bobKey: 'OPK_B (Bob One-Time Prekey)',
    optional: true,
    securityRole: 'Immediate single-use forward secrecy; deleted from server on fetch and by Bob on receipt.',
    illustrativeOutput: '0x2a79...f04b (synthetic 32 bytes, omitted if OPK pool exhausted)',
  },
];

export const SIGNAL_STAGES: SignalStage[] = [
  {
    id: 'prekey-bundle',
    order: 1,
    title: 'X3DH Prekey Bundle: Asynchronous Key Publication',
    direction: 'bob-to-server',
    specSections: ['X3DH §2.1', 'X3DH §3.2', 'XEdDSA §2'],
    simplifiedSummary:
      'Bob uploads a public prekey bundle to the key server ahead of time so Alice can establish a mutually authenticated, forward-secret session even while Bob is offline.',
    detailedExplanation:
      'Unlike TLS 1.3, which requires both endpoints to be online simultaneously for a 1-RTT handshake, Signal’s Extended Triple Diffie-Hellman (X3DH §3.2) enables asynchronous session setup. Bob publishes his long-term Curve25519 Identity Key (IK_B), a periodically rotated Signed Prekey (SPK_B), an XEdDSA signature Sig(IK_B, Encode(SPK_B)) proving IK_B authorized SPK_B, and a batch of single-use One-Time Prekeys (OPK_B). The server never sees private keys and deletes each OPK_B immediately upon delivering it to an initiator.',
    conceptualPayload: {
      label: 'Bob’s Published Prekey Bundle (Server Directory Record)',
      illustrativeNotice: SIGNAL_ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'IK_B (Identity Public Key)',
          value: 'X25519_pub: 0x7e41...9b20 (synthetic 32 bytes)',
          note: 'Long-term device identity key; fingerprints can be compared out-of-band as Safety Numbers.',
        },
        {
          name: 'SPK_B (Signed Prekey)',
          value: 'X25519_pub: 0x3a90...c411 (synthetic 32 bytes, rotated weekly)',
          note: 'Medium-term key limiting exposure window if one-time prekeys are depleted.',
        },
        {
          name: 'Prekey Signature',
          value: 'XEdDSA_Sign(IK_B, Encode(SPK_B)) -> 0xc812...7f04 (synthetic 64 bytes)',
          note: 'Prevents an untrusted server from substituting a forged signed prekey.',
        },
        {
          name: 'OPK_B (One-Time Prekey #17)',
          value: 'X25519_pub: 0x55d8...10ea (synthetic 32 bytes, single-use)',
          note: 'Optional single-use key; server serves it once to Alice and deletes it.',
        },
      ],
    },
    securityProperty:
      'Asynchronous key availability with signed prekey authentication; the server cannot forge SPK_B without Bob’s private identity key.',
    cryptographicRoles: ['key-exchange', 'authentication'],
    relatedExhibitIds: ['ecc', 'diffie-hellman'],
  },
  {
    id: 'x3dh-agreement',
    order: 2,
    title: 'X3DH Key Agreement: Verifying & Computing DH1–DH4',
    direction: 'alice-to-bob',
    specSections: ['X3DH §3.3'],
    simplifiedSummary:
      'Alice fetches Bob’s bundle, verifies the signature on SPK_B, generates a fresh ephemeral key EK_A, and computes 3 or 4 X25519 Diffie-Hellman exchanges.',
    detailedExplanation:
      'Before computing any shared secret, Alice MUST verify Sig(IK_B, Encode(SPK_B)); if verification fails, she aborts the handshake (X3DH §3.3). She then generates a fresh ephemeral Curve25519 key pair EK_A and performs three mandatory DH exchanges—DH1 = DH(IK_A, SPK_B), DH2 = DH(EK_A, IK_B), DH3 = DH(EK_A, SPK_B)—plus DH4 = DH(EK_A, OPK_B) whenever the server supplied a one-time prekey. Combining long-term and ephemeral keys across both parties delivers mutual authentication, cryptographic deniability, and forward secrecy in a single initial flight.',
    conceptualPayload: {
      label: 'Alice’s X3DH Diffie-Hellman Matrix (3 or 4 X25519 Calculations)',
      illustrativeNotice: SIGNAL_ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'EK_A (Alice Ephemeral Public)',
          value: 'X25519_pub: 0x19f3...6d84 (synthetic 32 bytes)',
          note: 'Generated fresh per session; private half is erased immediately after SK derivation.',
        },
        {
          name: 'DH1 = DH(IK_A, SPK_B)',
          value: '0x4d82...a19c (synthetic 32 bytes)',
          note: 'Authenticates Alice’s identity against Bob’s signed prekey.',
        },
        {
          name: 'DH2 = DH(EK_A, IK_B) & DH3 = DH(EK_A, SPK_B)',
          value: '0x91b4...3e07 || 0x6c2f...88d1 (synthetic)',
          note: 'Authenticates Bob’s identity and establishes forward secrecy via EK_A.',
        },
        {
          name: 'DH4 = DH(EK_A, OPK_B) [Optional]',
          value: '0x2a79...f04b (synthetic 32 bytes)',
          note: 'Provides immediate one-time forward secrecy when OPK_B is present.',
        },
      ],
    },
    securityProperty:
      'Mutual identity authentication and forward secrecy without waiting for Bob to come online.',
    cryptographicRoles: ['key-exchange', 'authentication'],
    relatedExhibitIds: ['ecc', 'diffie-hellman'],
  },
  {
    id: 'x3dh-kdf',
    order: 3,
    title: 'Shared Secret SK & Associated Data Binding via HKDF',
    direction: 'both-endpoints',
    specSections: ['X3DH §2.2', 'X3DH §3.3', 'X3DH §3.4'],
    simplifiedSummary:
      'Both Alice and Bob feed the concatenated DH outputs into HKDF-SHA-256 to derive the initial shared secret SK, bind both identity keys as Associated Data AD, and erase ephemeral secrets.',
    detailedExplanation:
      'Raw X25519 outputs are never used directly as cipher keys. Following X3DH §2.2 and §3.3, Alice computes SK = HKDF-SHA-256(salt=0x00*32, IKM=F || DH1 || DH2 || DH3 [|| DH4], info="MyProtocol"), where F is 32 bytes of 0xFF for X25519 domain separation. Alice constructs Associated Data AD = Encode(IK_A) || Encode(IK_B), erases EK_A’s private key and the raw DH outputs, and sends her initial message containing (IK_A, EK_A, OPK_B_id, AEAD ciphertext). When Bob comes online (§3.4), he mirrors DH1–DH4, derives the identical SK, deletes the consumed OPK_B private key, and verifies AD.',
    conceptualPayload: {
      label: 'X3DH HKDF Extraction & Initial Message Header',
      illustrativeNotice: SIGNAL_ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'IKM (Input Keying Material)',
          value: '0xFF*32 || DH1 || DH2 || DH3 || DH4 (160 synthetic bytes)',
          note: '32-byte 0xFF prefix prevents X25519 output collisions with signature encodings.',
        },
        {
          name: 'SK (Initial Shared Secret)',
          value: 'HKDF-SHA-256(salt=0, IKM, info) -> 0x8a3c...1f70 (synthetic 32 bytes)',
          note: 'Seeds the initial Root Key RK_0 of the Double Ratchet.',
        },
        {
          name: 'AD (Associated Data)',
          value: 'Encode(IK_A) || Encode(IK_B) (64 synthetic bytes)',
          note: 'Passed as AAD to AEAD encryption so ciphertexts stay bound to both identities.',
        },
        {
          name: 'Initial Message Header',
          value: '{ IK_A, EK_A, opk_id: 17, ciphertext }',
          note: 'Allows Bob to reconstruct SK asynchronously and delete OPK_B #17.',
        },
      ],
    },
    securityProperty:
      'Uniform, domain-separated session secret SK bound to both long-term identities via AD; single-use prekeys are permanently deleted.',
    cryptographicRoles: ['key-derivation', 'authentication'],
    relatedExhibitIds: ['hkdf', 'hmac-hash', 'sha256'],
  },
  {
    id: 'symmetric-ratchet',
    order: 4,
    title: 'Symmetric-Key Ratchet: Per-Message KDF Chains',
    direction: 'both-endpoints',
    specSections: ['Double Ratchet §2.2', 'Double Ratchet §3.1'],
    simplifiedSummary:
      'Every message sent or received advances a one-way HMAC-SHA256 chain key, deriving a unique single-use Message Key MK and deleting the previous chain key for per-message forward secrecy.',
    detailedExplanation:
      'Inside the Double Ratchet (Double Ratchet §2.2), Alice and Bob each maintain sending and receiving symmetric KDF chains. To encrypt message N, the sender runs KDF_CK(CK_n): MK_n = HMAC-SHA256(CK_n, 0x01) produces the single-use Message Key, and CK_{n+1} = HMAC-SHA256(CK_n, 0x02) advances the chain. The sender immediately erases CK_n and MK_n. Because HMAC-SHA256 is one-way, an attacker who later steals CK_{n+1} cannot compute earlier message keys MK_0..MK_n (Forward Secrecy). However, symmetric ratcheting alone cannot heal after compromise: an attacker holding CK_n can roll the chain forward until a DH Ratchet step injects fresh entropy.',
    conceptualPayload: {
      label: 'Symmetric-Key Ratchet Step (KDF_CK)',
      illustrativeNotice: SIGNAL_ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'Input Chain Key (CK_n)',
          value: '0x5c11...e402 (synthetic 32 bytes, erased after step)',
          note: 'Current symmetric chain state for consecutive messages in one direction.',
        },
        {
          name: 'Derived Message Key (MK_n)',
          value: 'HMAC-SHA256(CK_n, 0x01) -> 0xb309...7a44 (synthetic 32 bytes)',
          note: 'Used to encrypt exactly one message, then zeroized.',
        },
        {
          name: 'Next Chain Key (CK_{n+1})',
          value: 'HMAC-SHA256(CK_n, 0x02) -> 0x2e80...91cd (synthetic 32 bytes)',
          note: 'One-way progression; cannot be reversed to recover CK_n or MK_n.',
        },
      ],
    },
    securityProperty:
      'Per-message Forward Secrecy: compromising a current chain key reveals zero past message keys.',
    cryptographicRoles: ['ratchet-state', 'key-derivation'],
    relatedExhibitIds: ['hmac-hash', 'hkdf', 'sha256'],
  },
  {
    id: 'dh-ratchet',
    order: 5,
    title: 'DH Ratchet: Turn-Change Ephemeral Keys & Self-Healing',
    direction: 'both-endpoints',
    specSections: ['Double Ratchet §2.3', 'Double Ratchet §2.4', 'Double Ratchet §3.3'],
    simplifiedSummary:
      'Whenever the conversation changes direction, the responder generates a fresh ephemeral X25519 key pair, performs a new DH exchange, and feeds it into the Root Key KDF to lock out any past state compromise.',
    detailedExplanation:
      'To achieve Post-Compromise Security (also called Future Secrecy or Self-Healing), the Double Ratchet layers an asymmetric Diffie-Hellman Ratchet over the symmetric chains (Double Ratchet §2.3–§2.4). Every message header carries the sender’s current ratchet public key DH_s. When Bob receives a new DH_s from Alice, he computes dh_out = X25519(DH_B, DH_A) and feeds it into HKDF along with the current Root Key: (RK_new, CK_recv) = KDF_RK(RK_old, dh_out). Before replying, Bob generates a brand-new ephemeral key pair DH_B_new, computes a second DH output, and derives (RK_next, CK_send). Even if an attacker previously stole device memory, they lack the new ephemeral private key and are permanently evicted after a single round-trip.',
    conceptualPayload: {
      label: 'DH Ratchet Step (KDF_RK on Turn Change)',
      illustrativeNotice: SIGNAL_ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'Fresh Ephemeral Key Pair (DH_new)',
          value: 'X25519_pub: 0xa47c...09e3 (synthetic 32 bytes)',
          note: 'Generated on turn change; private key stays strictly on-device.',
        },
        {
          name: 'New DH Output',
          value: 'X25519(DH_new_priv, peer_DH_pub) -> 0x71de...3b58 (synthetic)',
          note: 'Unguessable to an attacker who only compromised an earlier epoch.',
        },
        {
          name: 'Root KDF Output (RK_{k+1}, CK_new)',
          value: 'HKDF-SHA-256(salt=RK_k, IKM=dh_out) -> RK 0x0f8a... | CK 0xd422...',
          note: 'Re-seeds both the Root Chain and the new symmetric sending/receiving chain.',
        },
      ],
    },
    securityProperty:
      'Post-Compromise Security (Self-Healing): a single uncompromised turn change injects fresh ephemeral entropy and evicts a passive attacker.',
    cryptographicRoles: ['key-exchange', 'ratchet-state', 'key-derivation'],
    relatedExhibitIds: ['ecc', 'diffie-hellman', 'hkdf'],
  },
  {
    id: 'aead-delivery',
    order: 6,
    title: 'AEAD Message Framing, Header Binding & Protocol Summary',
    direction: 'conceptual',
    specSections: ['Double Ratchet §3.1', 'Double Ratchet §3.4'],
    simplifiedSummary:
      'Each single-use Message Key encrypts the plaintext with AEAD while authenticating the ratchet header (DH_pub, PN, N) and X3DH Associated Data AD, safely handling out-of-order delivery.',
    detailedExplanation:
      'Every Signal message pairs a cleartext ratchet header—containing the sender’s current DH ratchet public key, previous chain length PN, and message index N—with an AEAD ciphertext encrypted under that message’s unique MK_n (Double Ratchet §3.1, §3.4). Passing AD || Header as Additional Authenticated Data (AAD) ensures any tampering with the ratchet public key or message counter causes decryption to fail immediately. Because messages on mobile networks can arrive out of order, the receiver can store skipped MK_n values up to a strict limit (MAX_SKIP) without blocking the chain, deleting each key the instant its delayed message arrives.',
    conceptualPayload: {
      label: 'Double Ratchet Message Envelope (Header + AEAD Ciphertext)',
      illustrativeNotice: SIGNAL_ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'Ratchet Header (Authenticated as AAD)',
          value: '{ dh_pub: 0xa47c...09e3, pn: 2, n: 0 }',
          note: 'Tells the recipient which DH epoch and chain index to use for decryption.',
        },
        {
          name: 'Additional Authenticated Data (AAD)',
          value: 'AD (IK_A || IK_B) || Encode(Header)',
          note: 'Prevents header tampering and cross-session message replay.',
        },
        {
          name: 'AEAD Ciphertext + Tag',
          value: 'AEAD-Encrypt(MK_n, AAD, plaintext) -> 0x9e10...44b8 || tag',
          note: 'Provides confidentiality and integrity using a key never reused for any other message.',
        },
      ],
    },
    securityProperty:
      'End-to-end authenticated encryption with header integrity, out-of-order resilience, forward secrecy, and post-compromise self-healing.',
    cryptographicRoles: ['aead-message', 'ratchet-state', 'authentication'],
    relatedExhibitIds: ['aes-gcm', 'hmac-hash', 'hkdf', 'ecc', 'diffie-hellman'],
  },
];

export const SIGNAL_GLOSSARY: SignalGlossaryTerm[] = [
  {
    id: 'x3dh',
    term: 'X3DH (Extended Triple Diffie-Hellman)',
    shortDefinition:
      'An asynchronous key agreement protocol that establishes a mutually authenticated shared secret even when the recipient is offline.',
    detailedNote:
      'X3DH combines 3 or 4 Curve25519 Diffie-Hellman calculations across long-term identity keys, a signed prekey, an optional one-time prekey, and an initiator ephemeral key, feeding their concatenation into HKDF.',
    specSection: 'X3DH §3.3',
    relatedExhibitIds: ['ecc', 'diffie-hellman', 'hkdf'],
  },
  {
    id: 'prekey-bundle',
    term: 'Prekey Bundle (IK, SPK, OPK)',
    shortDefinition:
      'A recipient’s public keys hosted on a server: Identity Key (IK), Signed Prekey (SPK) with XEdDSA signature, and single-use One-Time Prekeys (OPK).',
    detailedNote:
      'The server delivers a bundle to the initiator and deletes the handed-out OPK so it can never be reused. The XEdDSA signature over SPK prevents the server from substituting forged keys.',
    specSection: 'X3DH §3.2',
    relatedExhibitIds: ['ecc', 'diffie-hellman'],
  },
  {
    id: 'double-ratchet',
    term: 'Double Ratchet Algorithm',
    shortDefinition:
      'A continuous key-management protocol combining a symmetric KDF chain ratchet with an asymmetric Diffie-Hellman ratchet.',
    detailedNote:
      'Initialized with the X3DH shared secret SK, the Double Ratchet updates keys on every message (for forward secrecy) and on every conversational turn change (for post-compromise self-healing).',
    specSection: 'Double Ratchet §2.4',
    relatedExhibitIds: ['hkdf', 'diffie-hellman', 'hmac-hash'],
  },
  {
    id: 'symmetric-ratchet',
    term: 'Symmetric-Key Ratchet (KDF Chain)',
    shortDefinition:
      'A one-way HMAC-SHA256 chain that derives a unique Message Key and next Chain Key for every message sent in a turn.',
    detailedNote:
      'Deleting each chain key and message key after use prevents retroactive decryption of earlier messages, but cannot recover security for future messages after a state compromise.',
    specSection: 'Double Ratchet §2.2',
    relatedExhibitIds: ['hmac-hash', 'sha256'],
  },
  {
    id: 'dh-ratchet',
    term: 'DH Ratchet',
    shortDefinition:
      'An asymmetric ping-pong Diffie-Hellman exchange triggered whenever the sender changes, injecting fresh ephemeral entropy into the Root Key.',
    detailedNote:
      'Each new DH output is mixed with the previous Root Key via HKDF-SHA-256 to derive a fresh Root Key and new sending/receiving Chain Keys, evicting a passive attacker who compromised an earlier epoch.',
    specSection: 'Double Ratchet §2.3',
    relatedExhibitIds: ['ecc', 'diffie-hellman', 'hkdf'],
  },
  {
    id: 'forward-secrecy',
    term: 'Forward Secrecy (FS)',
    shortDefinition:
      'The guarantee that compromising current session keys or long-term identity keys cannot decrypt previously sent messages.',
    detailedNote:
      'In Signal, X3DH ephemeral keys and one-time prekeys provide initial forward secrecy, while the Symmetric-Key Ratchet extends forward secrecy down to every individual message.',
    specSection: 'Double Ratchet §2.2',
    relatedExhibitIds: ['diffie-hellman', 'hmac-hash'],
  },
  {
    id: 'post-compromise-security',
    term: 'Post-Compromise Security (Self-Healing)',
    shortDefinition:
      'The guarantee that a session automatically regains confidentiality after a temporary state compromise once an uncompromised DH Ratchet step occurs.',
    detailedNote:
      'Also known as Future Secrecy or Break-In Recovery: because the DH Ratchet mixes a newly generated ephemeral X25519 key pair into the Root Key on turn changes, a passive attacker is locked back out.',
    specSection: 'Double Ratchet §2.3',
    relatedExhibitIds: ['ecc', 'diffie-hellman', 'hkdf'],
  },
];

export const SIGNAL_REFERENCES: SignalReference[] = [
  {
    id: 'signal-x3dh',
    code: 'Signal X3DH Rev. 1',
    title: 'The X3DH Key Agreement Protocol',
    publisher: 'Signal Messenger (Moxie Marlinspike & Trevor Perrin)',
    url: 'https://signal.org/docs/specifications/x3dh/',
    accessedAt: '2026-12-30',
    scope:
      'Normative specification for asynchronous prekey bundles (§3.2), the 3–4 DH calculations and HKDF derivation of SK (§2.2, §3.3), and recipient reconstruction (§3.4).',
  },
  {
    id: 'signal-double-ratchet',
    code: 'Signal Double Ratchet Rev. 1',
    title: 'The Double Ratchet Algorithm',
    publisher: 'Signal Messenger (Trevor Perrin & Moxie Marlinspike)',
    url: 'https://signal.org/docs/specifications/doubleratchet/',
    accessedAt: '2026-12-30',
    scope:
      'Defines KDF chains (§2.1–§2.2), the DH Ratchet (§2.3), full Double Ratchet composition (§2.4), AEAD message encryption (§3.1, §3.4), and skipped-key handling.',
  },
  {
    id: 'signal-xeddsa',
    code: 'Signal XEdDSA Rev. 1',
    title: 'The XEdDSA and VXEdDSA Signature Schemes',
    publisher: 'Signal Messenger (Trevor Perrin)',
    url: 'https://signal.org/docs/specifications/xeddsa/',
    accessedAt: '2026-12-30',
    scope:
      'Specifies how a Curve25519 Montgomery identity key produces EdDSA-compatible signatures to authenticate Bob’s Signed Prekey (SPK_B).',
  },
  {
    id: 'rfc-7748',
    code: 'RFC 7748',
    title: 'Elliptic Curves for Security (X25519 / X448)',
    publisher: 'IETF',
    url: 'https://datatracker.ietf.org/doc/html/rfc7748',
    accessedAt: '2026-12-30',
    scope:
      'Defines the X25519 elliptic-curve Diffie-Hellman function used in both X3DH and the Double Ratchet DH steps.',
  },
  {
    id: 'rfc-5869',
    code: 'RFC 5869',
    title: 'HMAC-based Extract-and-Expand Key Derivation Function (HKDF)',
    publisher: 'IETF',
    url: 'https://datatracker.ietf.org/doc/html/rfc5869',
    accessedAt: '2026-12-30',
    scope:
      'Defines HKDF-Extract and HKDF-Expand used to derive X3DH SK and advance the Double Ratchet Root Key chain.',
  },
];

/**
 * Deterministic synthetic hex generator for educational visualization only.
 * Not cryptographic and not wire-compatible.
 */
function syntheticHex(label: string, bytes = 8): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < label.length; i += 1) {
    const c = label.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
  }
  let out = '';
  for (let i = 0; i < bytes; i += 1) {
    h1 = Math.imul(h1 ^ (h2 >>> 13) ^ i, 0x01000193);
    h2 = Math.imul(h2 ^ (h1 >>> 11) ^ (i * 17), 0x85ebca6b);
    const byteVal = ((h1 ^ h2) >>> 0) & 0xff;
    out += byteVal.toString(16).padStart(2, '0');
  }
  return `0x${out.slice(0, 8)}...${out.slice(8, 16)}`;
}

/**
 * Evaluates a message's security status given an optional state compromise event.
 * - Messages sent before compromise stay safe (Forward Secrecy).
 * - Messages in the same DH epoch at or after compromise are exposed.
 * - Messages sent in a later DH epoch after a turn change are healed (Post-Compromise Security).
 */
export function getMessageSecurityStatus(
  msg: RatchetMessageRecord,
  compromise: RatchetCompromiseState | null
): MessageSecurityStatus {
  if (!compromise || !compromise.active) {
    return 'secure';
  }
  if (msg.id <= compromise.compromisedAtMessageCount) {
    return 'forward-secret';
  }
  if (msg.dhEpoch > compromise.compromisedEpoch) {
    return 'healed';
  }
  return 'exposed';
}

export function createInitialRatchetSession(): RatchetSessionState {
  const baseState: RatchetSessionState = {
    dhEpoch: 0,
    lastSender: null,
    aliceDhPublicHex: syntheticHex('DH_A_pub:epoch0'),
    bobDhPublicHex: syntheticHex('DH_B_pub:epoch0'),
    rootKeyHex: syntheticHex('RK_0:from_X3DH_SK'),
    aliceChainKeyHex: syntheticHex('CK_A:epoch0:n0'),
    bobChainKeyHex: syntheticHex('CK_B:epoch0:n0'),
    aliceMessageCount: 0,
    bobMessageCount: 0,
    messages: [],
    compromise: null,
  };

  const afterFirst = sendRatchetMessage(
    baseState,
    'alice',
    'X3DH session initialized — meet at the archive at 18:00.'
  );
  return sendRatchetMessage(
    afterFirst,
    'alice',
    'Bring the signed prekey ledger for verification.'
  );
}

/**
 * Advances the Double Ratchet state deterministically when Alice or Bob sends a message.
 * - Same sender as previous message: Symmetric-Key Ratchet only (KDF_CK).
 * - Sender changed (after at least one message): DH Ratchet step (new ephemeral key + KDF_RK)
 *   followed by a Symmetric-Key Ratchet step (KDF_CK).
 */
export function sendRatchetMessage(
  state: RatchetSessionState,
  sender: RatchetParty,
  rawPlaintext: string
): RatchetSessionState {
  const plaintext = rawPlaintext.trim() || `Message #${state.messages.length + 1} from ${sender}`;
  const recipient: RatchetParty = sender === 'alice' ? 'bob' : 'alice';
  const dhRatchetTriggered = state.lastSender !== null && state.lastSender !== sender;

  let nextEpoch = state.dhEpoch;
  let nextAliceDhPub = state.aliceDhPublicHex;
  let nextBobDhPub = state.bobDhPublicHex;
  let nextRootKey = state.rootKeyHex;
  let nextAliceChainKey = state.aliceChainKeyHex;
  let nextBobChainKey = state.bobChainKeyHex;
  let nextAliceCount = state.aliceMessageCount;
  let nextBobCount = state.bobMessageCount;

  if (dhRatchetTriggered) {
    nextEpoch += 1;
    if (sender === 'alice') {
      nextAliceDhPub = syntheticHex(`DH_A_pub:epoch${nextEpoch}`);
      nextRootKey = syntheticHex(`RK:epoch${nextEpoch}:${state.rootKeyHex}:${nextAliceDhPub}:${nextBobDhPub}`);
      nextAliceChainKey = syntheticHex(`CK_A:epoch${nextEpoch}:n0:${nextRootKey}`);
      nextAliceCount = 0;
    } else {
      nextBobDhPub = syntheticHex(`DH_B_pub:epoch${nextEpoch}`);
      nextRootKey = syntheticHex(`RK:epoch${nextEpoch}:${state.rootKeyHex}:${nextAliceDhPub}:${nextBobDhPub}`);
      nextBobChainKey = syntheticHex(`CK_B:epoch${nextEpoch}:n0:${nextRootKey}`);
      nextBobCount = 0;
    }
  }

  const chainIndex = sender === 'alice' ? nextAliceCount : nextBobCount;
  const activeChainKey = sender === 'alice' ? nextAliceChainKey : nextBobChainKey;
  const messageKeyHex = syntheticHex(`MK:${sender}:e${nextEpoch}:n${chainIndex}:${activeChainKey}`);
  const advancedChainKey = syntheticHex(`CK_next:${sender}:e${nextEpoch}:n${chainIndex + 1}:${activeChainKey}`);
  const ciphertextPreviewHex = syntheticHex(`AEAD:${messageKeyHex}:${plaintext}`);

  if (sender === 'alice') {
    nextAliceChainKey = advancedChainKey;
    nextAliceCount += 1;
  } else {
    nextBobChainKey = advancedChainKey;
    nextBobCount += 1;
  }

  const record: RatchetMessageRecord = {
    id: state.messages.length + 1,
    sender,
    recipient,
    plaintext,
    dhEpoch: nextEpoch,
    chainIndex,
    dhRatchetTriggered,
    senderDhPublicHex: sender === 'alice' ? nextAliceDhPub : nextBobDhPub,
    rootKeyHex: nextRootKey,
    chainKeyHex: advancedChainKey,
    messageKeyHex,
    ciphertextPreviewHex,
  };

  return {
    dhEpoch: nextEpoch,
    lastSender: sender,
    aliceDhPublicHex: nextAliceDhPub,
    bobDhPublicHex: nextBobDhPub,
    rootKeyHex: nextRootKey,
    aliceChainKeyHex: nextAliceChainKey,
    bobChainKeyHex: nextBobChainKey,
    aliceMessageCount: nextAliceCount,
    bobMessageCount: nextBobCount,
    messages: [...state.messages, record],
    compromise: state.compromise,
  };
}

/**
 * Toggles a simulated state compromise at the current Double Ratchet epoch and message count.
 */
export function toggleKeyCompromise(state: RatchetSessionState): RatchetSessionState {
  if (state.compromise?.active) {
    return {
      ...state,
      compromise: null,
    };
  }
  return {
    ...state,
    compromise: {
      active: true,
      compromisedAtMessageCount: state.messages.length,
      compromisedEpoch: state.dhEpoch,
      compromisedHolder: state.lastSender ?? 'alice',
    },
  };
}

export function validateSignalWalkthrough(
  stages: SignalStage[] = SIGNAL_STAGES,
  catalog: ExhibitCatalogEntry[] = EXHIBIT_CATALOG
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const catalogIds = new Set(catalog.map((entry) => entry.id));
  const stageIds = new Set<string>();

  if (stages.length === 0) {
    errors.push('Walkthrough must define at least one stage');
  }

  stages.forEach((stage, index) => {
    const expectedOrder = index + 1;
    if (!stage.id || !ROUTE_SAFE_PATTERN.test(stage.id)) {
      errors.push(`Invalid stage id "${stage.id}"`);
    } else if (stageIds.has(stage.id)) {
      errors.push(`Duplicate stage id "${stage.id}"`);
    }
    stageIds.add(stage.id);

    if (stage.order !== expectedOrder) {
      errors.push(`Expected stage order ${expectedOrder} for "${stage.id}", got ${stage.order}`);
    }

    if (!stage.title.trim()) {
      errors.push(`Missing title in stage "${stage.id}"`);
    }
    if (!stage.simplifiedSummary.trim()) {
      errors.push(`Missing simplifiedSummary in stage "${stage.id}"`);
    }
    if (!stage.detailedExplanation.trim()) {
      errors.push(`Missing detailedExplanation in stage "${stage.id}"`);
    }
    if (!stage.securityProperty.trim()) {
      errors.push(`Missing securityProperty in stage "${stage.id}"`);
    }

    if (!stage.specSections.length) {
      errors.push(`Missing specSections in stage "${stage.id}"`);
    } else {
      for (const citation of stage.specSections) {
        if (!SIGNAL_SPEC_SECTION_PATTERN.test(citation)) {
          errors.push(`Invalid Signal spec citation "${citation}" in stage "${stage.id}"`);
        }
      }
    }

    if (!stage.conceptualPayload?.fields?.length) {
      errors.push(`Missing conceptualPayload fields in stage "${stage.id}"`);
    }
    if (!stage.conceptualPayload?.illustrativeNotice?.trim()) {
      errors.push(`Missing illustrativeNotice in stage "${stage.id}"`);
    }

    if (!stage.cryptographicRoles.length) {
      errors.push(`Missing cryptographicRoles in stage "${stage.id}"`);
    } else {
      for (const role of stage.cryptographicRoles) {
        if (!VALID_ROLES.has(role)) {
          errors.push(`Invalid cryptographicRole "${role}" in stage "${stage.id}"`);
        }
      }
    }

    if (!stage.relatedExhibitIds.length) {
      errors.push(`Missing relatedExhibitIds in stage "${stage.id}"`);
    } else {
      for (const exhibitId of stage.relatedExhibitIds) {
        if (!catalogIds.has(exhibitId)) {
          errors.push(`Unknown exhibitId "${exhibitId}" in stage "${stage.id}"`);
        }
      }
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}
