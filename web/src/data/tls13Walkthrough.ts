import { EXHIBIT_CATALOG, type ExhibitCatalogEntry } from './exhibitCatalog';

export type TlsCryptographicRole =
  | 'key-exchange'
  | 'authentication'
  | 'key-derivation'
  | 'transcript-integrity'
  | 'aead-record';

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

export interface TlsStage {
  id: string;
  order: number;
  title: string;
  direction: 'client-to-server' | 'server-to-client' | 'both-endpoints' | 'conceptual';
  rfcSections: string[];
  simplifiedSummary: string;
  detailedExplanation: string;
  conceptualPayload: ConceptualPayload;
  securityProperty: string;
  cryptographicRoles: TlsCryptographicRole[];
  relatedExhibitIds: string[];
}

export interface TlsKeyScheduleNode {
  id: string;
  stage: 'early' | 'handshake' | 'master' | 'traffic';
  label: string;
  operation: 'HKDF-Extract' | 'Derive-Secret' | 'HKDF-Expand-Label';
  inputs: string[];
  transcriptContext: string;
  derivedOutputs: string[];
  illustrativeValue: string;
  securityProperty: string;
  rfcSection: string;
  cryptographicRoles: TlsCryptographicRole[];
  relatedExhibitIds: string[];
}

export interface TlsGlossaryTerm {
  id: string;
  term: string;
  shortDefinition: string;
  detailedNote: string;
  rfcSection: string;
  relatedExhibitIds: string[];
}

export interface TlsReference {
  id: string;
  code: string;
  title: string;
  publisher: string;
  url: string;
  accessedAt: string;
  scope: string;
}

const ROUTE_SAFE_PATTERN = /^[a-z0-9-]+$/;
const RFC_8446_SECTION_PATTERN = /^RFC 8446 §\d+(?:\.\d+)*$/;
const VALID_ROLES = new Set<TlsCryptographicRole>([
  'key-exchange',
  'authentication',
  'key-derivation',
  'transcript-integrity',
  'aead-record',
]);

const ILLUSTRATIVE_NOTICE =
  'Illustrative synthetic example — not wire-compatible and not real network traffic.';

