# 🏛️ Cryptography Museum

<div align="center">

[![CI](https://github.com/Arjundevjha/Cryptography/actions/workflows/ci.yml/badge.svg)](https://github.com/Arjundevjha/Cryptography/actions/workflows/ci.yml)
[![License: MITNC-1.1](https://img.shields.io/badge/License-MITNC--1.1-red.svg)](https://github.com/the-shop/mitnc/blob/v1.1/LICENSE)
[![Python Engine: Stdlib Only](https://img.shields.io/badge/Python%20Crypto-Stdlib%20Only-3776AB?style=flat-square&logo=python&logoColor=white)](STYLE_GUIDE.md)

**An interactive 2D & 3D cryptography museum, structured learning curriculum, RFC 8446 TLS 1.3 walkthrough, and zero-dependency Python cipher engine.**

[Live Museum](https://cryptography-delta.vercel.app) • [Feature Tour](#-feature-tour) • [Exhibit Catalog](#-25-exhibits--python-modules) • [Quickstart](#-clean-checkout-local-setup) • [Architecture](docs/architecture.md) • [Contributing](CONTRIBUTING.md) • [Security](SECURITY.md)

</div>

> [!CAUTION]
> **Educational-Only Cryptography (ADR-002)**: All cryptographic algorithms in [`methods/`](methods/), interactive cipher workbenches, synthetic attack labs, and the TLS 1.3 walkthrough are **for educational demonstration only**. They are **not** constant-time, **not** audited for production, and **must never** be used to protect real data or production systems. Production applications should use established, maintained cryptographic libraries.

---

## 📖 Overview

The **Cryptography Museum** pairs an accessible, progressive-enhancement Next.js web application with a pure-Python standard-library cryptography engine (`methods/`) served via FastAPI.

Visitors can explore over two millennia of secret writing without requiring WebGL, then optionally step into an interactive 3D Three.js museum:

- **2D-First Accessibility (ADR-001)**: All core educational content—25 sourced exhibits, 3 guided learning paths, and the TLS 1.3 protocol walkthrough—renders as fast, keyboard-navigable HTML with zero Three.js or `.glb` downloads on 2D routes.
- **Canonical Exhibit Content**: One canonical registry ([`web/src/data/exhibitCatalog.ts`](web/src/data/exhibitCatalog.ts)) powers the 2D catalogue, exhibit detail pages, learning paths, and 3D museum pedestals to prevent content drift.
- **Zero-External-Dependency Python Engine**: Every cipher, hash function, signature scheme, and cryptanalysis demonstration in [`methods/`](methods/) is implemented using only the Python standard library for transparency and auditability.

---

## 🌟 Feature Tour

| Experience | Route | Highlights |
| :--- | :--- | :--- |
| **Museum Homepage** | [`/`](https://cryptography-delta.vercel.app) | Accessible 2D entry point introducing the three wings, guided learning paths, TLS 1.3 walkthrough, and optional 3D gallery. |
| **Exhibit Catalogue & Detail Pages** | [`/exhibits`](https://cryptography-delta.vercel.app/exhibits) & `/exhibits/[slug]` | Filter and search all **25 sourced exhibits** across Classical, Historical, and Modern wings; view primary-source references, live workbenches, and synthetic cryptanalysis attack labs. |
| **Guided Learning Paths** | [`/learn`](https://cryptography-delta.vercel.app/learn) | **3 structured curricula** (*History of Secret Writing*, *Mathematics Behind Cryptography*, *Modern Cryptographic Engineering*) spanning **16 ordered steps** with worked examples, objective-aligned knowledge checks, and local-only `localStorage` progress. |
| **TLS 1.3 Protocol Walkthrough** | [`/protocols/tls-1-3`](https://cryptography-delta.vercel.app/protocols/tls-1-3) | **RFC 8446** 7-stage Full 1-RTT handshake explorer, 5-node HKDF key-schedule ladder (`Early Secret` → `Handshake Secret` → `Master Secret`), cryptographic role separation, 7-term glossary, TLS 1.2 / 0-RTT comparisons, and 5 normative references (*illustrative synthetic examples — not wire-compatible*). |
| **Interactive 3D WebGL Museum** | [`/3d`](https://cryptography-delta.vercel.app/3d) | Dynamically loaded Three.js radial museum with 3 wings, 4 Hall of Fame memorial statues (Al-Kindi, Alan Turing, Claude Shannon, Diffie & Hellman with Ralph Merkle), WASD / OrbitControls traversal, 2D map HUD (`[M]`), procedural Web Audio, and the Museum Passport challenge. |

> [!NOTE]
> Hosted screenshots and walkthrough demo media are generated via `npm run capture:launch` and hosted externally (zero binary media assets are committed to git). See the **[Launch Assets & Screenshot Guide](docs/launch-assets.md)** for exact capture commands, accessible alt text, and embed instructions.

---

## 🏛️ 25 Exhibits & Python Modules

All 25 exhibits in [`web/src/data/exhibitCatalog.ts`](web/src/data/exhibitCatalog.ts) are backed by primary references and educational Python implementations:

| Wing | Exhibit | Era / Standard | Mechanism | Known Weakness / Limitation | Python Module |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Classical** | **Caesar Cipher** | c. 58 BC | Monoalphabetic shift: $C = (P + k) \bmod 26$ | Trivial 25-key brute-force & frequency analysis | [`methods/classical/caesar.py`](methods/classical/caesar.py) |
| **Classical** | **Scytale Cipher** | c. 400 BC | Columnar transposition around a rod of diameter $d$ | Divisor search & anagramming | [`methods/historical/scytale.py`](methods/historical/scytale.py) |
| **Classical** | **Polybius Square** | c. 150 BC | $5 \times 5$ matrix mapping letters to $(row, col)$ | Preserves underlying letter frequencies | [`methods/historical/polybius.py`](methods/historical/polybius.py) |
| **Classical** | **Vigenère Cipher** | 1553 AD | Keyword-driven polyalphabetic substitution | Kasiski examination & Index of Coincidence | [`methods/classical/vigenere.py`](methods/classical/vigenere.py) |
| **Classical** | **Affine Cipher** | c. 1600s | Linear map $E(x) = (ax + b) \bmod 26$, $\gcd(a, 26)=1$ | Small keyspace (312 keys) & known-plaintext attack | [`methods/classical/affine.py`](methods/classical/affine.py) |
| **Classical** | **Playfair Cipher** | 1854 AD | $5 \times 5$ digraph substitution | Digram frequency analysis | [`methods/classical/playfair.py`](methods/classical/playfair.py) |
| **Classical** | **Substitution Cipher** | Ancient–1800s | Keyed 26-letter alphabet permutation | Frequency analysis & pattern matching | [`methods/classical/substitution.py`](methods/classical/substitution.py) |
| **Historical** | **Jefferson Wheel Cipher** | 1795 AD | 36-disk rotating alphabet cylinder | Known-plaintext alignment & small-order search | [`methods/historical/jefferson_disk.py`](methods/historical/jefferson_disk.py) |
| **Historical** | **ADFGVX Cipher** | 1918 AD | $6 \times 6$ Polybius grid + keyed columnar transposition | Columnar key recovery & mono-column frequency | [`methods/historical/adfgvx.py`](methods/historical/adfgvx.py) |
| **Historical** | **Enigma Machine** | 1918–1945 | Stepping rotors, plugboard, and reflector | Self-encryption impossible; Bombe crib attacks | [`methods/historical/enigma/`](methods/historical/enigma/) |
| **Historical** | **Lorenz SZ42** | 1940–1945 | 12-pinwheel ITA2 Baudot stream cipher | Depth attacks on reused keystreams | [`methods/historical/lorenz/`](methods/historical/lorenz/) |
| **Modern** | **Diffie-Hellman Exchange** | 1976 AD | Modular exponentiation key agreement $g^{ab} \bmod p$ | MitM without authentication; Shor's algorithm | [`methods/modern/keypair.py`](methods/modern/keypair.py) |
| **Modern** | **RSA Vault** | 1977 AD | Asymmetric encryption $C \equiv M^e \pmod n$ | Small-prime factoring; Shor's algorithm | [`methods/modern/rsa.py`](methods/modern/rsa.py) |
| **Modern** | **RSA Digital Signatures** | 1978 AD | Asymmetric authentication & non-repudiation | Weak padding or small-exponent attacks | [`methods/modern/digital_signatures.py`](methods/modern/digital_signatures.py) |
| **Modern** | **Lamport-Merkle Signatures** | 1979 AD | Hash-based one-time & Merkle tree signatures | Leaf reuse leaks half of private key bits | [`methods/modern/hash_signatures.py`](methods/modern/hash_signatures.py) |
| **Modern** | **Shamir Secret Sharing** | 1979 AD | $(t, n)$ threshold polynomial interpolation over $GF(p)$ | Requires verifiable extensions for share integrity | [`methods/modern/secret_sharing.py`](methods/modern/secret_sharing.py) |
| **Modern** | **Elliptic Curve Cryptography** | 1985 AD | `secp256r1` ECDH key agreement & ECDSA signatures | Nonce ($k$) reuse leaks private key; Shor's algorithm | [`methods/modern/ecc.py`](methods/modern/ecc.py) |
| **Modern** | **Schnorr Zero-Knowledge Proof** | 1989 AD | 3-move $\Sigma$-protocol proving knowledge of $x$ | Nonce ($r$) reuse leaks secret $x$ | [`methods/modern/contemporary.py`](methods/modern/contemporary.py) |
| **Modern** | **Multi-Hash & HMAC** | 1996–2015 | SHA-256, BLAKE2b/s, MD5, and keyed HMAC | MD5 collision broken; raw Merkle–Damgård length-extension | [`methods/modern/hash_functions.py`](methods/modern/hash_functions.py), [`methods/modern/digital_signatures.py`](methods/modern/digital_signatures.py) |
| **Modern** | **AES Vault** | 2001 AD | Rijndael SPN block cipher (CTR & CBC) | Unauthenticated CBC bit-flipping & padding oracle | [`methods/modern/aes.py`](methods/modern/aes.py), [`methods/modern/symmetric.py`](methods/modern/symmetric.py) |
| **Modern** | **SHA-256 Vault** | 2001 AD | 64-round Merkle–Damgård compression function | Length-extension when used raw as a MAC | [`methods/modern/hash_functions.py`](methods/modern/hash_functions.py) |
| **Modern** | **AES-GCM (AEAD)** | 2007 AD | AES-CTR confidentiality + GHASH integrity | Nonce reuse leaks GHASH key $H$ & XORs | [`methods/modern/aead.py`](methods/modern/aead.py) |
| **Modern** | **HKDF (RFC 5869)** | 2010 AD | `HKDF-Extract` + `HKDF-Expand` key derivation | Weak input keying material (IKM) entropy | [`methods/modern/kdf.py`](methods/modern/kdf.py) |
| **Modern** | **One-Time Pad & ChaCha20** | 1917 / 2008 | Vernam XOR & RFC 8439 ChaCha20 stream cipher | Key/nonce reuse leaks $P_1 \oplus P_2$ | [`methods/modern/stream_ciphers.py`](methods/modern/stream_ciphers.py) |
| **Modern** | **Post-Quantum ML-KEM** | 2024 AD | Module Learning-With-Errors (LWE) lattice KEM | Educational toy parameters (`q = 3329`), not FIPS 203 prod | [`methods/modern/contemporary.py`](methods/modern/contemporary.py) |

---

## 🚀 Clean-Checkout Local Setup

### Prerequisites

Aligned with [`.github/workflows/ci.yml`](.github/workflows/ci.yml):
- **Python**: `3.11+` (CI tests `3.11` and `3.12`)
- **Node.js**: `22.x` (CI runs Node `22`; `20+` supported)
- **npm**: `10.x+`

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/Arjundevjha/Cryptography.git
cd Cryptography

# Python backend & test dependencies (plus pylint for static analysis)
python3 -m pip install pytest pylint -r web/requirements.txt

# Node.js frontend dependencies
cd web && npm ci && cd ..
```

### 2. Run Locally

Launch both Next.js (`http://localhost:3000`) and FastAPI (`http://localhost:8000`) concurrently:

```bash
cd web
npm run dev:all
```

- **2D Museum & Learning Paths**: `http://localhost:3000`
- **3D WebGL Museum**: `http://localhost:3000/3d`
- **FastAPI OpenAPI Docs**: `http://localhost:8000/api/docs`

Or run each server in its own terminal:

```bash
# Terminal 1: FastAPI backend (run from repository root)
PYTHONPATH=. python3 -m uvicorn web.api.main:app --port 8000 --reload

# Terminal 2: Next.js frontend
cd web && npm run dev
```

---

## 🧪 Verification & Test Gates

Every command below is verified against [`web/package.json`](web/package.json), [`pytest.ini`](pytest.ini), and [`.github/workflows/ci.yml`](.github/workflows/ci.yml):

```bash
# 1. Python unit, Known-Answer Test (KAT), and FastAPI tests
python3 -m pytest -q
python3 -m pytest web/api/test_main.py -q

# 2. Python static analysis (enforced at 10.00/10 in CI)
python3 -m pylint methods/

# 3. Frontend Jest unit tests, TypeScript check, ESLint, and dead-code audit
cd web
npm test -- --watchAll=false
npx tsc --noEmit
npm run lint
npx --yes fallow dead-code

# 4. Next.js production build
npm run build
cd ..

# 5. Playwright E2E suite (from repo root)
bash scripts/run_e2e.sh

# 6. Consolidated repository diagnostic check
python3 scripts/diagnose.py --check
```

---

## 🐍 Standalone Python Engine Usage

All `methods/` modules can be imported directly using only the Python standard library (see [`STYLE_GUIDE.md`](STYLE_GUIDE.md)):

```python
from methods.classical.caesar import encrypt as caesar_encrypt, decrypt as caesar_decrypt
from methods.historical.enigma import Enigma, Keyboard, Plugboard, Reflector, Rotor
from methods.modern.hash_functions import sha256
from methods.modern.symmetric import generate_key, generate_iv, encrypt as aes_encrypt, decrypt as aes_decrypt

# Classical
ct = caesar_encrypt("DEFEND THE EAST WALL", shift=7)
assert caesar_decrypt(ct, shift=7) == "DEFEND THE EAST WALL"

# Historical (Enigma)
rotors = [
    Rotor("EKMFLGDQVZNTOWYHXUSPAIBRCJ", "Q"),
    Rotor("AJDKSIRUXBLHWTMCQGZNPYFVOE", "W"),
    Rotor("BDFHJLCPRTXVZNYEIWGAKMUSQO", "V"),
]
enigma = Enigma(Reflector("YRUHQSLDPXNGOKMIEBFZCWVJAT"), rotors, Plugboard(["AB"]), Keyboard())
enigma.set_key("ABC")
enc = enigma.process_message("OPERATION")

# Modern (Educational AES-256-CBC & SHA-256)
key, iv = generate_key(), generate_iv()
blob = aes_encrypt("Educational Demo", key, iv)
assert aes_decrypt(blob, key, iv) == "Educational Demo"
digest = sha256("Provenance")
```

---

## 📚 Documentation & Governance

- **[Technical Architecture Guide](docs/architecture.md)** — Next.js App Router + FastAPI serverless rewrite topology, canonical data contracts, 2D/3D bundle isolation, `methods/` layout, and security middleware.
- **[Launch Assets & Screenshot Guide](docs/launch-assets.md)** — Reproducible Playwright screenshot capture, accessible alt text, demo storyboard, and GitHub Release hosting instructions.
- **[Staged Public Launch Plan](docs/launch-plan.md)** — Verified production smoke-test evidence, 3-wave rollout schedule, community-rule compliance checklist, tailored launch copy drafts, and feedback triage workflow.
- **[Good First Issues](docs/good-first-issues.md)** — Curated contributor starter issues with file pointers, acceptance criteria, and verification commands.
- **[Contributing Guide](CONTRIBUTING.md)** — Branching workflow, architectural invariants, CI verification gates, and PR review expectations.
- **[Security Policy](SECURITY.md)** — Vulnerability reporting, threat model, and ADR-002 non-production scope.
- **[Python Style Guide](STYLE_GUIDE.md)** — Zero-external-crypto-dependency invariant and `pylint` rules.
- **[License](LICENSE)** — MIT License.
