import { EXHIBIT_CATALOG, type ExhibitCatalogEntry } from './exhibitCatalog';

export type LearningPathDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface KnowledgeCheckItem {
  question: string;
  options: string[];
  correctIndex: number;
  feedback: string[];
}

interface LearningWorkedExample {
  title: string;
  input: string;
  walkthrough: string[];
  output: string;
}

export interface LearningStep {
  slug: string;
  exhibitId: string;
  title: string;
  learningObjective: string;
  guidedExplanation: string;
  workedExample: LearningWorkedExample;
  knowledgeCheck: KnowledgeCheckItem;
  nextConceptNote: string;
}

export interface LearningPath {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  difficulty: LearningPathDifficulty;
  estimatedMinutes: number;
  prerequisites: string[];
  learningOutcomes: string[];
  recommendedNextPathSlug?: string;
  steps: LearningStep[];
}

const ROUTE_SAFE_PATTERN = /^[a-z0-9-]+$/;

export const LEARNING_PATHS: LearningPath[] = [
  {
    slug: 'history-of-secret-writing',
    title: 'History of Secret Writing',
    subtitle: 'From Spartan Transposition Sticks to WWII Electro-Mechanical Ciphers',
    description:
      'Trace how cryptographers evolved from rearranging letters by hand to building polyalphabetic tables and electro-mechanical rotor machines—and how cryptanalysts broke each generation.',
    difficulty: 'beginner',
    estimatedMinutes: 25,
    prerequisites: [
      'No prior cryptography or higher mathematics required',
      'Basic familiarity with the 26-letter Latin alphabet',
    ],
    learningOutcomes: [
      'Distinguish transposition ciphers (reordering letters) from substitution ciphers (replacing letters).',
      'Explain why monoalphabetic ciphers fall to letter-frequency analysis.',
      'Describe how polyalphabetic keys and rotor stepping flatten single-letter frequency.',
    ],
    recommendedNextPathSlug: 'mathematics-behind-cryptography',
    steps: [
      {
        slug: 'scytale',
        exhibitId: 'scytale',
        title: 'Spartan Scytale: Transposition in Space',
        learningObjective:
          'Demonstrate how a fixed-circumference transposition cipher reorders plaintext characters without changing their identities.',
        guidedExplanation:
          'The ancient Spartan scytale is a transposition cipher: every letter in the message stays the exact same letter, but its position changes. Wrapping a strip of parchment around a wooden rod of fixed diameter aligns letters along columns; unwrapping the strip scrambles those columns into a linear sequence. Anyone with a rod of the exact same diameter can recover the message, while an interceptor sees only a permutation of the original letters.',
        workedExample: {
          title: 'Transposing with a 3-row Scytale',
          input: 'HELPME (6 characters, 3 rows x 2 columns)',
          walkthrough: [
            'Write the plaintext down 3 rows, filling columns left to right: Row 1 = H, E; Row 2 = L, P; Row 3 = M, E.',
            'Unwrap the strip and read across each row in order: Row 1 (HE) + Row 2 (LP) + Row 3 (ME) — or read row-by-row when written across columns: H M E L P E depending on wrap convention.',
            'Using standard column-write / row-read on a 3-column grid (width = 3): Row 1 = H E L, Row 2 = P M E -> read columns down: H P, E M, L E.',
          ],
          output: 'HPEMLE (same letter counts: 2x E, 1x H, L, M, P)',
        },
        knowledgeCheck: {
          question:
            'If you intercept a message encrypted with a Spartan scytale and count the letters, what will you observe compared to normal plaintext?',
          options: [
            'Every letter is shifted 3 places forward in the alphabet.',
            'The individual letter frequencies match the original plaintext because no letters were replaced.',
            'Each letter is replaced by a random two-digit number.',
          ],
          correctIndex: 1,
          feedback: [
            'Shifting letters forward describes a Caesar substitution cipher, not a scytale transposition.',
            'Correct: transposition only permutes character positions, so the multiset of letters (and their overall frequencies) remains identical to the plaintext.',
            'Replacing letters with numbers describes a Polybius-style encoding or homophonic cipher, not a transposition rod.',
          ],
        },
        nextConceptNote:
          'Transposition hides structure by moving letters. Next, we keep letter positions fixed and instead replace each letter with another.',
      },
      {
        slug: 'caesar',
        exhibitId: 'caesar',
        title: 'Caesar Cipher: Fixed-Shift Substitution',
        learningObjective:
          'Compute a Caesar shift modulo 26 and explain why a 25-key space is trivially broken by exhaustive search.',
        guidedExplanation:
          'Attributed to Julius Caesar, this monoalphabetic substitution cipher maps each letter A–Z (0–25) to (x + k) mod 26 for a secret shift k. Because there are only 25 non-trivial shifts in the English alphabet, an attacker does not even need frequency statistics—testing every possible shift takes seconds by hand.',
        workedExample: {
          title: 'Encrypting ATTACK with shift k = 3',
          input: 'ATTACK (k = 3)',
          walkthrough: [
            'Convert letters to 0-indexed positions: A=0, T=19, T=19, A=0, C=2, K=10.',
            'Add 3 modulo 26 to each: 3 (D), 22 (W), 22 (W), 3 (D), 5 (F), 13 (N).',
            'To decrypt, subtract 3 modulo 26.',
          ],
          output: 'DWWDFN',
        },
        knowledgeCheck: {
          question: 'Why is the standard Caesar cipher insecure even if the attacker does not know the shift k?',
          options: [
            'There are only 25 non-trivial shifts, so brute-force testing every shift is trivial.',
            'Caesar cipher requires a quantum computer to decrypt.',
            'The shift key must always be 3 according to Roman law.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: a key space of 25 possibilities is exhausted almost instantly by hand or computer.',
            'Quantum computers are unrelated to classical shift ciphers; even a pencil and paper breaks Caesar in under a minute.',
            'Any shift from 1 to 25 can be chosen; 3 was merely Caesar’s documented preference, and all 25 are equally weak.',
          ],
        },
        nextConceptNote:
          'If 25 shifts are too few, what happens if we allow any arbitrary permutation of all 26 letters (26! keys)?',
      },
      {
        slug: 'substitution',
        exhibitId: 'substitution',
        title: 'Monoalphabetic Substitution & Frequency Analysis',
        learningObjective:
          'Explain why a 26! key space still falls to frequency analysis when one ciphertext symbol always represents one plaintext letter.',
        guidedExplanation:
          'A general monoalphabetic substitution cipher replaces each plaintext letter using an arbitrary permutation of the 26-letter alphabet. That yields 26! (over 4 x 10^26) possible keys—far too many for brute force. Yet 9th-century polymath Al-Kindi showed that because every occurrence of "E" maps to the same ciphertext symbol, natural language letter frequencies, digrams (TH, HE), and single-letter words leak the key.',
        workedExample: {
          title: 'Spotting High-Frequency Ciphertext Letters',
          input: 'Ciphertext snippet: "XQZ XQ XQQZ"',
          walkthrough: [
            'Count symbol frequencies: Q appears 4 times, X appears 3 times, Z appears 3 times.',
            'In English, E, T, A, O, I, N dominate long texts, and 2-letter words are often TO, OF, IN, IS, IT.',
            'Mapping the most frequent ciphertext letters and common short-word patterns iteratively reveals the full substitution table.',
          ],
          output: 'Key recovered via statistical patterns without testing 26! keys',
        },
        knowledgeCheck: {
          question:
            'Why does increasing the key space from 25 (Caesar) to 26! (arbitrary monoalphabetic substitution) fail to stop cryptanalysis?',
          options: [
            'Because 26! is smaller than 25.',
            'Because each plaintext letter still maps to a single fixed ciphertext letter, preserving language frequency patterns.',
            'Because substitution ciphers cannot encrypt vowels.',
          ],
          correctIndex: 1,
          feedback: [
            '26! is vastly larger than 25 (approximately 4 x 10^26), so brute force is impossible—the weakness is statistical, not key-space size.',
            'Correct: a fixed 1-to-1 mapping preserves the frequency distribution and digram/trigram structure of the underlying language.',
            'Substitution ciphers encrypt all 26 letters, including vowels.',
          ],
        },
        nextConceptNote:
          'To defeat single-letter frequency analysis, cryptographers needed a single plaintext letter to map to different ciphertext letters at different positions.',
      },
      {
        slug: 'vigenere',
        exhibitId: 'vigenere',
        title: 'Vigenère Cipher: Polyalphabetic Keys',
        learningObjective:
          'Apply a repeating keyword shift to flatten single-letter frequencies and explain how Kasiski examination recovers the key length.',
        guidedExplanation:
          'The Vigenère cipher uses a repeating keyword so that consecutive letters are encrypted with different Caesar shifts. For example, with key LEMON (shifts 11, 4, 12, 14, 13), the first "A" might become "L" while the next "A" becomes "E". This defeated naive frequency analysis for centuries until Charles Babbage and Friedrich Kasiski realized that repeated plaintext phrases spaced by multiples of the key length produce repeated ciphertext sequences—revealing the key length and reducing the problem to several independent Caesar ciphers.',
        workedExample: {
          title: 'Encrypting ATTACKATDAWN with key LEMON',
          input: 'Plaintext: ATTACKATDAWN, Key: LEMONLEMONLE',
          walkthrough: [
            'A(0)+L(11)=L(11), T(19)+E(4)=X(23), T(19)+M(12)=F(5), A(0)+O(14)=O(14), C(2)+N(13)=P(15).',
            'Repeat key for remaining letters: K(10)+L(11)=V(21), A(0)+E(4)=E(4), T(19)+M(12)=F(5), D(3)+O(14)=R(17), A(0)+N(13)=N(13), W(22)+L(11)=H(7), N(13)+E(4)=R(17).',
          ],
          output: 'LXFOPVEFRNHR',
        },
        knowledgeCheck: {
          question: 'What information does Kasiski examination extract first when attacking a Vigenère ciphertext?',
          options: [
            'The likely length of the repeating keyword, by measuring distances between repeated ciphertext sequences.',
            'The exact plaintext of the final sentence.',
            'The prime factors of the modulus.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: finding the key length lets the analyst split the ciphertext into columns, each encrypted with a single Caesar shift.',
            'Kasiski examination does not directly reveal the final sentence; it isolates the key period so frequency analysis can solve each column.',
            'Modular prime factorization applies to RSA, not classical polyalphabetic ciphers.',
          ],
        },
        nextConceptNote:
          'Short repeating keys leak their period. In the 20th century, mechanical rotors promised keys that changed on every single keypress without repeating for thousands of characters.',
      },
      {
        slug: 'enigma',
        exhibitId: 'enigma',
        title: 'Enigma Machine: Stepping Rotors & Reflector',
        learningObjective:
          'Trace how rotor stepping and a reflector create a self-reciprocal polyalphabetic cipher—and identify the fatal flaw that no letter can encrypt to itself.',
        guidedExplanation:
          'The German Enigma machine wired a keyboard through a plugboard, three (or four) rotating scrambler wheels, a fixed reflector, and back through the rotors to a lampboard. Each keypress stepped the rightmost rotor, changing the substitution alphabet on every letter. Because current traveled out and back through the reflector, encryption and decryption used the exact same machine setup—but that symmetry meant a letter could NEVER encrypt to itself, giving Allied codebreakers at Bletchley Park a powerful filter ("crib" elimination) for the Turing-Welchman Bombe.',
        workedExample: {
          title: 'Using the No-Self-Encryption Flaw with a Crib',
          input: 'Crib: WETTERBERICHT vs. Ciphertext: QWEA... vs. ...T...',
          walkthrough: [
            'Align a guessed plaintext crib (e.g., WETTERBERICHT) against the ciphertext.',
            'If any position aligns a plaintext letter with the identical ciphertext letter (e.g., T above T), that alignment is mathematically impossible on Enigma.',
            'Valid alignments form closed letter loops ("menus") that the Bombe tests at high speed to eliminate wrong rotor settings.',
          ],
          output: 'Impossible alignments discarded; valid menu fed to Bombe',
        },
        knowledgeCheck: {
          question:
            'Which structural property of the Enigma reflector gave Allied cryptanalysts a decisive shortcut?',
          options: [
            'The reflector ensured no letter could ever encrypt to itself.',
            'The reflector forced every message to be exactly 16 characters long.',
            'The reflector bypassed the rotors on every third keypress.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: because the reflector paired letters symmetrically without a self-loop, any crib alignment where plaintext[i] === ciphertext[i] could be ruled out immediately.',
            'Enigma messages varied in length; there was no 16-character restriction.',
            'Current always passed through all installed rotors twice (forward and back) on every keypress.',
          ],
        },
        nextConceptNote:
          'While Enigma encrypted letter-by-letter for field units, WWII High Command used a far more complex 12-wheel teleprinter cipher.',
      },
      {
        slug: 'lorenz',
        exhibitId: 'lorenz',
        title: 'Lorenz SZ40/42: Vernam Stream & Colossus',
        learningObjective:
          'Explain how the Lorenz machine generated a binary keystream over 5-bit Baudot code and why reusing wheel settings ("depth") broke it.',
        guidedExplanation:
          'The Lorenz SZ40/42 encrypted 5-bit Baudot teleprinter characters by XORing plaintext bits with a pseudorandom keystream produced by 12 pin-wheels (5 Chi, 5 Psi, and 2 Motor wheels). When German operators mistakenly sent two different messages using the exact same wheel starting positions—a "depth"—XORing the two ciphertexts canceled the keystream (C1 XOR C2 = P1 XOR P2). John Tiltman and Bill Tutte exploited depths to deduce the machine’s internal pin patterns, leading Tommy Flowers to build Colossus, the world’s first programmable electronic digital computer.',
        workedExample: {
          title: 'Keystream Cancellation in a Depth',
          input: 'C1 = P1 XOR K, C2 = P2 XOR K (same keystream K)',
          walkthrough: [
            'Compute C1 XOR C2 = (P1 XOR K) XOR (P2 XOR K).',
            'Since K XOR K = 0, the keystream vanishes, leaving P1 XOR P2.',
            'Statistical differences between Baudot letters allow recovery of P1, P2, and K.',
          ],
          output: 'C1 XOR C2 = P1 XOR P2 (keystream eliminated)',
        },
        knowledgeCheck: {
          question: 'What happens mathematically when two ciphertexts C1 and C2 encrypted with the same binary keystream K are XORed together?',
          options: [
            'The keystream cancels out (K XOR K = 0), leaving P1 XOR P2.',
            'The keystream doubles in strength, making cryptanalysis impossible.',
            'The message automatically converts from Baudot to ASCII.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: XOR is self-inverse, so reusing a stream cipher keystream lets an attacker cancel K and recover P1 XOR P2.',
            'Reusing a keystream is catastrophic, not stronger; modern stream ciphers like AES-GCM and ChaCha20 strictly forbid nonce/key reuse for the same reason.',
            'XOR operates on bits and does not change character encoding standards.',
          ],
        },
        nextConceptNote:
          'By the end of WWII, cryptography shifted from mechanical intuition to formal mathematics. Continue to Path B to explore modular arithmetic, key exchange, and public-key systems.',
      },
    ],
  },
  {
    slug: 'mathematics-behind-cryptography',
    title: 'Mathematics Behind Cryptography',
    subtitle: 'Modular Arithmetic, Key Exchange, Public-Key Encryption, and Digital Signatures',
    description:
      'Build the number-theoretic foundation of modern cryptography—from affine modular inverses to Diffie-Hellman key exchange, RSA encryption, RSA digital signatures, and elliptic curves—without conflating distinct security primitives.',
    difficulty: 'intermediate',
    estimatedMinutes: 30,
    prerequisites: [
      'Completion of History of Secret Writing (or familiarity with classical ciphers)',
      'Comfort with basic algebra, exponents, and remainders (modulo arithmetic)',
    ],
    learningOutcomes: [
      'Compute modular inverses and explain coprimality constraints in affine and RSA arithmetic.',
      'Explain how Diffie-Hellman establishes a shared secret over a public channel without encrypting data directly.',
      'Distinguish asymmetric encryption, key exchange, and digital signatures by their goals and key usage.',
    ],
    recommendedNextPathSlug: 'modern-cryptographic-engineering',
    steps: [
      {
        slug: 'affine',
        exhibitId: 'affine',
        title: 'Affine Cipher: Modular Arithmetic & Inverses',
        learningObjective:
          'Verify why the multiplier a in E(x) = (ax + b) mod 26 must satisfy gcd(a, 26) = 1 for decryption to exist.',
        guidedExplanation:
          'The affine cipher generalizes the Caesar shift into a linear function over Z/26Z: E(x) = (a*x + b) mod 26. To decrypt, we need D(y) = a^(-1) * (y - b) mod 26. A modular multiplicative inverse a^(-1) exists if and only if a and 26 share no common factors other than 1 (gcd(a, 26) = 1). If gcd(a, 26) > 1 (for instance a = 2 or a = 13), distinct plaintext letters collide onto the same ciphertext letter and decryption becomes ambiguous.',
        workedExample: {
          title: 'Encrypting and Decrypting with a = 5, b = 8',
          input: 'Plaintext letter C (x = 2), key (a = 5, b = 8)',
          walkthrough: [
            'Check coprimality: gcd(5, 26) = 1, so an inverse exists.',
            'Encrypt: E(2) = (5 * 2 + 8) mod 26 = 18 (letter S).',
            'Find modular inverse of 5 mod 26: 5 * 21 = 105 = 4 * 26 + 1, so a^(-1) = 21.',
            'Decrypt: D(18) = 21 * (18 - 8) mod 26 = 210 mod 26 = 2 (letter C).',
          ],
          output: 'Ciphertext S (18) -> Decrypted C (2)',
        },
        knowledgeCheck: {
          question: 'Why is a = 4 an invalid multiplier for an affine cipher over a 26-letter alphabet?',
          options: [
            'Because 4 is even, gcd(4, 26) = 2 != 1, so 4 has no modular inverse modulo 26 and distinct letters collide.',
            'Because 4 is smaller than 26.',
            'Because affine ciphers only allow prime numbers greater than 26.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: since 4 and 26 share the factor 2, E(0) and E(13) produce the exact same ciphertext letter, making unique decryption impossible.',
            'Valid multipliers like 3, 5, 7, and 9 are all smaller than 26; size is not the issue, coprimality is.',
            'Non-primes like 9, 15, 21, and 25 are valid multipliers mod 26 because gcd(a, 26) = 1.',
          ],
        },
        nextConceptNote:
          'Modular arithmetic gave us reversible algebraic functions. Next, we use modular exponentiation to solve the key-distribution problem.',
      },
      {
        slug: 'diffie-hellman',
        exhibitId: 'diffie-hellman',
        title: 'Diffie-Hellman: Key Exchange Over a Public Channel',
        learningObjective:
          'Derive a shared secret using modular exponentiation and distinguish key exchange from message encryption and digital signatures.',
        guidedExplanation:
          'Diffie-Hellman (1976) is a KEY EXCHANGE protocol—not an encryption algorithm and not a signature scheme. Alice and Bob publicly agree on a prime p and generator g. Alice picks secret a and sends A = g^a mod p; Bob picks secret b and sends B = g^b mod p. Both compute the same shared secret s = B^a mod p = A^b mod p = g^(ab) mod p, which they then feed into a key derivation function to key a symmetric cipher. An eavesdropper seeing p, g, A, and B faces the Discrete Logarithm Problem—though unauthenticated Diffie-Hellman still requires signatures or certificates to prevent active person-in-the-middle attacks.',
        workedExample: {
          title: 'Small-Number Toy Key Exchange (p = 23, g = 5)',
          input: 'Public: p = 23, g = 5; Alice secret a = 6; Bob secret b = 15',
          walkthrough: [
            'Alice sends A = 5^6 mod 23 = 15625 mod 23 = 8.',
            'Bob sends B = 5^15 mod 23 = 19.',
            'Alice computes s = 19^6 mod 23 = 2.',
            'Bob computes s = 8^15 mod 23 = 2.',
          ],
          output: 'Shared secret s = 2 (neither 6 nor 15 was ever transmitted)',
        },
        knowledgeCheck: {
          question: 'What does Diffie-Hellman accomplish directly between Alice and Bob?',
          options: [
            'Key exchange: both parties derive an identical shared secret over a public channel.',
            'Digital signature: Bob proves his identity to Alice using a certificate.',
            'Direct bulk encryption of gigabyte files using g^a mod p.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: Diffie-Hellman is strictly a key-agreement primitive; the derived secret is then used to derive symmetric keys.',
            'Diffie-Hellman alone provides no identity authentication; it must be paired with digital signatures or pre-shared keys to prevent active MitM attacks.',
            'Diffie-Hellman does not encrypt arbitrary messages directly; symmetric ciphers like AES-GCM handle bulk encryption.',
          ],
        },
        nextConceptNote:
          'Diffie-Hellman requires both parties to exchange values to agree on a key. Next, RSA introduces asymmetric public-key encryption where anyone can encrypt to a recipient’s public key.',
      },
      {
        slug: 'rsa',
        exhibitId: 'rsa',
        title: 'RSA Encryption: Trapdoor One-Way Functions',
        learningObjective:
          'Explain how RSA public-key encryption uses the public key (n, e) to encrypt and the private key d to decrypt, and why textbook RSA requires padding.',
        guidedExplanation:
          'RSA (Rivest, Shamir, Adleman, 1977) is an asymmetric ENCRYPTION scheme (separate from Diffie-Hellman key exchange and from RSA digital signatures). A recipient chooses primes p and q, computes n = p*q and phi(n) = (p-1)(q-1), publishes public key (n, e), and keeps private exponent d = e^(-1) mod phi(n) secret. Anyone can encrypt a short message m with the recipient’s public key: c = m^e mod n, and only the private-key holder can recover m = c^d mod n. In real engineering, RSA is never used raw ("textbook RSA") or for bulk data: it uses randomized padding (OAEP) to wrap a small symmetric key.',
        workedExample: {
          title: 'Textbook RSA Encryption with p = 11, q = 13',
          input: 'Primes p = 11, q = 13 -> n = 143, phi(n) = 120, e = 7, d = 103; message m = 9',
          walkthrough: [
            'Verify e*d = 7 * 103 = 721 = 6 * 120 + 1 == 1 mod 120.',
            'Encrypt with public key (143, 7): c = 9^7 mod 143 = 48.',
            'Decrypt with private key d = 103: m = 48^103 mod 143 = 9.',
          ],
          output: 'Ciphertext c = 48 -> Decrypted m = 9',
        },
        knowledgeCheck: {
          question: 'When Alice wants to send a confidential message to Bob using RSA encryption, which key does Alice use?',
          options: [
            'Bob’s public key (n, e), so only Bob’s private key d can decrypt it.',
            'Alice’s own private key d, so anyone with Alice’s public key can read it.',
            'A Diffie-Hellman generator g without any modulus.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: confidentiality in public-key encryption means encrypting under the recipient’s public key so only the recipient’s private key can invert the trapdoor.',
            'Using a private key produces a digital signature (proving authenticity), NOT confidential encryption—anyone with the public key could verify/invert it.',
            'Diffie-Hellman uses a modulus p and performs key exchange, not RSA encryption.',
          ],
        },
        nextConceptNote:
          'Encryption protects confidentiality with the recipient’s public key. Next, we flip the roles of keys to achieve authenticity and integrity with digital signatures.',
      },
      {
        slug: 'rsa-signatures',
        exhibitId: 'rsa-signatures',
        title: 'RSA Digital Signatures: Authenticity & Integrity',
        learningObjective:
          'Contrast RSA digital signatures (signing a cryptographic hash with the signer’s private key) with RSA encryption (encrypting for a recipient’s public key).',
        guidedExplanation:
          'A digital signature proves WHO authored a message and that it has NOT been altered—it does not hide the message contents. In RSA-PSS (or PKCS#1 v1.5), the signer hashes the message m with a collision-resistant hash (e.g., SHA-256) and applies their PRIVATE key d to produce signature s = H(m)^d mod n (with standardized padding). Anyone with the signer’s PUBLIC key (n, e) verifies s^e mod n matches the padded hash of m. Never conflate signing with encryption: signatures provide authenticity and non-repudiation, not secrecy.',
        workedExample: {
          title: 'Sign-and-Verify Flow (Conceptual)',
          input: 'Message m, Signer keys (n, e, d)',
          walkthrough: [
            'Signer computes digest h = SHA-256(m) and applies PSS padding.',
            'Signer computes signature s = padded(h)^d mod n using their PRIVATE key d.',
            'Verifier computes h_check = s^e mod n using the signer’s PUBLIC key (n, e) and checks it against padded(SHA-256(m)).',
          ],
          output: 'Valid signature confirms integrity and signer identity (message m remains readable)',
        },
        knowledgeCheck: {
          question: 'How does an RSA digital signature differ from RSA encryption?',
          options: [
            'A signature uses the signer’s private key on a message hash so anyone with the public key can verify authenticity, whereas encryption uses the recipient’s public key for confidentiality.',
            'A signature hides the message so nobody can read it.',
            'A signature and Diffie-Hellman key exchange are identical operations.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: signatures prove authenticity/integrity using the signer’s private key and public verification; encryption protects confidentiality using the recipient’s public key.',
            'Digital signatures do not provide confidentiality—the message is typically sent in plaintext alongside the signature.',
            'Diffie-Hellman agrees on a shared secret between two parties; it does not sign messages.',
          ],
        },
        nextConceptNote:
          'RSA keys must be 2048–4096 bits long to resist sub-exponential factoring algorithms. Elliptic Curve Cryptography achieves equivalent security with 256-bit keys.',
      },
      {
        slug: 'ecc',
        exhibitId: 'ecc',
        title: 'Elliptic Curve Cryptography: ECDH vs. ECDSA',
        learningObjective:
          'Explain why elliptic curve group arithmetic yields 128-bit security with 256-bit keys and distinguish ECDH (key exchange) from ECDSA (digital signatures).',
        guidedExplanation:
          'Elliptic Curve Cryptography (ECC) replaces integers modulo a large prime with points on a curve y^2 = x^3 + ax + b mod p. Point addition and scalar multiplication Q = k*G are easy to compute forward, while recovering scalar k from Q and base point G (the Elliptic Curve Discrete Logarithm Problem) has no known sub-exponential classical attack. As a result, a 256-bit curve (like P-256 or Curve25519) matches the classical security of 3072-bit RSA. Just as before, primitives stay distinct: ECDH performs key exchange (deriving a shared secret point), while ECDSA/EdDSA performs digital signatures.',
        workedExample: {
          title: 'Scalar Multiplication & Primitive Separation',
          input: 'Base point G, private scalar k = 5',
          walkthrough: [
            'Compute public key point Q = 5*G via double-and-add: 2G = G + G, 4G = 2G + 2G, 5G = 4G + G.',
            'In ECDH (key exchange): Alice and Bob compute shared point S = k_A * Q_B = k_B * Q_A.',
            'In ECDSA (digital signature): Alice uses k_A and a per-signature nonce to sign H(m), producing (r, s) verified with Q_A.',
          ],
          output: '256-bit key achieves ~128-bit classical security',
        },
        knowledgeCheck: {
          question: 'Which statement accurately describes Elliptic Curve primitives?',
          options: [
            'ECDH is used for key exchange and ECDSA is used for digital signatures; both benefit from smaller ~256-bit keys compared to ~3072-bit RSA.',
            'ECC is only used for hashing passwords.',
            'ECDSA encrypts bulk video streams without needing a symmetric cipher.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: ECC provides the underlying algebraic group for distinct primitives—ECDH for key agreement and ECDSA/EdDSA for signatures—with compact key sizes.',
            'Password hashing uses memory-hard KDFs (like Argon2), not elliptic curve point multiplication.',
            'ECDSA is a digital signature algorithm, not a bulk stream cipher.',
          ],
        },
        nextConceptNote:
          'With key exchange and signatures understood, Path C shows how cryptographic engineers combine hashes, MACs, KDFs, AEAD ciphers, and post-quantum KEMs into real-world protocols.',
      },
    ],
  },
  {
    slug: 'modern-cryptographic-engineering',
    title: 'Modern Cryptographic Engineering',
    subtitle: 'Hashes, MACs, Key Derivation, Authenticated Encryption, and Post-Quantum KEMs',
    description:
      'Learn how modern security protocols compose cryptographic primitives safely: collision-resistant hashes, keyed authentication (HMAC), key derivation (HKDF), authenticated encryption (AES-GCM), and post-quantum key encapsulation (ML-KEM).',
    difficulty: 'advanced',
    estimatedMinutes: 35,
    prerequisites: [
      'Completion of Mathematics Behind Cryptography (or equivalent knowledge of symmetric vs. asymmetric primitives)',
      'Familiarity with binary/hexadecimal representation and basic protocol concepts',
    ],
    learningOutcomes: [
      'Explain why raw SHA-256 cannot authenticate messages without a secret key (length-extension and forgery risks).',
      'Trace the Extract-then-Expand stages of HKDF to derive independent keys from shared secrets.',
      'Justify why authenticated encryption (AES-GCM) and strict nonce uniqueness are mandatory in modern protocols.',
    ],
    steps: [
      {
        slug: 'sha256',
        exhibitId: 'sha256',
        title: 'SHA-256: Cryptographic Hash Properties',
        learningObjective:
          'Differentiate preimage resistance, second-preimage resistance, and collision resistance, and explain why a bare hash does not provide authentication.',
        guidedExplanation:
          'SHA-256 maps arbitrary-length input to a fixed 256-bit digest deterministically. A cryptographic hash must satisfy three properties: preimage resistance (given h, infeasible to find m with H(m)=h), second-preimage resistance (given m1, infeasible to find m2 != m1 with H(m1)=H(m2)), and collision resistance (infeasible to find ANY pair m1 != m2 with H(m1)=H(m2)). Crucially, SHA-256 uses NO secret key: anyone can recompute SHA-256(m), so sending a hash alone never proves who sent the message.',
        workedExample: {
          title: 'Avalanche Effect in SHA-256',
          input: '"abc" vs. "abd" (1-bit / 1-character change)',
          walkthrough: [
            'SHA-256("abc") = ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad.',
            'Changing "c" to "d" flips roughly half of all 256 output bits unpredictably.',
            'Neither digest reveals the input length or content, yet anyone can compute both digests without a key.',
          ],
          output: 'Completely uncorrelated 256-bit digests',
        },
        knowledgeCheck: {
          question: 'Why is sending (message, SHA-256(message)) over an untrusted network insufficient to prove message authenticity?',
          options: [
            'Because SHA-256 has no secret key, an attacker can modify the message and recompute a matching SHA-256 digest.',
            'Because SHA-256 outputs a different digest every time you run it on the same input.',
            'Because SHA-256 can only hash messages shorter than 256 bits.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: without a secret key (as in HMAC) or a private signing key (as in ECDSA), any attacker can tamper with the message and compute the new hash.',
            'SHA-256 is completely deterministic: identical inputs always produce identical digests.',
            'SHA-256 accepts inputs up to 2^64 - 1 bits long.',
          ],
        },
        nextConceptNote:
          'To turn a hash function into a symmetric authenticator, we must bind a secret key safely using HMAC.',
      },
      {
        slug: 'hmac-hash',
        exhibitId: 'hmac-hash',
        title: 'HMAC-SHA256: Keyed Message Authentication',
        learningObjective:
          'Explain why HMAC(K, m) = H((K\' XOR opad) || H((K\' XOR ipad) || m)) resists length-extension attacks that break naive H(K || m).',
        guidedExplanation:
          'Engineers once tried authenticating messages with SHA-256(key || message), but Merkle-Damgård hashes like SHA-256 are vulnerable to length-extension attacks: given H(K || m) and the length of K || m, an attacker can append extra data without knowing K. HMAC (RFC 2104 / RFC 4231) solves this with a double-nested construction using inner (ipad = 0x36) and outer (opad = 0x5c) padded keys. Verification must use constant-time comparison to avoid timing side channels.',
        workedExample: {
          title: 'RFC 4231 Test Case 2 (Key = "Jefe")',
          input: 'Key: "Jefe", Message: "what do ya want for nothing?"',
          walkthrough: [
            'Pad key "Jefe" with zeros to the 64-byte SHA-256 block size -> K\'.',
            'Compute inner hash: inner = SHA-256((K\' XOR 0x36*64) || message).',
            'Compute outer hash: tag = SHA-256((K\' XOR 0x5c*64) || inner).',
          ],
          output: '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843',
        },
        knowledgeCheck: {
          question: 'What primary flaw in naive H(key || message) does HMAC’s nested inner/outer key structure prevent?',
          options: [
            'Length-extension attacks against Merkle-Damgård hash functions like SHA-256.',
            'Brute-forcing the 26-letter alphabet.',
            'Need for a prime modulus p.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: the outer hash seals the internal state of the inner hash so an attacker cannot extend H(key || m) into H(key || m || extra).',
            'Alphabet brute force applies to classical ciphers, not 256-bit HMAC tags.',
            'HMAC is symmetric and hash-based; it does not use modular prime arithmetic.',
          ],
        },
        nextConceptNote:
          'HMAC also serves as the building block for deriving uniform, domain-separated keys from shared secrets.',
      },
      {
        slug: 'hkdf',
        exhibitId: 'hkdf',
        title: 'HKDF: Extract-then-Expand Key Derivation',
        learningObjective:
          'Distinguish the HKDF-Extract and HKDF-Expand phases and explain why domain-separation info strings prevent key-reuse collisions.',
        guidedExplanation:
          'Raw shared secrets from Diffie-Hellman or ML-KEM are not uniformly random bitstrings and should never be used directly as AES keys. HKDF (RFC 5869) separates key derivation into two stages: (1) HKDF-Extract(salt, IKM) -> PRK uses HMAC to concentrate entropy into a fixed-length pseudorandom key; (2) HKDF-Expand(PRK, info, L) derives one or more independent keys of length L bound to an explicit context string `info` (e.g., "tls13 c hs traffic" vs. "tls13 s hs traffic").',
        workedExample: {
          title: 'Deriving Separate Client & Server Keys',
          input: 'IKM = ECDH shared secret, salt = transcript hash',
          walkthrough: [
            'Extract: PRK = HMAC-SHA256(salt, IKM).',
            'Expand client key: K_client = HKDF-Expand(PRK, "client-write-key", 32).',
            'Expand server key: K_server = HKDF-Expand(PRK, "server-write-key", 32).',
            'Because `info` differs, K_client and K_server are cryptographically independent.',
          ],
          output: 'Two independent 256-bit keys from one shared secret',
        },
        knowledgeCheck: {
          question: 'Why does HKDF-Expand accept a context-specific `info` parameter when deriving keys for a protocol?',
          options: [
            'To cryptographically bind each derived key to its specific purpose (domain separation) so client, server, and directional keys never collide.',
            'To compress the ciphertext before sending it over the network.',
            'To replace the need for a salt in HKDF-Extract.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: distinct `info` labels ensure that even from the same PRK, keys derived for different roles or directions are independent.',
            'HKDF derives keys; it does not compress application data.',
            'Salt is used in HKDF-Extract to strengthen extraction, whereas `info` provides domain separation during HKDF-Expand.',
          ],
        },
        nextConceptNote:
          'Once HKDF produces a uniform symmetric key, we need an authenticated cipher to protect both confidentiality and integrity.',
      },
      {
        slug: 'aes-gcm',
        exhibitId: 'aes-gcm',
        title: 'AES-GCM: Authenticated Encryption (AEAD)',
        learningObjective:
          'Explain why AES-GCM provides both confidentiality and integrity (including AAD), and why nonce reuse under the same key is catastrophic.',
        guidedExplanation:
          'Unauthenticated encryption (like bare AES-CBC or AES-CTR) is vulnerable to bit-flipping and padding-oracle attacks: an attacker can modify ciphertext without detection. AES-GCM (NIST SP 800-38D) is an Authenticated Encryption with Associated Data (AEAD) mode combining AES-CTR for confidentiality with GHASH (universal hashing over GF(2^128)) for an authentication tag. It also authenticates Additional Authenticated Data (AAD)—such as packet headers—without encrypting it. However, reusing a 96-bit nonce with the same key leaks the XOR of plaintexts AND exposes the GHASH authentication key H, breaking both confidentiality and forgery protection.',
        workedExample: {
          title: 'AEAD Sealing & 1-Bit Tamper Detection',
          input: 'Key (128-bit), Nonce (96-bit), Plaintext, AAD ("header-v1")',
          walkthrough: [
            'Encrypt plaintext using AES-CTR starting from counter J0 + 1.',
            'Compute GHASH over AAD and ciphertext to produce a 128-bit authentication tag.',
            'If a single bit in ciphertext, AAD, or tag is flipped in transit, tag verification fails and AES-GCM rejects the entire message before releasing any plaintext.',
          ],
          output: '(ciphertext, 128-bit tag) — or verification failure on any tamper',
        },
        knowledgeCheck: {
          question: 'What happens if an implementation reuses a 96-bit nonce under the same AES-GCM key?',
          options: [
            'Both confidentiality (XOR of plaintexts) and integrity (GHASH authentication key recovery) are catastrophically broken.',
            'Only the first byte of the message is affected; the authentication tag remains secure.',
            'AES-GCM automatically switches to AES-CBC to stay safe.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: nonce reuse in GCM repeats the CTR keystream AND allows an attacker to solve for the GHASH subkey H, enabling arbitrary ciphertext forgery.',
            'Nonce reuse compromises the entire message stream and allows forging tags on new messages.',
            'AES-GCM does not fall back to CBC; protocol engineers must enforce unique nonces (e.g., monotonic counters or key rotation).',
          ],
        },
        nextConceptNote:
          'Symmetric primitives like AES-256 and SHA-256 remain strong against quantum computers (Grover’s algorithm only halves bit-strength), whereas RSA and ECC are broken by Shor’s algorithm.',
      },
      {
        slug: 'post-quantum-kem',
        exhibitId: 'post-quantum-kem',
        title: 'ML-KEM (Kyber): Post-Quantum Key Encapsulation',
        learningObjective:
          'Explain why Shor’s algorithm threatens RSA/ECC ("harvest now, decrypt later") and how a Key Encapsulation Mechanism (KEM) differs from public-key encryption.',
        guidedExplanation:
          'Large-scale fault-tolerant quantum computers running Shor’s algorithm would break RSA, Diffie-Hellman, and ECC in polynomial time—meaning encrypted traffic recorded today could be decrypted later ("harvest now, decrypt later"). NIST standardized ML-KEM (FIPS 203, derived from CRYSTALS-Kyber), based on the Module Learning With Errors (MLWE) lattice problem. Rather than encrypting arbitrary user messages, a KEM provides Encapsulate(ek) -> (ciphertext, shared_secret) and Decapsulate(dk, ciphertext) -> shared_secret, which is then fed into HKDF and AES-GCM (often in a hybrid X25519+ML-KEM handshake).',
        workedExample: {
          title: 'Hybrid Post-Quantum Key Establishment',
          input: 'Server ML-KEM encapsulation key (ek) + classical X25519 key',
          walkthrough: [
            'Client runs ML-KEM.Encaps(ek) to obtain (ct, ss_pq) and sends ct to server.',
            'Server runs ML-KEM.Decaps(dk, ct) to recover the exact same ss_pq.',
            'Both sides combine ss_classical || ss_pq via HKDF to derive AES-GCM session keys.',
          ],
          output: 'Session keys secure against both classical and quantum attackers',
        },
        knowledgeCheck: {
          question: 'Why do modern protocols pair ML-KEM with HKDF and AES-GCM instead of encrypting application data directly with ML-KEM?',
          options: [
            'ML-KEM is a Key Encapsulation Mechanism designed to establish a shared secret key, which HKDF expands for fast symmetric AEAD encryption (AES-GCM).',
            'ML-KEM is a hash function like SHA-256.',
            'AES-GCM is vulnerable to Shor’s algorithm unless ML-KEM wraps every byte.',
          ],
          correctIndex: 0,
          feedback: [
            'Correct: KEMs encapsulate a fresh random shared secret rather than arbitrary plaintext; hybrid key establishment + HKDF + AES-GCM is the standard architecture.',
            'ML-KEM is a lattice-based key encapsulation mechanism, not a hash function.',
            'Shor’s algorithm breaks factoring and discrete-log asymmetric schemes (RSA/ECC/DH), not symmetric AEAD ciphers like AES-256-GCM.',
          ],
        },
        nextConceptNote:
          'Congratulations—you have traced cryptography from ancient transposition rods to post-quantum hybrid protocols. Explore the 2D Exhibit Catalogue or 3D Lab to experiment with each cipher interactively.',
      },
    ],
  },
];