export const TLS13_STAGES: TlsStage[] = [
  {
    id: 'client-hello',
    order: 1,
    title: 'ClientHello: Offered Versions, Cipher Suites & Key Share',
    direction: 'client-to-server',
    rfcSections: ['RFC 8446 §4.1.2', 'RFC 8446 §4.2.1', 'RFC 8446 §4.2.8'],
    simplifiedSummary:
      'The client opens the 1-RTT handshake in plaintext by proposing TLS 1.3 cipher suites and sending an ephemeral key_share upfront so key exchange can finish in a single round trip.',
    detailedExplanation:
      'In TLS 1.3 (RFC 8446 §4.1.2), ClientHello carries a 32-byte client random, supported AEAD cipher suites (such as TLS_AES_128_GCM_SHA256 or TLS_CHACHA20_POLY1305_SHA256), and mandatory extensions. The supported_versions extension (§4.2.1) negotiates TLS 1.3 (0x0304) while keeping legacy_version at 0x0303 for middlebox compatibility. Critically, the key_share extension (§4.2.8) includes the client’s ephemeral public key share (e.g., X25519 or a post-quantum hybrid KEM share) in the very first flight, eliminating the extra round trip required in TLS 1.2.',
    conceptualPayload: {
      label: 'ClientHello (Conceptual 1-RTT First Flight)',
      illustrativeNotice: ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'legacy_version',
          value: '0x0303 (TLS 1.2 compatibility field)',
          note: 'Actual version negotiation happens in supported_versions.',
        },
        {
          name: 'random',
          value: '0x4a1f...9c02 (32 synthetic bytes)',
          note: 'Fresh per-connection nonce contributing entropy to the transcript.',
        },
        {
          name: 'cipher_suites',
          value: 'TLS_AES_128_GCM_SHA256, TLS_CHACHA20_POLY1305_SHA256',
          note: 'TLS 1.3 suites specify AEAD + HKDF hash only; key exchange is separate.',
        },
        {
          name: 'supported_versions',
          value: '[0x0304 (TLS 1.3)]',
          note: 'Normative version negotiation extension (RFC 8446 §4.2.1).',
        },
        {
          name: 'key_share',
          value: 'group: x25519, key_exchange: 0x8f3a...e110 (synthetic)',
          note: 'Ephemeral public key share for 1-RTT key establishment.',
        },
      ],
    },
    securityProperty:
      'Ephemeral key-share commitment and downgrade-resistant version negotiation; no confidentiality yet (sent in cleartext).',
    cryptographicRoles: ['key-exchange'],
    relatedExhibitIds: ['diffie-hellman', 'ecc', 'post-quantum-kem'],
  },
  {
    id: 'server-hello',
    order: 2,
    title: 'ServerHello: Selected Parameters & Server Key Share',
    direction: 'server-to-client',
    rfcSections: ['RFC 8446 §4.1.3', 'RFC 8446 §4.2.8'],
    simplifiedSummary:
      'The server replies in plaintext with the chosen TLS 1.3 cipher suite and its own ephemeral key_share, giving both sides everything needed to compute the shared secret.',
    detailedExplanation:
      'Upon receiving ClientHello, the server selects a single cipher suite, confirms TLS 1.3 via supported_versions (RFC 8446 §4.1.3), and returns its own ephemeral key_share (§4.2.8) for the agreed named group. Unlike TLS 1.2, static RSA key transport is completely removed: every standard TLS 1.3 handshake uses ephemeral Diffie-Hellman (ECDHE or FFDHE) to guarantee forward secrecy. ServerHello is the final unencrypted handshake message; every subsequent handshake record is encrypted under handshake traffic keys.',
    conceptualPayload: {
      label: 'ServerHello (Final Cleartext Handshake Message)',
      illustrativeNotice: ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'random',
          value: '0x7b04...3d88 (32 synthetic bytes)',
          note: 'Server entropy; special sentinel values also signal TLS 1.2/1.1 downgrade protection.',
        },
        {
          name: 'cipher_suite',
          value: 'TLS_AES_128_GCM_SHA256',
          note: 'Fixes AES-128-GCM for AEAD records and SHA-256 for HKDF and Transcript-Hash.',
        },
        {
          name: 'supported_versions',
          value: '0x0304 (TLS 1.3)',
          note: 'Confirms TLS 1.3 negotiation.',
        },
        {
          name: 'key_share',
          value: 'group: x25519, key_exchange: 0x2c91...b407 (synthetic)',
          note: 'Server ephemeral public key paired with the client key_share.',
        },
      ],
    },
    securityProperty:
      'Parameter commitment and forward-secret ephemeral key-share exchange; downgrade sentinel protects against version rollback.',
    cryptographicRoles: ['key-exchange'],
    relatedExhibitIds: ['diffie-hellman', 'ecc'],
  },
  {
    id: 'shared-secret',
    order: 3,
    title: 'Shared Secret & Handshake Traffic Key Derivation',
    direction: 'both-endpoints',
    rfcSections: ['RFC 8446 §7.1', 'RFC 8446 §7.4'],
    simplifiedSummary:
      'Both endpoints independently compute the same ephemeral ECDHE shared secret and feed it into HKDF-Extract to derive handshake traffic keys before sending any certificates.',
    detailedExplanation:
      'Using the peer’s key_share and its own ephemeral private key, each endpoint computes the raw ECDHE shared secret (RFC 8446 §7.4). Crucially, this raw secret is never used directly as an encryption key. Instead, both sides advance the key schedule (§7.1): Derive-Secret(Early Secret, "derived", "") feeds the salt input of HKDF-Extract alongside the ECDHE shared secret to produce the Handshake Secret. Derive-Secret then incorporates Transcript-Hash(ClientHello..ServerHello) to produce client_handshake_traffic_secret and server_handshake_traffic_secret, protecting the rest of the handshake.',
    conceptualPayload: {
      label: 'Ephemeral ECDHE + HKDF Handshake Derivation',
      illustrativeNotice: ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'ecdhe_shared_secret',
          value: 'X25519(priv, peer_pub) -> 0x91e4...a20f (synthetic 32 bytes)',
          note: 'Identical on client and server; ephemeral keys are erased after derivation.',
        },
        {
          name: 'transcript_hash_ch_sh',
          value: 'SHA-256(ClientHello || ServerHello) -> 0x55d0...18c3 (synthetic)',
          note: 'Binds derived handshake secrets to the exact cleartext negotiation.',
        },
        {
          name: 'handshake_secret',
          value: 'HKDF-Extract(Derive-Secret(Early, "derived", ""), ecdhe_shared_secret)',
          note: 'Intermediate secret separating key agreement from traffic keys.',
        },
        {
          name: 'server_handshake_traffic_secret',
          value: '0x6a02...f791 (synthetic)',
          note: 'Expands to AEAD key and IV for EncryptedExtensions, Certificate, CertificateVerify, Finished.',
        },
      ],
    },
    securityProperty:
      'Forward secrecy (compromise of long-term server keys cannot decrypt past sessions) and domain-separated key derivation.',
    cryptographicRoles: ['key-exchange', 'key-derivation'],
    relatedExhibitIds: ['diffie-hellman', 'ecc', 'hkdf'],
  },
  {
    id: 'encrypted-handshake',
    order: 4,
    title: 'Encrypted Handshake: Extensions, Certificate, CertificateVerify & Finished',
    direction: 'server-to-client',
    rfcSections: [
      'RFC 8446 §4.3.1',
      'RFC 8446 §4.4.2',
      'RFC 8446 §4.4.3',
      'RFC 8446 §4.4.4',
    ],
    simplifiedSummary:
      'Encrypted under handshake traffic keys, the server sends EncryptedExtensions, its Certificate chain, a CertificateVerify signature proving private-key possession, and a Finished MAC proving transcript integrity.',
    detailedExplanation:
      'TLS 1.3 encrypts server identity and extensions under the handshake traffic keys—specifically using the negotiated AEAD cipher (not raw AES-CBC). Four distinct messages execute separate security roles: (1) EncryptedExtensions (§4.3.1) carries non-key-exchange extensions such as ALPN. (2) Certificate (§4.4.2) delivers the X.509 certificate chain; the client must perform full trust-chain validation to a trusted root CA and hostname/identity checks, not merely inspect a public key. (3) CertificateVerify (§4.4.3) signs a context string + Transcript-Hash(ClientHello..Certificate) with the certificate’s private key, proving live possession and binding the identity to this exact handshake. (4) Finished (§4.4.4) is an HMAC over the entire handshake transcript using a key derived from the traffic secret, providing key confirmation and transcript integrity before the client responds with its own Finished.',
    conceptualPayload: {
      label: 'Encrypted Handshake Flight (AEAD-Protected)',
      illustrativeNotice: ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'EncryptedExtensions',
          value: 'alpn: ["h2"], server_name: ack',
          note: 'Protects metadata such as ALPN from passive observers.',
        },
        {
          name: 'Certificate',
          value: 'leaf_cert -> intermediate_ca -> trusted_root (X.509 chain)',
          note: 'Requires trust-chain verification, validity window, and SAN identity check.',
        },
        {
          name: 'CertificateVerify',
          value: 'alg: rsa_pss_rsae_sha256 | ecdsa_secp256r1_sha256, sig: 0x3c81...d902',
          note: 'Digital signature over "TLS 1.3, server CertificateVerify" || Transcript-Hash.',
        },
        {
          name: 'Finished',
          value: 'verify_data: HMAC-SHA256(finished_key, Transcript-Hash) -> 0xe419...77b0',
          note: 'Proves both parties hold identical keys and saw an untampered transcript.',
        },
      ],
    },
    securityProperty:
      'Peer identity & trust-chain authentication (Certificate + CertificateVerify) separated cleanly from transcript integrity & key confirmation (Finished HMAC).',
    cryptographicRoles: ['authentication', 'transcript-integrity'],
    relatedExhibitIds: ['rsa-signatures', 'ecc', 'sha256', 'hmac-hash'],
  },
  {
    id: 'key-schedule',
    order: 5,
    title: 'TLS 1.3 Key Schedule: Early → Handshake → Master Secret',
    direction: 'both-endpoints',
    rfcSections: ['RFC 8446 §7.1'],
    simplifiedSummary:
      'TLS 1.3 organizes every secret in a single HKDF ladder—Early Secret, Handshake Secret, and Master Secret—using Derive-Secret and HKDF-Expand-Label bound to the running transcript hash.',
    detailedExplanation:
      'RFC 8446 §7.1 defines a unified key schedule built from two HKDF primitives: HKDF-Extract(salt, IKM) concentrates entropy into a pseudorandom key, while Derive-Secret(Secret, Label, Messages) invokes HKDF-Expand-Label(Secret, Label, Transcript-Hash(Messages), Hash.length). For a full 1-RTT handshake without a pre-shared key (PSK), Early Secret is extracted from an all-zero PSK. Advancing to Handshake Secret mixes in the ephemeral ECDHE secret, and advancing to Master Secret mixes in an all-zero input keying material after a "derived" step. Application traffic secrets are then derived using Transcript-Hash(ClientHello..server Finished), ensuring traffic keys depend on every authenticated handshake message.',
    conceptualPayload: {
      label: 'RFC 8446 §7.1 HKDF Key Schedule Ladder',
      illustrativeNotice: ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'Early Secret',
          value: 'HKDF-Extract(salt=0, IKM=0x00...00) -> 0x33ad...0a1c (synthetic)',
          note: 'All-zero PSK input for standard 1-RTT certificate handshakes.',
        },
        {
          name: 'Handshake Secret',
          value: 'HKDF-Extract(Derive-Secret(Early, "derived", ""), ECDHE) -> 0x9c40...e21b',
          note: 'Seeds client/server handshake traffic secrets.',
        },
        {
          name: 'Master Secret',
          value: 'HKDF-Extract(Derive-Secret(Handshake, "derived", ""), 0) -> 0x18fe...44d9',
          note: 'Seeds client/server application traffic secrets.',
        },
        {
          name: 'HKDF-Expand-Label',
          value: 'HkdfLabel(length, "tls13 " + label, context) -> key, iv',
          note: 'Domain-separates every key, IV, and finished_key.',
        },
      ],
    },
    securityProperty:
      'Cryptographic key separation and transcript binding across handshake phases via HKDF-Extract and HKDF-Expand-Label.',
    cryptographicRoles: ['key-derivation', 'transcript-integrity'],
    relatedExhibitIds: ['hkdf', 'sha256', 'hmac-hash'],
  },
  {
    id: 'application-traffic',
    order: 6,
    title: 'Application Traffic: AEAD Record Protection & Per-Record Nonces',
    direction: 'both-endpoints',
    rfcSections: ['RFC 8446 §5.2', 'RFC 8446 §5.3'],
    simplifiedSummary:
      'Application data is carried in AEAD-encrypted records (such as AES-GCM or ChaCha20-Poly1305) where each record’s unique nonce is formed by XORing the static IV with the 64-bit sequence number.',
    detailedExplanation:
      'Once Finished messages are verified, both endpoints switch to client_application_traffic_secret_0 and server_application_traffic_secret_0. Every TLS 1.3 record is protected exclusively by an Authenticated Encryption with Associated Data (AEAD) algorithm (RFC 8446 §5.2)—legacy stream ciphers like RC4 and unauthenticated MAC-then-encrypt CBC modes are eliminated. The 5-byte TLSCiphertext record header serves as Additional Authenticated Data (AAD), protecting record framing against tampering. Crucially, the per-record nonce (§5.3) is never transmitted on the wire: it is computed deterministically by padding the 64-bit record sequence number on the left with zeros and XORing it with the derived write IV, preventing nonce reuse across records.',
    conceptualPayload: {
      label: 'TLSCiphertext AEAD Record (Conceptual Framing)',
      illustrativeNotice: ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'additional_data (5-byte header)',
          value: 'opaque_type=23 (0x17) || legacy_version=0x0303 || length=0x0028',
          note: 'Authenticated as AAD so record lengths/headers cannot be altered.',
        },
        {
          name: 'sequence_number',
          value: '0x0000000000000000 (record #0, increments per record)',
          note: 'Implicit counter maintained independently by sender and receiver.',
        },
        {
          name: 'per_record_nonce',
          value: 'write_iv XOR padded_sequence_number -> 0x4b12...0001 (synthetic)',
          note: 'Unique per record without transmitting an explicit IV on the wire.',
        },
        {
          name: 'encrypted_record',
          value: 'AEAD-Encrypt(key, nonce, AAD, plaintext || content_type) || 16-byte tag',
          note: 'Provides confidentiality, integrity, and content-type hiding.',
        },
      ],
    },
    securityProperty:
      'Authenticated encryption (confidentiality + integrity + AAD framing protection) with deterministic, non-repeating per-record nonces.',
    cryptographicRoles: ['aead-record'],
    relatedExhibitIds: ['aes-gcm', 'otp-chacha20'],
  },
  {
    id: 'summary-exhibit-map',
    order: 7,
    title: 'End-to-End Summary, Role Separation & TLS 1.2 / PSK Comparison',
    direction: 'conceptual',
    rfcSections: ['RFC 8446 §2'],
    simplifiedSummary:
      'TLS 1.3 composes distinct primitives—ephemeral key exchange, certificate authentication, HKDF key derivation, Finished transcript integrity, and AEAD records—rather than relying on a single cipher.',
    detailedExplanation:
      'Tracing RFC 8446 §2 end to end shows why no single primitive "does TLS": ephemeral ECDHE (with post-quantum hybrid KEMs emerging) establishes forward-secret entropy; X.509 trust-chain validation plus CertificateVerify signatures authenticate the peer; HKDF derives domain-separated secrets from the transcript hash; Finished HMAC confirms key agreement and transcript integrity; and AEAD (AES-GCM or ChaCha20-Poly1305) protects application records. Compared to TLS 1.2, TLS 1.3 removes static RSA key transport, CBC-mode ciphers, RC4, SHA-1, and renegotiation, encrypts server certificates, and completes full handshakes in 1-RTT. Note on Pre-Shared Key (PSK) resumption (RFC 8446 §2.2) and 0-RTT early data (§2.3): PSK handshakes reuse a prior session ticket in place of certificate authentication (optionally combined with ECDHE for forward secrecy), while 0-RTT trades replay protection for zero-round-trip latency; both PSK and 0-RTT are conceptually contrasted here and are explicitly out of interactive simulation scope for v1.',
    conceptualPayload: {
      label: 'End-to-End Primitive & Scope Comparison Matrix',
      illustrativeNotice: ILLUSTRATIVE_NOTICE,
      fields: [
        {
          name: 'Key Establishment (1-RTT)',
          value: 'ECDHE (X25519 / P-256) or hybrid PQ-KEM',
          note: 'Provides forward secrecy; replaces TLS 1.2 static RSA key transport.',
        },
        {
          name: 'Authentication & Integrity',
          value: 'X.509 Certificate + CertificateVerify + Finished HMAC',
          note: 'Separates CA trust-chain/identity verification from transcript MAC.',
        },
        {
          name: 'Record Confidentiality & Integrity',
          value: 'AEAD only (AES-GCM, ChaCha20-Poly1305)',
          note: 'Replaces TLS 1.2 MAC-then-encrypt CBC and RC4.',
        },
        {
          name: 'PSK (§2.2) & 0-RTT (§2.3)',
          value: 'Conceptual comparison only — out of v1 interactive scope',
          note: 'Resumption replaces certificates with a PSK; 0-RTT carries replay risks.',
        },
      ],
    },
    securityProperty:
      'Defense-in-depth composition: each cryptographic role is isolated to a dedicated, standards-backed primitive.',
    cryptographicRoles: [
      'key-exchange',
      'authentication',
      'key-derivation',
      'transcript-integrity',
      'aead-record',
    ],
    relatedExhibitIds: [
      'diffie-hellman',
      'ecc',
      'rsa-signatures',
      'hkdf',
      'sha256',
      'hmac-hash',
      'aes-gcm',
      'otp-chacha20',
      'post-quantum-kem',
    ],
  },
];

export const TLS13_KEY_SCHEDULE: TlsKeyScheduleNode[] = [
  {
    id: 'early-secret',
    stage: 'early',
    label: 'Early Secret',
    operation: 'HKDF-Extract',
    inputs: ['Salt: 0 (Hash.length zero bytes)', 'IKM: 0 (no PSK in 1-RTT full handshake)'],
    transcriptContext: 'None (initial extraction before handshake transcript)',
    derivedOutputs: ['Derive-Secret(., "derived", "") -> salt for Handshake Secret'],
    illustrativeValue: 'Illustrative synthetic value: 0x33ad0a1c...e941 (not wire-compatible)',
    securityProperty: 'Initializes the HKDF state cleanly even when no PSK is present.',
    rfcSection: 'RFC 8446 §7.1',
    cryptographicRoles: ['key-derivation'],
    relatedExhibitIds: ['hkdf', 'sha256'],
  },
  {
    id: 'handshake-secret',
    stage: 'handshake',
    label: 'Handshake Secret',
    operation: 'HKDF-Extract',
    inputs: [
      'Salt: Derive-Secret(Early Secret, "derived", "")',
      'IKM: Ephemeral (EC)DHE Shared Secret',
    ],
    transcriptContext: 'Uses empty message hash for "derived" salt transition',
    derivedOutputs: [
      'client_handshake_traffic_secret',
      'server_handshake_traffic_secret',
      'Derive-Secret(., "derived", "") -> salt for Master Secret',
    ],
    illustrativeValue: 'Illustrative synthetic value: 0x9c40e21b...71a4 (not wire-compatible)',
    securityProperty: 'Injects forward-secret ephemeral key agreement entropy into the schedule.',
    rfcSection: 'RFC 8446 §7.1',
    cryptographicRoles: ['key-exchange', 'key-derivation'],
    relatedExhibitIds: ['diffie-hellman', 'ecc', 'hkdf'],
  },
  {
    id: 'handshake-traffic-secrets',
    stage: 'handshake',
    label: 'Handshake Traffic Secrets',
    operation: 'Derive-Secret',
    inputs: ['Secret: Handshake Secret', 'Labels: "c hs traffic" / "s hs traffic"'],
    transcriptContext: 'Transcript-Hash(ClientHello || ServerHello)',
    derivedOutputs: [
      'Handshake AEAD write key & write IV',
      'finished_key = HKDF-Expand-Label(traffic_secret, "finished", "", Hash.length)',
    ],
    illustrativeValue: 'Illustrative synthetic value: 0x6a02f791...0b55 (not wire-compatible)',
    securityProperty:
      'Encrypts EncryptedExtensions, Certificate, CertificateVerify, and binds Finished MACs.',
    rfcSection: 'RFC 8446 §7.1',
    cryptographicRoles: ['key-derivation', 'transcript-integrity'],
    relatedExhibitIds: ['hkdf', 'sha256', 'hmac-hash'],
  },
  {
    id: 'master-secret',
    stage: 'master',
    label: 'Master Secret',
    operation: 'HKDF-Extract',
    inputs: [
      'Salt: Derive-Secret(Handshake Secret, "derived", "")',
      'IKM: 0 (Hash.length zero bytes)',
    ],
    transcriptContext: 'Uses empty message hash for "derived" salt transition',
    derivedOutputs: [
      'client_application_traffic_secret_0',
      'server_application_traffic_secret_0',
    ],
    illustrativeValue: 'Illustrative synthetic value: 0x18fe44d9...88c0 (not wire-compatible)',
    securityProperty: 'Transitions from handshake protection to authenticated application keys.',
    rfcSection: 'RFC 8446 §7.1',
    cryptographicRoles: ['key-derivation'],
    relatedExhibitIds: ['hkdf', 'sha256'],
  },
  {
    id: 'application-traffic-keys',
    stage: 'traffic',
    label: 'Application Traffic Keys & Per-Record IV',
    operation: 'HKDF-Expand-Label',
    inputs: [
      'Secret: client/server_application_traffic_secret_0',
      'Labels: "key" and "iv"',
    ],
    transcriptContext: 'Transcript-Hash(ClientHello .. server Finished)',
    derivedOutputs: [
      '[sender]_write_key (16 or 32 bytes)',
      '[sender]_write_iv (12 bytes for AEAD nonce XOR)',
    ],
    illustrativeValue: 'Illustrative synthetic value: key 0x4b12...0001 (not wire-compatible)',
    securityProperty:
      'Derives domain-separated AEAD keys and static IVs for encrypted application records.',
    rfcSection: 'RFC 8446 §7.3',
    cryptographicRoles: ['key-derivation', 'aead-record'],
    relatedExhibitIds: ['hkdf', 'aes-gcm', 'otp-chacha20'],
  },
];