export function getLearningPathBySlug(slug: string): LearningPath | undefined {
  return LEARNING_PATHS.find((path) => path.slug === slug);
}

export function getLearningStep(
  pathSlug: string,
  stepSlug: string
):
  | {
      path: LearningPath;
      step: LearningStep;
      stepIndex: number;
      prevStep: LearningStep | null;
      nextStep: LearningStep | null;
    }
  | undefined {
  const path = getLearningPathBySlug(pathSlug);
  if (!path) return undefined;

  const stepIndex = path.steps.findIndex((s) => s.slug === stepSlug);
  if (stepIndex === -1) return undefined;

  return {
    path,
    step: path.steps[stepIndex],
    stepIndex,
    prevStep: stepIndex > 0 ? path.steps[stepIndex - 1] : null,
    nextStep: stepIndex < path.steps.length - 1 ? path.steps[stepIndex + 1] : null,
  };
}

interface LearningPathValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateLearningPaths(
  paths: LearningPath[] = LEARNING_PATHS,
  catalog: ExhibitCatalogEntry[] = EXHIBIT_CATALOG
): LearningPathValidationResult {
  const errors: string[] = [];
  const pathSlugs = new Set<string>();
  const catalogIds = new Set(catalog.map((e) => e.id));

  for (const path of paths) {
    if (!path.slug || !ROUTE_SAFE_PATTERN.test(path.slug)) {
      errors.push(`Invalid learning path slug "${path.slug}"`);
    } else if (pathSlugs.has(path.slug)) {
      errors.push(`Duplicate learning path slug "${path.slug}"`);
    }
    pathSlugs.add(path.slug);

    if (!path.title.trim() || !path.description.trim()) {
      errors.push(`Learning path "${path.slug}" is missing title or description`);
    }
    if (path.estimatedMinutes <= 0) {
      errors.push(`Learning path "${path.slug}" must have positive estimatedMinutes`);
    }
    if (path.steps.length === 0) {
      errors.push(`Learning path "${path.slug}" must have at least one step`);
    }

    const stepSlugs = new Set<string>();
    for (const step of path.steps) {
      if (!step.slug || !ROUTE_SAFE_PATTERN.test(step.slug)) {
        errors.push(`Invalid step slug "${step.slug}" in path "${path.slug}"`);
      } else if (stepSlugs.has(step.slug)) {
        errors.push(`Duplicate step slug "${step.slug}" in path "${path.slug}"`);
      }
      stepSlugs.add(step.slug);

      if (!catalogIds.has(step.exhibitId)) {
        errors.push(`Unknown exhibitId "${step.exhibitId}" in "${path.slug}/${step.slug}"`);
      }
      if (!step.learningObjective.trim()) {
        errors.push(`Missing learningObjective in "${path.slug}/${step.slug}"`);
      }
      if (!step.guidedExplanation.trim()) {
        errors.push(`Missing guidedExplanation in "${path.slug}/${step.slug}"`);
      }
      if (!step.workedExample?.walkthrough?.length) {
        errors.push(`Missing workedExample walkthrough in "${path.slug}/${step.slug}"`);
      }
      if (!step.nextConceptNote.trim()) {
        errors.push(`Missing nextConceptNote in "${path.slug}/${step.slug}"`);
      }

      const check = step.knowledgeCheck;
      if (!check.question.trim()) {
        errors.push(`Missing knowledgeCheck question in "${path.slug}/${step.slug}"`);
      }
      if (check.options.length < 3 || check.options.length > 4) {
        errors.push(
          `knowledgeCheck options in "${path.slug}/${step.slug}" must have 3 or 4 choices`
        );
      }
      if (
        !Number.isInteger(check.correctIndex) ||
        check.correctIndex < 0 ||
        check.correctIndex >= check.options.length
      ) {
        errors.push(`Invalid correctIndex ${check.correctIndex} in "${path.slug}/${step.slug}"`);
      }
      if (check.feedback.length !== check.options.length) {
        errors.push(
          `knowledgeCheck feedback length (${check.feedback.length}) must match options length (${check.options.length}) in "${path.slug}/${step.slug}"`
        );
      } else {
        for (let i = 0; i < check.feedback.length; i += 1) {
          if (!check.feedback[i].trim()) {
            errors.push(
              `Empty knowledgeCheck feedback at index ${i} in "${path.slug}/${step.slug}"`
            );
          }
        }
      }
    }
  }

  for (const path of paths) {
    if (path.recommendedNextPathSlug) {
      if (path.recommendedNextPathSlug === path.slug) {
        errors.push(`Learning path "${path.slug}" cannot recommend itself as next path`);
      } else if (!pathSlugs.has(path.recommendedNextPathSlug)) {
        errors.push(
          `Unknown recommendedNextPathSlug "${path.recommendedNextPathSlug}" in "${path.slug}"`
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