export const TLS13_GLOSSARY: TlsGlossaryTerm[] = [
  {
    id: 'key-share',
    term: 'key_share',
    shortDefinition:
      'A TLS 1.3 extension carrying ephemeral public key parameters in ClientHello and ServerHello.',
    detailedNote:
      'Sending key_share in the initial ClientHello lets both endpoints compute an ephemeral Diffie-Hellman shared secret in 1-RTT without a separate key-exchange round trip.',
    rfcSection: 'RFC 8446 §4.2.8',
    relatedExhibitIds: ['diffie-hellman', 'ecc', 'post-quantum-kem'],
  },
  {
    id: 'transcript-hash',
    term: 'Transcript-Hash',
    shortDefinition:
      'A running cryptographic hash (e.g., SHA-256) over the concatenation of handshake messages sent and received so far.',
    detailedNote:
      'Binding key derivation (Derive-Secret), CertificateVerify signatures, and Finished MACs to Transcript-Hash prevents an attacker from altering earlier handshake parameters.',
    rfcSection: 'RFC 8446 §4.4.1',
    relatedExhibitIds: ['sha256'],
  },
  {
    id: 'hkdf',
    term: 'HKDF (Extract & Expand-Label)',
    shortDefinition:
      'HMAC-based Key Derivation Function used to turn shared secrets into independent traffic keys and IVs.',
    detailedNote:
      'TLS 1.3 uses HKDF-Extract to concentrate entropy and HKDF-Expand-Label (incorporating explicit string labels and Transcript-Hash context) to isolate every derived key.',
    rfcSection: 'RFC 8446 §7.1',
    relatedExhibitIds: ['hkdf', 'hmac-hash', 'sha256'],
  },
  {
    id: 'certificate-verify',
    term: 'CertificateVerify',
    shortDefinition:
      'A digital signature proving the sender possesses the private key corresponding to its Certificate.',
    detailedNote:
      'CertificateVerify signs a domain-separated context string concatenated with Transcript-Hash(ClientHello..Certificate). It complements—but does not replace—X.509 trust-chain and identity validation.',
    rfcSection: 'RFC 8446 §4.4.3',
    relatedExhibitIds: ['rsa-signatures', 'ecc', 'sha256'],
  },
  {
    id: 'finished',
    term: 'Finished',
    shortDefinition:
      'An HMAC over the handshake transcript that confirms both endpoints hold identical keys and saw an untampered handshake.',
    detailedNote:
      'Finished uses a finished_key derived from the handshake traffic secret. Unlike CertificateVerify (asymmetric signature), Finished is a symmetric MAC providing key confirmation and transcript integrity.',
    rfcSection: 'RFC 8446 §4.4.4',
    relatedExhibitIds: ['hmac-hash', 'sha256'],
  },
  {
    id: 'aead',
    term: 'AEAD (Authenticated Encryption with Associated Data)',
    shortDefinition:
      'A symmetric cipher construction that simultaneously encrypts plaintext and authenticates both ciphertext and unencrypted headers.',
    detailedNote:
      'TLS 1.3 mandates AEAD ciphers (such as AES-GCM and ChaCha20-Poly1305) for record protection, using a per-record nonce formed by XORing the static write IV with the 64-bit sequence number.',
    rfcSection: 'RFC 8446 §5.2',
    relatedExhibitIds: ['aes-gcm', 'otp-chacha20'],
  },
  {
    id: 'psk-resumption',
    term: 'PSK / Resumption (and 0-RTT)',
    shortDefinition:
      'Session resumption using a Pre-Shared Key established in an earlier connection instead of re-sending certificates.',
    detailedNote:
      'In RFC 8446 §2.2, a PSK can be paired with ephemeral ECDHE for forward secrecy. Optional 0-RTT early data (§2.3) lets clients send application data in the first flight, but lacks replay protection and is out of v1 interactive scope.',
    rfcSection: 'RFC 8446 §2.2',
    relatedExhibitIds: ['hkdf', 'diffie-hellman'],
  },
];

export const TLS13_REFERENCES: TlsReference[] = [
  {
    id: 'rfc-8446',
    code: 'RFC 8446',
    title: 'The Transport Layer Security (TLS) Protocol Version 1.3',
    publisher: 'IETF',
    url: 'https://datatracker.ietf.org/doc/html/rfc8446',
    accessedAt: '2026-12-03',
    scope:
      'Normative specification for the 1-RTT handshake (§2, §4), AEAD record protection & per-record nonces (§5.2–§5.3), and the HKDF key schedule (§7.1–§7.4).',
  },
  {
    id: 'rfc-5869',
    code: 'RFC 5869',
    title: 'HMAC-based Extract-and-Expand Key Derivation Function (HKDF)',
    publisher: 'IETF',
    url: 'https://datatracker.ietf.org/doc/html/rfc5869',
    accessedAt: '2026-12-03',
    scope:
      'Defines HKDF-Extract and HKDF-Expand, the two-stage extract-then-expand construction used throughout the TLS 1.3 key schedule.',
  },
  {
    id: 'nist-sp-800-56c',
    code: 'NIST SP 800-56C Rev. 2',
    title: 'Recommendation for Key-Derivation Methods in Key-Establishment Schemes',
    publisher: 'NIST',
    url: 'https://csrc.nist.gov/pubs/sp/800/56/c/r2/final',
    accessedAt: '2026-12-03',
    scope:
      'Guidance on two-step extraction-then-expansion key derivation from ephemeral (EC)DHE shared secrets.',
  },
  {
    id: 'nist-sp-800-38d',
    code: 'NIST SP 800-38D',
    title: 'Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC',
    publisher: 'NIST',
    url: 'https://csrc.nist.gov/pubs/sp/800/38/d/final',
    accessedAt: '2026-12-03',
    scope:
      'Defines AES-GCM authenticated encryption with associated data (AAD), authentication tags, and strict IV/nonce uniqueness requirements.',
  },
  {
    id: 'iana-tls-parameters',
    code: 'IANA TLS Parameters',
    title: 'Transport Layer Security (TLS) Parameters Registry',
    publisher: 'IANA',
    url: 'https://www.iana.org/assignments/tls-parameters',
    accessedAt: '2026-12-03',
    scope:
      'Authoritative registry for TLS 1.3 cipher suites, supported groups (e.g., X25519), signature schemes, and extension code points.',
  },
];

export function validateTls13Walkthrough(
  stages: TlsStage[] = TLS13_STAGES,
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

    if (!stage.rfcSections.length) {
      errors.push(`Missing rfcSections in stage "${stage.id}"`);
    } else {
      for (const citation of stage.rfcSections) {
        if (!RFC_8446_SECTION_PATTERN.test(citation)) {
          errors.push(`Invalid RFC 8446 citation "${citation}" in stage "${stage.id}"`);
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
