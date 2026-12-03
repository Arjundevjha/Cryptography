export interface ExhibitChallenge {
  prompt: string;
  ciphertext: string;
  hint: string;
  answer: string;
}

export interface ExhibitDefaultParams {
  shift?: number;
  a_key?: number;
  b_key?: number;
  key?: string;
  substitutionKey?: string;
  width?: number;
  p?: number;
  g?: number;
  a?: number | number[];
  b?: number;
  [key: string]: unknown;
}

export type ExhibitCategory = 'Classical' | 'Historical' | 'Modern';
type ExhibitDifficulty = 'beginner' | 'intermediate' | 'advanced';
type ExhibitReferenceType = 'standard' | 'paper' | 'book' | 'archive' | 'other';
type ExhibitContentStatus = 'sourced' | 'needs-sourcing';

interface ExhibitReference {
  title: string;
  publisher?: string;
  url: string;
  accessedAt?: string;
  type: ExhibitReferenceType;
}

interface ExhibitContentSection {
  heading: string;
  body: string;
}

export interface ExhibitCatalogEntry {
  id: string;
  slug: string;
  name: string;
  category: ExhibitCategory;
  wing: string;
  subtitle: string;
  summary: string;
  description: string;
  historicalContext: string;
  vulnerabilities: string;
  timeline: string;
  era: string;
  tags: string[];
  difficulty: ExhibitDifficulty;
  formula?: string;
  learningObjectives: string[];
  explanation: ExhibitContentSection[];
  strengths: string[];
  limitations: string[];
  modernSecurityStatus: string;
  relatedExhibits: string[];
  references: ExhibitReference[];
  contentStatus: ExhibitContentStatus;
  threeDRoute: string;
  workbenchId: string;
  endpoint: {
    encrypt: string;
    decrypt: string;
  };
  defaultParams: ExhibitDefaultParams;
  challenge?: ExhibitChallenge;
  educationalOnly: true;
  disclaimer: string;
}

interface WingCatalogEntry {
  id: string;
  name: string;
  category: ExhibitCategory;
  description: string;
}

interface StatueCatalogEntry {
  id: string;
  name: string;
  lifespan: string;
  title: string;
  landmarkPaper: string;
  description: string;
  historicalSignificance: string;
  coreBreakthrough: string;
  keyContributions: string[];
  associatedWing: string;
  plaqueSummary: string;
  interactiveDemoType:
    | 'frequency-analysis'
    | 'information-entropy'
    | 'key-exchange'
    | 'turing-bombe';
}

export const EDUCATIONAL_DISCLAIMER =
  'Educational simulation only — not for protecting real data or production security.';

export const WING_CATALOG: WingCatalogEntry[] = [
  {
    id: 'wing-classical',
    name: 'Classical Ciphers Wing',
    category: 'Classical',
    description: 'Ancient & Renaissance Substitution & Transposition Ciphers',
  },
  {
    id: 'wing-historical',
    name: 'Historical Systems Wing',
    category: 'Historical',
    description: 'Electromechanical Rotor Machines & WWII High Command Encryption',
  },
  {
    id: 'wing-modern',
    name: 'Modern Cryptography Wing',
    category: 'Modern',
    description: 'Asymmetric Key Vaults, Block Ciphers & Cryptographic Hash Functions',
  },
];

export const EXHIBIT_CATALOG: ExhibitCatalogEntry[] = [
  {
    id: 'caesar',
    slug: 'caesar',
    name: 'Caesar Cipher',
    category: 'Classical',
    wing: 'Classical Ciphers Wing',
    subtitle: 'Monoalphabetic Shift Cipher',
    summary:
      'Used by Julius Caesar to protect military communications by shifting letters by a fixed offset.',
    description:
      'Used by Julius Caesar to protect military communications by shifting letters by a fixed offset.',
    historicalContext:
      'Dating back to 58 BC during the Gallic Wars, Julius Caesar used a fixed letter-shift of 3 positions in the alphabet to protect confidential military dispatches, as recorded by Roman historian Suetonius.',
    vulnerabilities:
      'Extremely vulnerable to frequency analysis and brute-force key search (only 25 possible shift keys in the English alphabet).',
    timeline: 'c. 58 BC – Roman Empire Era',
    era: 'Ancient & Classical',
    tags: ['substitution', 'shift', 'monoalphabetic', 'roman', 'modular-arithmetic'],
    difficulty: 'beginner',
    formula: 'E(x) = (x + k) mod 26',
    learningObjectives: [
      'Explain fixed-shift monoalphabetic substitution using modular arithmetic mod 26.',
      'Demonstrate why a key space of 25 shifts is trivially broken by exhaustive search and frequency analysis.',
    ],
    explanation: [
      {
        heading: 'Modular Shift Rule',
        body: 'Each letter A–Z is mapped to an integer 0–25. Encryption adds a fixed key k modulo 26: E(x) = (x + k) mod 26. Decryption subtracts k modulo 26.',
      },
      {
        heading: 'Cryptanalysis',
        body: 'Because only 25 non-trivial shifts exist, an attacker can test every shift by hand or match ciphertext letter frequencies against standard language distributions.',
      },
    ],
    strengths: ['Simple mental arithmetic for field dispatches without complex equipment.'],
    limitations: [
      'Tiny key space of 25 non-trivial shifts; trivially broken by exhaustive search or frequency analysis.',
    ],
    modernSecurityStatus: 'Obsolete — educational only; broken in milliseconds.',
    relatedExhibits: ['affine', 'vigenere', 'substitution'],
    references: [
      {
        title: 'Suetonius, De Vita Caesarum (Divus Julius, Chapter 56)',
        publisher: 'Perseus Digital Library / Loeb Classical Library',
        url: 'https://www.perseus.tufts.edu/hopper/text?doc=Suet.+Jul.+56',
        accessedAt: '2026-12-02',
        type: 'archive',
      },
      {
        title: 'Caesar Cipher — Historical & Cryptographic Overview',
        publisher: 'Encyclopaedia Britannica',
        url: 'https://www.britannica.com/topic/Caesar-cipher',
        accessedAt: '2026-12-02',
        type: 'other',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=caesar',
    workbenchId: 'caesar',
    endpoint: {
      encrypt: '/api/caesar/encrypt',
      decrypt: '/api/caesar/decrypt',
    },
    defaultParams: { shift: 3 },
    challenge: {
      prompt: 'Decrypt this Roman dispatch encrypted with a Caesar shift of 3.',
      ciphertext: 'YHQL YLGL YLFL',
      hint: 'Shift each letter backward by 3 positions in the alphabet (Y → V, H → E).',
      answer: 'VENI VIDI VICI',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'affine',
    slug: 'affine',
    name: 'Affine Cipher',
    category: 'Classical',
    wing: 'Classical Ciphers Wing',
    subtitle: 'Monoalphabetic Linear Substitution E(x) = (ax + b) mod 26',
    summary:
      'Combines multiplicative scaling (key a, coprime to 26) and additive shift (key b).',
    description:
      'Combines multiplicative scaling (key a, coprime to 26) and additive shift (key b).',
    historicalContext:
      'A generalized monoalphabetic substitution cipher combining modular multiplication and addition.',
    vulnerabilities:
      'Only 12 valid choices for key a and 26 for key b (312 total keys), vulnerable to frequency analysis.',
    timeline: 'c. 1600s – Classical Cryptanalysis',
    era: 'Early Modern',
    tags: ['substitution', 'monoalphabetic', 'modular-inverse', 'linear'],
    difficulty: 'beginner',
    formula: 'E(x) = (ax + b) mod 26,  gcd(a, 26) = 1',
    learningObjectives: [
      'Explain why the multiplier a in E(x) = (ax + b) mod 26 must be coprime to 26 (gcd(a, 26) = 1).',
      'Compute the modular multiplicative inverse a^-1 mod 26 to decrypt an affine ciphertext.',
    ],
    explanation: [
      {
        heading: 'Linear Transformation Modulo 26',
        body: 'Each letter A–Z is mapped to an integer 0–25 and transformed by E(x) = (ax + b) mod 26. Decryption applies D(y) = a^-1(y - b) mod 26, which exists if and only if gcd(a, 26) = 1.',
      },
      {
        heading: 'Key Space and Cryptanalysis',
        body: 'Because only 12 integers in 0..25 are coprime to 26 and b has 26 choices, the affine cipher has just 312 keys (including the identity) and preserves single-letter frequencies.',
      },
    ],
    strengths: ['Introduces coprime modular inverses and linear transformations over Z_26.'],
    limitations: ['Only 312 possible keys; preserves single-letter frequency distributions.'],
    modernSecurityStatus: 'Obsolete — educational only; vulnerable to brute force and known-plaintext.',
    relatedExhibits: ['caesar', 'substitution', 'vigenere'],
    references: [
      {
        title: 'Affine Cipher — Mathematical Formulation and Cryptanalysis',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Affine_cipher',
        accessedAt: '2026-12-03',
        type: 'other',
      },
      {
        title: 'Affine Cipher — Modular Linear Substitution',
        publisher: 'Interactive Maths',
        url: 'https://crypto.interactive-maths.com/affine-cipher.html',
        accessedAt: '2026-12-03',
        type: 'other',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=affine',
    workbenchId: 'affine',
    endpoint: {
      encrypt: '/api/affine/encrypt',
      decrypt: '/api/affine/decrypt',
    },
    defaultParams: { a_key: 5, b_key: 8 },
    challenge: {
      prompt: 'Break this Affine ciphertext encrypted with a = 5, b = 8.',
      ciphertext: 'SWFRCP',
      hint: 'Use the Cryptanalysis tab or solve x = 21 * (y - 8) mod 26.',
      answer: 'CIPHER',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'vigenere',
    slug: 'vigenere',
    name: 'Vigenère Cipher',
    category: 'Classical',
    wing: 'Classical Ciphers Wing',
    subtitle: 'Polyalphabetic Substitution & Tabula Recta',
    summary:
      'Uses a keyword to apply a sequence of different Caesar shifts based on the Tabula Recta grid.',
    description:
      'Uses a keyword to apply a sequence of different Caesar shifts based on the Tabula Recta grid.',
    historicalContext:
      'Described by Giovan Battista Bellaso in 1553 and later misattributed to Blaise de Vigenère. Known for centuries as "le chiffre indéchiffrable" (the unbreakable cipher).',
    vulnerabilities:
      'Vulnerable to Kasiski examination and Index of Coincidence analysis to determine key length, followed by frequency analysis per key position.',
    timeline: '1553 AD – Renaissance Cryptography',
    era: 'Renaissance',
    tags: ['polyalphabetic', 'tabula-recta', 'kasiski', 'keyword'],
    difficulty: 'beginner',
    formula: 'C_i = (P_i + K_{i mod m}) mod 26',
    learningObjectives: [
      'Explain how polyalphabetic substitution uses a repeating keyword to vary the shift per position.',
      'Describe how Kasiski examination and the Index of Coincidence recover the key length m.',
    ],
    explanation: [
      {
        heading: 'Tabula Recta & Repeating Key',
        body: 'A keyword of length m is repeated beneath the plaintext. Each plaintext letter P_i is shifted by the alphabet index of K_{i mod m} mod 26, flattening single-letter frequency peaks.',
      },
      {
        heading: 'Breaking Periodic Keys',
        body: 'Friedrich Kasiski (1863) showed that repeated n-grams in the ciphertext often occur at distances that are multiples of m. Once m is found, each slice is a simple Caesar cipher.',
      },
    ],
    strengths: ['Flattens single-letter frequency peaks compared to monoalphabetic ciphers.'],
    limitations: ['Repeating keyword length can be recovered via Kasiski examination or Index of Coincidence.'],
    modernSecurityStatus: 'Obsolete — educational only; repeating keys leak periodic structure.',
    relatedExhibits: ['caesar', 'enigma', 'otp-chacha20'],
    references: [
      {
        title: 'Die Geheimschriften und die Dechiffrir-Kunst (Friedrich Kasiski, 1863)',
        publisher: 'Austrian National Library (ÖNB Digital)',
        url: 'https://digital.onb.ac.at/OnbViewer/viewer.faces?doc=ABO_+Z224431001',
        accessedAt: '2026-12-02',
        type: 'book',
      },
      {
        title: 'Vigenère Cipher — Polyalphabetic Substitution History',
        publisher: 'Encyclopaedia Britannica',
        url: 'https://www.britannica.com/topic/Vigenere-cipher',
        accessedAt: '2026-12-02',
        type: 'other',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=vigenere',
    workbenchId: 'vigenere',
    endpoint: {
      encrypt: '/api/vigenere/encrypt',
      decrypt: '/api/vigenere/decrypt',
    },
    defaultParams: { key: 'LEMON' },
    challenge: {
      prompt: 'Decrypt this classic Renaissance Vigenère message using the key LEMON.',
      ciphertext: 'LXFOPVEFRNHR',
      hint: 'Subtract the repeating key LEMON (shifts 11, 4, 12, 14, 13) from the ciphertext.',
      answer: 'ATTACKATDAWN',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'playfair',
    slug: 'playfair',
    name: 'Playfair Cipher',
    category: 'Classical',
    wing: 'Classical Ciphers Wing',
    subtitle: 'Bigram Substitution & 5x5 Marble Matrix',
    summary:
      'Encrypts pairs of letters (digraphs) using a 5x5 matrix derived from a keyword.',
    description:
      'Encrypts pairs of letters (digraphs) using a 5x5 matrix derived from a keyword.',
    historicalContext:
      'Invented by Charles Wheatstone in 1854 but named after Lord Playfair who promoted its tactical use in the Crimean War and World War I.',
    vulnerabilities:
      'Frequency analysis of digraphs. Does not obscure letter frequency patterns across large texts as effectively as modern polyalphabetic ciphers.',
    timeline: '1854 AD – Victorian & WWI Era',
    era: '19th Century',
    tags: ['digraph', 'bigram', 'matrix', 'victorian', 'wwi'],
    difficulty: 'beginner',
    formula: 'Digraph (P_1, P_2) -> Rectangle / Row / Col Shift',
    learningObjectives: [
      'Construct a 5x5 Playfair key square by deduplicating a keyword and merging I/J.',
      'Apply the same-row, same-column, and rectangle rules to encrypt plaintext digraphs.',
    ],
    explanation: [
      {
        heading: '5x5 Keyword Matrix Construction',
        body: 'A keyword is written into a 5x5 grid without duplicate letters (combining I and J into one cell), followed by the remaining letters of the alphabet in order.',
      },
      {
        heading: 'Digraph Substitution Rules',
        body: 'Plaintext is split into two-letter pairs (inserting X between repeated letters). Pairs in the same row shift right, pairs in the same column shift down, and pairs forming a rectangle swap columns.',
      },
    ],
    strengths: ['Masks single-letter frequencies by operating on 600+ digraph pairs.'],
    limitations: ['Vulnerable to digraph frequency analysis and reverse-pair symmetry.'],
    modernSecurityStatus: 'Obsolete — educational only.',
    relatedExhibits: ['polybius', 'adfgvx', 'substitution'],
    references: [
      {
        title: 'Playfair Cipher — History and Digraph Rules',
        publisher: 'Encyclopaedia Britannica',
        url: 'https://www.britannica.com/topic/Playfair-cipher',
        accessedAt: '2026-12-03',
        type: 'other',
      },
      {
        title: 'Playfair Cipher — Wheatstone-Playfair Bigram Substitution',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Playfair_cipher',
        accessedAt: '2026-12-03',
        type: 'other',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=playfair',
    workbenchId: 'playfair',
    endpoint: {
      encrypt: '/api/playfair/encrypt',
      decrypt: '/api/playfair/decrypt',
    },
    defaultParams: { key: 'MONARCHY' },
    challenge: {
      prompt: 'Decrypt this Playfair digraph message using the keyword MONARCHY.',
      ciphertext: 'FNTC',
      hint: 'Build the 5x5 grid starting with MONARCHY and reverse the rectangle rule for FN and TC.',
      answer: 'GOLD',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'polybius',
    slug: 'polybius',
    name: 'Polybius Square',
    category: 'Classical',
    wing: 'Classical Ciphers Wing',
    subtitle: 'Greek Fractionalization & Stone Checkerboard',
    summary: 'Maps each letter of the alphabet to coordinate pairs on a 5x5 grid.',
    description: 'Maps each letter of the alphabet to coordinate pairs on a 5x5 grid.',
    historicalContext:
      'Devised by ancient Greek historian Polybius (c. 200–118 BC) for signaling via torch signals between military watchtowers.',
    vulnerabilities:
      'Direct 1-to-1 coordinate substitution preserves character frequency patterns completely.',
    timeline: 'c. 150 BC – Ancient Greece',
    era: 'Ancient & Classical',
    tags: ['checkerboard', 'coordinates', 'fractionalization', 'greek'],
    difficulty: 'beginner',
    formula: 'Letter -> (Row in 1..5, Col in 1..5)',
    learningObjectives: [
      'Encode and decode letters as (row, column) coordinate pairs on a 5x5 Polybius checkerboard.',
      'Explain how fractionation reduces a 26-letter alphabet to a 5-symbol signaling alphabet.',
    ],
    explanation: [
      {
        heading: 'Coordinate Fractionation',
        body: 'Each letter is mapped to its row and column index (1–5) on a 5x5 square (merging I and J). This converts 25 letters into pairs drawn from just 5 symbols.',
      },
      {
        heading: 'From Torch Telegraphy to Modern Ciphers',
        body: 'Polybius described the square in his Histories for optical torch signaling. Later ciphers such as ADFGVX and Bifid combined keyed Polybius squares with transposition to diffuse symbols.',
      },
    ],
    strengths: ['Converts 26 letters into a 5-symbol alphabet suitable for optical/acoustic signals.'],
    limitations: ['Unkeyed or static square provides no confidentiality against frequency analysis.'],
    modernSecurityStatus: 'Obsolete — educational encoding building block.',
    relatedExhibits: ['playfair', 'adfgvx', 'scytale'],
    references: [
      {
        title: 'Polybius Square — Fractionation and Torch Signaling',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Polybius_square',
        accessedAt: '2026-12-03',
        type: 'other',
      },
      {
        title: 'Polybius Square Interactive Reference',
        publisher: 'Interactive Maths',
        url: 'https://crypto.interactive-maths.com/polybius-square.html',
        accessedAt: '2026-12-03',
        type: 'other',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=polybius',
    workbenchId: 'polybius',
    endpoint: {
      encrypt: '/api/polybius/encrypt',
      decrypt: '/api/polybius/decrypt',
    },
    defaultParams: { key: 'abcdefghiklmnopqrstuvwxyz' },
    challenge: {
      prompt:
        'Decode these watchtower Polybius coordinates using the standard 5x5 grid (I/J combined).',
      ciphertext: '25 15 54',
      hint: 'Each pair represents (row, column): row 2 col 5 is K.',
      answer: 'KEY',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'scytale',
    slug: 'scytale',
    name: 'Scytale Cipher',
    category: 'Classical',
    wing: 'Classical Ciphers Wing',
    subtitle: 'Transposition Cylinder Cipher',
    summary:
      'Ancient Spartan transposition cipher wrapping parchment around a rod of fixed diameter.',
    description:
      'Ancient Spartan transposition cipher wrapping parchment around a rod of fixed diameter.',
    historicalContext: 'Used by the Spartans during Peloponnesian military campaigns.',
    vulnerabilities: 'Easy to break by testing different rod diameters.',
    timeline: 'c. 400 BC – Ancient Sparta',
    era: 'Ancient & Classical',
    tags: ['transposition', 'sparta', 'columnar', 'geometric'],
    difficulty: 'beginner',
    formula: 'C[i] = P[(i mod d) * rows + floor(i / d)]',
    learningObjectives: [
      'Distinguish transposition ciphers (permuting character positions) from substitution ciphers.',
      'Explain why a scytale preserves plaintext letter frequencies and falls to rod-width guessing.',
    ],
    explanation: [
      {
        heading: 'Geometric Columnar Transposition',
        body: 'A parchment strip is wound spirally around a wooden rod of fixed diameter d, and the message is written lengthwise along the rod. Unwinding the strip separates adjacent letters by intervals of d.',
      },
      {
        heading: 'Plutarch and Cryptanalytic Weakness',
        body: 'Described by Plutarch in Life of Lysander, the scytale requires both parties to share a matching rod diameter. An interceptor can test every small integer width until readable text emerges.',
      },
    ],
    strengths: ['Demonstrates pure transposition without altering letter identities.'],
    limitations: ['Key space is bounded by small integer rod widths; trivially brute-forced.'],
    modernSecurityStatus: 'Obsolete — educational only.',
    relatedExhibits: ['caesar', 'polybius', 'adfgvx'],
    references: [
      {
        title: 'Scytale — Ancient Spartan Transposition Cipher',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Scytale',
        accessedAt: '2026-12-03',
        type: 'other',
      },
      {
        title: 'Ancient Cybersecurity? Deciphering the Spartan Scytale',
        publisher: 'Antigone Journal',
        url: 'https://antigonejournal.com/2021/06/deciphering-spartan-scytale/',
        accessedAt: '2026-12-03',
        type: 'archive',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=scytale',
    workbenchId: 'scytale',
    endpoint: {
      encrypt: '/api/scytale/encrypt',
      decrypt: '/api/scytale/decrypt',
    },
    defaultParams: { width: 4 },
    challenge: {
      prompt: 'Unwrap this Spartan Scytale dispatch written on a rod of circumference width 4.',
      ciphertext: 'STPAANRS',
      hint: 'Arrange the 8 letters into 4 columns (2 rows) and read across.',
      answer: 'SPARTANS',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'substitution',
    slug: 'substitution',
    name: 'Substitution Cipher',
    category: 'Classical',
    wing: 'Classical Ciphers Wing',
    subtitle: 'Monoalphabetic Keyed Alphabet Permutation',
    summary:
      'Replaces each plaintext letter with a fixed corresponding letter from a scrambled 26-letter cipher alphabet.',
    description:
      'Replaces each plaintext letter with a fixed corresponding letter from a scrambled 26-letter cipher alphabet.',
    historicalContext:
      'Widely used for diplomatic and personal correspondence from the Middle Ages through the Renaissance until Al-Kindi and Arab cryptanalysts popularized frequency analysis.',
    vulnerabilities:
      'Preserves single-letter, digraph, and trigraph frequency distributions of the underlying language, making it vulnerable to frequency analysis.',
    timeline: 'c. 9th–16th Century – Classical Era',
    era: 'Medieval & Renaissance',
    tags: ['substitution', 'monoalphabetic', 'frequency-analysis', 'permutation'],
    difficulty: 'beginner',
    formula: 'E(x) = pi(x),  pi in S_26  (|S_26| = 26!)',
    learningObjectives: [
      'Explain why a 26! (~4 x 10^26) key space does not protect monoalphabetic substitution from frequency analysis.',
      'Describe Al-Kindi’s statistical method of matching ciphertext symbol frequencies and common digrams to plaintext.',
    ],
    explanation: [
      {
        heading: 'Fixed 1-to-1 Alphabet Permutation',
        body: 'Each plaintext letter maps to a unique ciphertext letter via a secret permutation of the 26-letter alphabet. While exhaustive key search is infeasible, every occurrence of a letter maps identically.',
      },
      {
        heading: 'Al-Kindi and Frequency Analysis',
        body: 'In his 9th-century treatise on deciphering cryptographic messages, Al-Kindi showed that natural language letter frequencies (such as E, T, A, O in English) and common short words leak the substitution table.',
      },
    ],
    strengths: ['26! (~4e26) permutations defeat naive exhaustive key search.'],
    limitations: ['Completely broken by statistical frequency analysis and pattern matching.'],
    modernSecurityStatus: 'Obsolete — educational only.',
    relatedExhibits: ['caesar', 'affine', 'vigenere'],
    references: [
      {
        title: 'Substitution Cipher — Monoalphabetic Permutations and Cryptanalysis',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Substitution_cipher',
        accessedAt: '2026-12-03',
        type: 'other',
      },
      {
        title: 'Al-Kindi and the Birth of Cryptanalysis',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Al-Kindi#Cryptography',
        accessedAt: '2026-12-03',
        type: 'archive',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=substitution',
    workbenchId: 'substitution',
    endpoint: {
      encrypt: '/api/substitution/encrypt',
      decrypt: '/api/substitution/decrypt',
    },
    defaultParams: { key: 'zebrascdfghijklmnopqtuvwxy' },
    challenge: {
      prompt:
        'Decrypt this monoalphabetic substitution message using key alphabet "zebrascdfghijklmnopqtuvwxy".',
      ciphertext: 'SIAA ZQ LKBA',
      hint: 'Map each ciphertext letter back to A–Z using its index in the key alphabet.',
      answer: 'FLEE AT ONCE',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'enigma',
    slug: 'enigma',
    name: 'Enigma Machine',
    category: 'Historical',
    wing: 'Historical Systems Wing',
    subtitle: 'Electro-Mechanical Rotor Encryption',
    summary:
      'Uses stepping mechanical rotors, a plugboard (Steckerbrett), and a reflector to continuously alter substitution paths.',
    description:
      'Uses stepping mechanical rotors, a plugboard (Steckerbrett), and a reflector to continuously alter substitution paths.',
    historicalContext:
      'Adopted by the German military in the 1920s–30s; first broken by Marian Rejewski in 1932, then attacked at Bletchley Park (Turing–Welchman Bombe) during WWII.',
    vulnerabilities:
      'No letter could ever encrypt to itself, a fundamental flaw exploited by Bletchley Park codebreakers along with predictable cribs.',
    timeline: '1918–1945 AD – World War II',
    era: 'World War II',
    tags: ['rotor', 'wwii', 'bletchley-park', 'electromechanical', 'reciprocal'],
    difficulty: 'intermediate',
    formula: 'E(x) = P^-1 R_1^-1 R_2^-1 R_3^-1 U R_3 R_2 R_1 P(x)',
    learningObjectives: [
      'Trace the signal path through the Steckerbrett plugboard, stepping rotors, and reflector.',
      'Explain why the reflector guarantees reciprocity while preventing any letter from encrypting to itself.',
    ],
    explanation: [
      {
        heading: 'Stepping Rotors & Reflector',
        body: 'Each keypress advances the rightmost rotor before closing an electrical circuit through the plugboard, three rotors, a fixed reflector (Umkehrwalze), and back out in reverse.',
      },
      {
        heading: 'Wartime Cryptanalysis',
        body: 'Marian Rejewski used permutation cycle theory on repeated message indicators, and Alan Turing & Gordon Welchman built the Bombe to rule out rotor settings against known-plaintext cribs.',
      },
    ],
    strengths: ['Reciprocal wiring and stepping rotors created enormous daily key configurations.'],
    limitations: [
      'Reflector involution meant no letter ever encrypted to itself, enabling Bombe crib attacks.',
    ],
    modernSecurityStatus: 'Obsolete — historical cipher broken during WWII.',
    relatedExhibits: ['lorenz', 'vigenere', 'jefferson-disk'],
    references: [
      {
        title: 'How Polish Mathematicians Deciphered the Enigma (Marian Rejewski, 1981)',
        publisher: 'Annals of the History of Computing (IEEE)',
        url: 'https://ieeexplore.ieee.org/document/4640538',
        accessedAt: '2026-12-02',
        type: 'paper',
      },
      {
        title: 'Enigma Cipher Machine Technical Archive',
        publisher: 'Crypto Museum',
        url: 'https://www.cryptomuseum.com/crypto/enigma/index.htm',
        accessedAt: '2026-12-02',
        type: 'archive',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=enigma',
    workbenchId: 'enigma',
    endpoint: {
      encrypt: '/api/enigma/encipher',
      decrypt: '/api/enigma/encipher',
    },
    defaultParams: {
      rotors: ['I', 'II', 'III'],
      positions: ['A', 'A', 'A'],
      rings: ['A', 'A', 'A'],
      plugboard: ['AB', 'CD'],
    },
    challenge: {
      prompt: 'With rotors I-II-III loaded, which rotor steps on every single keystroke?',
      ciphertext: 'I - II - III',
      hint: 'The rightmost (fast) rotor always advances at least one step per keypress.',
      answer: 'III',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'lorenz',
    slug: 'lorenz',
    name: 'Lorenz SZ42',
    category: 'Historical',
    wing: 'Historical Systems Wing',
    subtitle: 'WWII Teleprinter Stream Cipher & 12-Pinwheel Attachment',
    summary:
      'High-level strategic teleprinter stream cipher used by German High Command (OKW) using 12 pinwheels over 5-bit ITA2 Baudot code.',
    description:
      'High-level strategic teleprinter stream cipher used by Hitler and the German High Command (OKW). Enciphers 5-bit ITA2 Baudot code characters using 12 pinwheels.',
    historicalContext:
      'Operational from 1940 to 1945 for top-secret high command communications. Codebreaker Bill Tutte reverse-engineered its 12-wheel architecture without ever seeing a physical machine, leading Tommy Flowers to build Colossus.',
    vulnerabilities:
      'Vulnerable to depth attacks when German operators retransmitted messages with identical wheel settings, exposing the XOR keystream.',
    timeline: '1940–1945 AD – World War II (High Command)',
    era: 'World War II',
    tags: ['stream-cipher', 'teleprinter', 'baudot', 'colossus', 'wwii'],
    difficulty: 'intermediate',
    formula: 'C = P xor Chi xor Psi  (5-bit Baudot ITA2)',
    learningObjectives: [
      'Describe how 5-bit ITA2 Baudot characters are XORed with chi and irregular psi pinwheel streams.',
      'Explain why Bill Tutte’s 1+2 statistical attack motivated the Colossus electronic computer.',
    ],
    explanation: [
      {
        heading: 'Twelve Pinwheels & Irregular Stepping',
        body: 'Five chi wheels step on every character, while five psi wheels step only when controlled by two motor (mu) wheels, producing a complex Vernam-style 5-bit keystream.',
      },
      {
        heading: 'Tutte’s Statistical Break & Colossus',
        body: 'Exploiting a 4,000-character depth transmission and non-uniform psi stepping, Bill Tutte discovered statistical dependencies across adjacent impulses that Colossus could test at electronic speed.',
      },
    ],
    strengths: ['Irregular motor-controlled psi stepping produced long keystream periods.'],
    limitations: ['Keystream reuse ("depths") and linear biases enabled statistical breaks on Colossus.'],
    modernSecurityStatus: 'Obsolete — historical cipher broken during WWII.',
    relatedExhibits: ['enigma', 'otp-chacha20', 'adfgvx'],
    references: [
      {
        title: 'General Report on Tunny with Emphasis on Statistical Methods (1945)',
        publisher: 'The Turing Archive for the History of Computing',
        url: 'https://www.alanturing.net/turing_archive/archive/index/tunnyreportindex.html',
        accessedAt: '2026-12-02',
        type: 'archive',
      },
      {
        title: 'Colossus: The Secrets of Bletchley Park’s Codebreaking Computers',
        publisher: 'B. Jack Copeland (Oxford University Press, 2006)',
        url: 'https://global.oup.com/academic/product/colossus-9780192840554',
        accessedAt: '2026-12-02',
        type: 'book',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=lorenz',
    workbenchId: 'lorenz',
    endpoint: {
      encrypt: '/api/lorenz/encrypt',
      decrypt: '/api/lorenz/decrypt',
    },
    defaultParams: {
      positions: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
    challenge: {
      prompt:
        'How many total pinwheels (chi, psi, and motor wheels combined) does the Lorenz SZ42 use?',
      ciphertext: '5 χ + 5 ψ + 2 μ',
      hint: 'Sum the 5 chi, 5 psi, and 2 motor wheels.',
      answer: '12',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'rsa',
    slug: 'rsa',
    name: 'RSA Vault',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Asymmetric Public-Key & Prime Factorization',
    summary:
      'Utilizes asymmetric key pairs based on the mathematical difficulty of factoring large composite prime products n = p * q.',
    description:
      'Utilizes asymmetric key pairs based on the mathematical difficulty of factoring large composite prime products n = p * q.',
    historicalContext:
      'Introduced in 1977 and published in 1978 by Ron Rivest, Adi Shamir, and Leonard Adleman at MIT. Formed the foundation of modern internet security, TLS/SSL, and digital signatures.',
    vulnerabilities:
      'Shor algorithm on quantum computers can solve prime factorization in polynomial time. Small primes are vulnerable to Fermat or Pollard factorization.',
    timeline: '1977 AD – Digital Era',
    era: 'Modern Public-Key',
    tags: ['asymmetric', 'public-key', 'factorization', 'modular-exponentiation'],
    difficulty: 'intermediate',
    formula: 'C = M^e mod n,  M = C^d mod n,  ed = 1 mod phi(n)',
    learningObjectives: [
      'Derive RSA public/private exponents (e, d) from primes p, q and totient phi(n) = (p-1)(q-1).',
      'Explain why textbook RSA requires OAEP padding in practice and why small primes are insecure.',
    ],
    explanation: [
      {
        heading: 'Trapdoor Modular Exponentiation',
        body: 'Given n = p · q, anyone can raise a padded message M to the public exponent e modulo n. Recovering M requires the private exponent d = e⁻¹ mod phi(n), which is infeasible without factoring n.',
      },
      {
        heading: 'Padding & Quantum Threat',
        body: 'Production RSA always uses randomized OAEP padding (RFC 8017) to prevent deterministic ciphertexts and algebraic attacks. Shor’s quantum algorithm factors n in polynomial time on fault-tolerant quantum hardware.',
      },
    ],
    strengths: ['Enables public-key encryption and key transport without pre-shared secrets.'],
    limitations: [
      'Textbook RSA without OAEP padding is malleable; vulnerable to Shor quantum factoring.',
    ],
    modernSecurityStatus:
      'Widely deployed with OAEP/PSS and >= 2048-bit moduli; transitioning toward post-quantum KEMs.',
    relatedExhibits: ['rsa-signatures', 'diffie-hellman', 'post-quantum-kem'],
    references: [
      {
        title: 'A Method for Obtaining Digital Signatures and Public-Key Cryptosystems (Rivest, Shamir, Adleman, 1978)',
        publisher: 'Communications of the ACM',
        url: 'https://people.csail.mit.edu/rivest/Rsapaper.pdf',
        accessedAt: '2026-12-03',
        type: 'paper',
      },
      {
        title: 'RFC 8017: PKCS #1: RSA Cryptography Specifications Version 2.2',
        publisher: 'IETF',
        url: 'https://www.rfc-editor.org/rfc/rfc8017',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=rsa',
    workbenchId: 'rsa',
    endpoint: {
      encrypt: '/api/rsa/encrypt',
      decrypt: '/api/rsa/decrypt',
    },
    defaultParams: { p: 61, q: 53, e: 17 },
    challenge: {
      prompt: 'Given primes p = 61 and q = 53, compute the RSA public modulus n = p × q.',
      ciphertext: 'p = 61, q = 53',
      hint: 'Multiply 61 by 53.',
      answer: '3233',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'aes',
    slug: 'aes',
    name: 'AES Vault',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Symmetric Block Cipher (CTR & CBC Modes)',
    summary:
      'Rijndael block cipher operating on 128-bit blocks with 128/192/256-bit keys across substitution-permutation rounds.',
    description:
      'Rijndael cipher utilizing 128-bit blocks with 128/192/256-bit keys through SubBytes, ShiftRows, MixColumns, and AddRoundKey operations. Supports Counter (CTR) and Cipher Block Chaining (CBC) modes with PKCS#7 padding.',
    historicalContext:
      'Selected by NIST in October 2000 (standardized as FIPS 197 in 2001) after a 5-year open competition to replace DES. Protects classified government communications and worldwide disk encryption.',
    vulnerabilities:
      'No known practical attack against full AES-128/256. Quantum Grover algorithm reduces effective key security to 64/128 bits. Reusing an IV/nonce leaks P1⊕P2 in CTR mode and reveals identical prefix blocks in CBC mode.',
    timeline: '2001 AD – Present Standard',
    era: 'Modern Symmetric',
    tags: ['block-cipher', 'symmetric', 'rijndael', 'ctr', 'cbc', 'nist'],
    difficulty: 'intermediate',
    formula: 'State -> AddRoundKey(MixColumns(ShiftRows(SubBytes(S))))',
    learningObjectives: [
      'Trace the four Rijndael round transformations (SubBytes, ShiftRows, MixColumns, AddRoundKey) on a 4×4 byte state.',
      'Explain why AES-CTR requires unique nonces and why unauthenticated CTR/CBC modes do not detect tampering.',
    ],
    explanation: [
      {
        heading: 'Substitution-Permutation Rounds',
        body: 'AES transforms a 128-bit (4×4 byte) state matrix over 10, 12, or 14 rounds (for 128-, 192-, or 256-bit keys) using non-linear S-box substitution, row shifts, GF(2⁸) column mixing, and round-key XOR.',
      },
      {
        heading: 'Modes of Operation',
        body: 'A block cipher alone only encrypts 16 bytes. Modes like CTR and CBC process arbitrary-length messages, while authenticated modes such as AES-GCM (SP 800-38D) add integrity protection.',
      },
    ],
    strengths: ['Strong confusion and diffusion; hardware-accelerated (AES-NI) globally.'],
    limitations: [
      'Unauthenticated CTR/CBC modes do not detect ciphertext tampering; nonce reuse breaks CTR.',
    ],
    modernSecurityStatus:
      'Current NIST standard (FIPS 197); use authenticated modes such as AES-GCM in production.',
    relatedExhibits: ['aes-gcm', 'otp-chacha20', 'hkdf'],
    references: [
      {
        title: 'NIST FIPS 197: Advanced Encryption Standard (AES)',
        publisher: 'National Institute of Standards and Technology',
        url: 'https://csrc.nist.gov/pubs/fips/197/final',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
      {
        title: 'NIST SP 800-38A: Recommendation for Block Cipher Modes of Operation',
        publisher: 'National Institute of Standards and Technology',
        url: 'https://csrc.nist.gov/pubs/sp/800/38/a/final',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=aes',
    workbenchId: 'aes',
    endpoint: {
      encrypt: '/api/aes/encrypt',
      decrypt: '/api/aes/decrypt',
    },
    defaultParams: {
      key: '1234567890123456',
      key_format: 'text',
      mode: 'ctr',
    },
    challenge: {
      prompt:
        'In AES-CTR mode, if the same key and nonce/IV are reused for two plaintexts P1 and P2, what does XORing C1 ⊕ C2 reveal?',
      ciphertext: 'C1 ⊕ C2 = (P1 ⊕ K) ⊕ (P2 ⊕ K)',
      hint: 'The identical keystream K cancels out under XOR, leaving the XOR of the two plaintexts (P1^P2).',
      answer: 'P1^P2',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'sha256',
    slug: 'sha256',
    name: 'SHA-256 Vault',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Cryptographic Hash Function',
    summary:
      'Produces a deterministic 256-bit (32-byte) hash digest for any arbitrary input message.',
    description:
      'Produces a deterministic 256-bit (32-byte) hash digest for any arbitrary input message.',
    historicalContext:
      'Designed by the NSA and published by NIST in 2002 (draft 2001) in FIPS PUB 180-2.',
    vulnerabilities:
      'Pre-image resistant, second pre-image resistant, collision resistant. No known practical collision.',
    timeline: '2001 AD – Secure Hashing',
    era: 'Modern Hashing',
    tags: ['hash', 'digest', 'merkle-damgard', 'nist', 'integrity'],
    difficulty: 'beginner',
    formula: 'H_i = H_{i-1} + Compress(H_{i-1}, M_i)  (256-bit)',
    learningObjectives: [
      'Define pre-image resistance, second pre-image resistance, and collision resistance for a 256-bit digest.',
      'Explain the avalanche effect and why raw Merkle-Damgård hashes need HMAC for keyed authentication.',
    ],
    explanation: [
      {
        heading: 'Padding & 64-Round Compression',
        body: 'Input messages are padded to a multiple of 512 bits with a 64-bit length trailer and processed through 64 rounds of bitwise rotations, shifts, and modular additions updating eight 32-bit state words.',
      },
      {
        heading: 'Length-Extension Caution',
        body: 'Because the final digest exposes the internal compression state, H(secret || message) is vulnerable to length-extension attacks; use HMAC-SHA256 (RFC 2104) for message authentication.',
      },
    ],
    strengths: ['Collision and pre-image resistance underpin TLS, code signing, and Merkle trees.'],
    limitations: [
      'Raw Merkle-Damgård construction is susceptible to length-extension attacks unless wrapped in HMAC.',
    ],
    modernSecurityStatus: 'Current NIST standard (FIPS 180-4) for cryptographic hashing.',
    relatedExhibits: ['hmac-hash', 'lamport-merkle', 'hkdf'],
    references: [
      {
        title: 'NIST FIPS 180-4: Secure Hash Standard (SHS)',
        publisher: 'National Institute of Standards and Technology',
        url: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
      {
        title: 'RFC 6234: US Secure Hash Algorithms (SHA and SHA-based HMAC and HKDF)',
        publisher: 'IETF',
        url: 'https://www.rfc-editor.org/rfc/rfc6234',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=sha256',
    workbenchId: 'sha256',
    endpoint: {
      encrypt: '/api/sha256',
      decrypt: '/api/sha256',
    },
    defaultParams: {},
    challenge: {
      prompt: 'What is the fixed output bit length of a SHA-256 digest?',
      ciphertext: '32 bytes',
      hint: 'Multiply 32 bytes by 8 bits per byte.',
      answer: '256',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'hmac-hash',
    slug: 'hmac-hash',
    name: 'Multi-Hash & HMAC',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Cryptographic Digests & Keyed Message Authentication',
    summary:
      'Compares SHA-256, SHA3-256, BLAKE2s, and legacy MD5 digests alongside HMAC-SHA256 keyed message authentication codes.',
    description:
      'Compares SHA-256, SHA3-256, BLAKE2s, and legacy MD5 digests alongside HMAC-SHA256 keyed message authentication codes.',
    historicalContext:
      'HMAC (Hash-based Message Authentication Code) was formalized by Mihir Bellare, Ran Canetti, and Hugo Krawczyk in 1996 (RFC 2104) to prevent length-extension attacks on Merkle-Damgård hashes.',
    vulnerabilities:
      'Legacy MD5 is broken against collision attacks and must not be used for security. HMAC-SHA256 remains secure even when the underlying hash has minor structural weaknesses.',
    timeline: '1996 AD–Present – Integrity & Authentication',
    era: 'Modern Hashing & MAC',
    tags: ['hmac', 'mac', 'sha256', 'sha3', 'blake2', 'md5'],
    difficulty: 'intermediate',
    formula: "HMAC(K, m) = H((K' xor opad) || H((K' xor ipad) || m))",
    learningObjectives: [
      'Explain why naive H(K || m) fails against length-extension attacks on Merkle-Damgård hashes.',
      'Trace the nested inner (ipad = 0x36) and outer (opad = 0x5c) key-padding structure of HMAC.',
    ],
    explanation: [
      {
        heading: 'Preventing Length-Extension Attacks',
        body: 'In Merkle-Damgård hashes like SHA-256, H(K || m) leaks the internal compression state, allowing an attacker to append extra data. HMAC wraps the inner hash inside a second outer hash with a separate padded key.',
      },
      {
        heading: 'Standardized Authentication (RFC 2104 & RFC 4231)',
        body: 'Keys shorter than the 64-byte SHA-256 block size are zero-padded; longer keys are hashed first. Verification must use constant-time tag comparison to prevent timing side-channel leaks.',
      },
    ],
    strengths: ['Prevents length-extension attacks and authenticates messages with a shared key.'],
    limitations: ['MD5/SHA-1 comparison algorithms are broken for collision resistance.'],
    modernSecurityStatus: 'HMAC-SHA256 is current standard; MD5 and SHA-1 are deprecated.',
    relatedExhibits: ['sha256', 'hkdf', 'aes-gcm'],
    references: [
      {
        title: 'RFC 2104: HMAC: Keyed-Hashing for Message Authentication',
        publisher: 'IETF',
        url: 'https://www.rfc-editor.org/rfc/rfc2104',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
      {
        title: 'RFC 4231: Identifiers and Test Vectors for HMAC-SHA-224, HMAC-SHA-256, HMAC-SHA-384, and HMAC-SHA-512',
        publisher: 'IETF',
        url: 'https://www.rfc-editor.org/rfc/rfc4231',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=hmac-hash',
    workbenchId: 'hmac-hash',
    endpoint: {
      encrypt: '/api/hmac/sign',
      decrypt: '/api/hmac/verify',
    },
    defaultParams: {
      algorithm: 'sha256',
      key: 'museum-secret-key',
    },
    challenge: {
      prompt: 'How many hexadecimal characters are in a 256-bit HMAC-SHA256 signature?',
      ciphertext: '256 bits = 32 bytes',
      hint: 'Each byte is represented by 2 hexadecimal characters.',
      answer: '64',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'diffie-hellman',
    slug: 'diffie-hellman',
    name: 'Diffie-Hellman Exchange',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Asymmetric Key Agreement Over Public Channels',
    summary:
      'Allows two parties (Alice and Bob) to establish a shared secret key over an insecure public channel using modular exponentiation.',
    description:
      'Allows two parties (Alice and Bob) to establish a shared secret key over an insecure public channel using modular exponentiation.',
    historicalContext:
      'Published in 1976 by Whitfield Diffie and Martin Hellman (building on Ralph Merkle’s work), solving the millennia-old key distribution problem and launching modern public-key cryptography.',
    vulnerabilities:
      'Unauthenticated Diffie-Hellman is vulnerable to Man-in-the-Middle (MitM) attacks; small primes are vulnerable to discrete logarithm attacks.',
    timeline: '1976 AD – Public-Key Revolution',
    era: 'Modern Public-Key',
    tags: ['key-exchange', 'discrete-log', 'asymmetric', 'public-key'],
    difficulty: 'intermediate',
    formula: 'A = g^a mod p,  B = g^b mod p  =>  S = g^(ab) mod p',
    learningObjectives: [
      'Derive the shared secret g^(ab) mod p from public values A = g^a mod p and B = g^b mod p.',
      'Explain why unauthenticated Diffie-Hellman is vulnerable to Man-in-the-Middle attacks.',
    ],
    explanation: [
      {
        heading: 'Public Agreement via Discrete Logs',
        body: 'Alice and Bob agree on a public prime modulus p and generator g. Each picks a secret exponent (a and b) and exchanges g^a mod p and g^b mod p. Both compute g^(ab) mod p without transmitting a or b.',
      },
      {
        heading: 'Authentication Requirement',
        body: 'An active eavesdropper can intercept and substitute public values unless the exchange is authenticated with digital signatures or certificates, as in TLS 1.3.',
      },
    ],
    strengths: ['Establishes shared secrets over public channels without pre-shared keys.'],
    limitations: [
      'Requires authentication (signatures/certificates) to prevent Man-in-the-Middle attacks; vulnerable to Shor quantum algorithm.',
    ],
    modernSecurityStatus:
      'Ephemeral ECDHE/FFDHE with authentication is used in TLS; quantum-vulnerable long-term.',
    relatedExhibits: ['ecc', 'rsa', 'hkdf'],
    references: [
      {
        title: 'New Directions in Cryptography (Whitfield Diffie & Martin E. Hellman, 1976)',
        publisher: 'IEEE Transactions on Information Theory',
        url: 'https://ee.stanford.edu/~hellman/publications/24.pdf',
        accessedAt: '2026-12-03',
        type: 'paper',
      },
      {
        title: 'RFC 7919: Negotiated Finite Field Diffie-Hellman Ephemeral Parameters for TLS',
        publisher: 'IETF',
        url: 'https://www.rfc-editor.org/rfc/rfc7919',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=diffie-hellman',
    workbenchId: 'diffie-hellman',
    endpoint: {
      encrypt: '/api/diffie-hellman/exchange',
      decrypt: '/api/diffie-hellman/exchange',
    },
    defaultParams: { p: 23, g: 5, a: 6, b: 15 },
    challenge: {
      prompt:
        'With p = 23, g = 5, Alice secret a = 6, and Bob secret b = 15, compute the shared secret g^(ab) mod p.',
      ciphertext: 'p=23, g=5, a=6, b=15',
      hint: 'Compute A = 5^6 mod 23 = 8, then compute 8^15 mod 23.',
      answer: '2',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'rsa-signatures',
    slug: 'rsa-signatures',
    name: 'RSA Digital Signatures',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Asymmetric Authentication & Non-Repudiation',
    summary:
      'Uses a private RSA key to sign message digests and the corresponding public key to verify authenticity.',
    description:
      'Uses a private RSA key to sign message digests (s = H(m)^d mod n) and the corresponding public key to verify authenticity (H(m) ≡ s^e mod n).',
    historicalContext:
      'Introduced alongside the 1977 RSA cryptosystem and standardized in PKCS#1 / PSS, RSA signatures underpin TLS certificates, software code signing, and digital documents.',
    vulnerabilities:
      'Textbook RSA without padding (PSS) is malleable and vulnerable to existential forgery; small moduli are factored easily, and quantum Shor algorithm threatens RSA.',
    timeline: '1978 AD–Present – Digital Trust',
    era: 'Modern Public-Key',
    tags: ['signatures', 'rsa', 'authentication', 'non-repudiation'],
    difficulty: 'intermediate',
    formula: 's = H(m)^d mod n,  Verify: H(m) == s^e mod n',
    learningObjectives: [
      'Distinguish RSA digital signatures (signing with the signer private key d) from RSA encryption (encrypting with the recipient public key e).',
      'Explain why modern RSA signatures hash the message first and require randomized PSS padding (RFC 8017).',
    ],
    explanation: [
      {
        heading: 'Signing vs. Encrypting',
        body: 'A digital signature proves authenticity and integrity without hiding the message. The signer computes a hash digest H(m) and applies their private exponent d, while anyone with the public key (n, e) verifies s^e mod n.',
      },
      {
        heading: 'Why PSS Padding Is Required',
        body: 'Raw textbook RSA signatures are algebraically malleable (s1 * s2 = (m1 * m2)^d mod n). RFC 8017 (PKCS #1 v2.2) and NIST FIPS 186-5 standardize RSASSA-PSS with probabilistic salt padding.',
      },
    ],
    strengths: ['Provides public verifiability and signer authentication.'],
    limitations: ['Requires probabilistic padding (PSS) in production; quantum-vulnerable.'],
    modernSecurityStatus: 'Standardized in RFC 8017 (RSA-PSS); quantum-vulnerable long-term.',
    relatedExhibits: ['rsa', 'ecc', 'lamport-merkle'],
    references: [
      {
        title: 'RFC 8017: PKCS #1: RSA Cryptography Specifications Version 2.2',
        publisher: 'IETF',
        url: 'https://www.rfc-editor.org/rfc/rfc8017',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
      {
        title: 'FIPS 186-5: Digital Signature Standard (DSS)',
        publisher: 'NIST',
        url: 'https://csrc.nist.gov/pubs/fips/186-5/final',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=rsa-signatures',
    workbenchId: 'rsa-signatures',
    endpoint: {
      encrypt: '/api/rsa/sign',
      decrypt: '/api/rsa/verify',
    },
    defaultParams: { p: 61, q: 53, e: 17 },
    challenge: {
      prompt:
        'Which key is used to create an RSA digital signature that anyone with the public key can verify?',
      ciphertext: 'Sign(m) → s, Verify(m, s) → true',
      hint: 'Only the signer possesses this key; everyone else uses the public key to verify.',
      answer: 'private',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'zkp-schnorr',
    slug: 'zkp-schnorr',
    name: 'Schnorr Zero-Knowledge Proof',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Interactive Prover–Verifier Protocol',
    summary:
      'Allows a Prover to convince a Verifier they know a discrete-log secret x without revealing x.',
    description:
      'Allows a Prover to convince a Verifier they know a discrete-log secret x (where y = g^x mod p) through commitment, random challenge, and response without revealing x.',
    historicalContext:
      'Proposed by Claus-Peter Schnorr in 1989 as an efficient zero-knowledge identification protocol, later adapted via the Fiat-Shamir heuristic into Schnorr signatures (used in Bitcoin Taproot).',
    vulnerabilities:
      'Reusing the random commitment nonce r across two different challenges c1 ≠ c2 allows anyone to extract the secret key x = (s1 - s2) / (c1 - c2) mod q.',
    timeline: '1989 AD–Present – Zero-Knowledge Proofs',
    era: 'Modern Protocols',
    tags: ['zkp', 'schnorr', 'zero-knowledge', 'discrete-log'],
    difficulty: 'advanced',
    formula: 't = g^r,  c <- Z_q,  s = r + c*x mod q  =>  g^s == t * y^c',
    learningObjectives: [
      'Trace the three-move Sigma protocol (Commitment, Challenge, Response) of a Schnorr proof of knowledge.',
      'Explain why reusing the commitment nonce r across two challenges leaks the secret witness x.',
    ],
    explanation: [
      {
        heading: 'Three-Move Zero-Knowledge Identification',
        body: 'The Prover commits to random r via t = g^r mod p, receives a random challenge c from the Verifier, and responds with s = r + c*x mod q. The Verifier checks g^s ≡ t * y^c (mod p) without ever learning x.',
      },
      {
        heading: 'Fiat-Shamir and Non-Interactive Proofs',
        body: 'Replacing the Verifier challenge c with a cryptographic hash H(g || y || t || m) turns the interactive identification scheme into a non-interactive zero-knowledge proof (RFC 8235) or Schnorr digital signature.',
      },
    ],
    strengths: ['Proves knowledge of a secret without leaking it; linear signature aggregation.'],
    limitations: ['Commitment nonce reuse immediately reveals the secret witness x.'],
    modernSecurityStatus: 'Active modern primitive (e.g., BIP-340 Schnorr signatures, Sigma protocols).',
    relatedExhibits: ['diffie-hellman', 'ecc', 'shamir-secret-sharing'],
    references: [
      {
        title: 'RFC 8235: Schnorr Non-interactive Zero-Knowledge Proof',
        publisher: 'IETF',
        url: 'https://www.rfc-editor.org/rfc/rfc8235',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
      {
        title: 'Schnorr Signature — Identification Scheme and Fiat-Shamir Transform',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Schnorr_signature',
        accessedAt: '2026-12-03',
        type: 'other',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=zkp-schnorr',
    workbenchId: 'zkp-schnorr',
    endpoint: {
      encrypt: '/api/zkp/prove-step',
      decrypt: '/api/zkp/prove-step',
    },
    defaultParams: { p: 23, q: 11, g: 2, x: 6 },
    challenge: {
      prompt:
        'In Schnorr ZKP, given commitment t = g^r mod p, challenge c, and response s = (r + c·x) mod q, what must g^s mod p equal for verification to pass?',
      ciphertext: 'y = g^x mod p, t = g^r mod p',
      hint: 'Substitute s = r + c·x into g^s: g^(r + c·x) = g^r · (g^x)^c = t*y^c mod p.',
      answer: 't*y^c',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'post-quantum-kem',
    slug: 'post-quantum-kem',
    name: 'Post-Quantum ML-KEM',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Lattice Key Encapsulation (Learning With Errors)',
    summary:
      'Establishes a shared secret resistant to quantum computers using Module Learning With Errors (ML-KEM / Kyber).',
    description:
      'Establishes a shared secret resistant to quantum computers using Module Learning With Errors (ML-KEM / Kyber), hiding secrets inside noisy linear lattice equations.',
    historicalContext:
      'Standardized by NIST in 2024 as FIPS 203 (ML-KEM, derived from CRYSTALS-Kyber) to replace RSA and ECDH against future fault-tolerant quantum computers running Shor algorithm.',
    vulnerabilities:
      'Improperly bounded noise or leaked error terms can reduce LWE to simple Gaussian elimination; side-channel leakage during decapsulation must be mitigated via Fujisaki-Okamoto transform.',
    timeline: '2024 AD – Post-Quantum Era (FIPS 203)',
    era: 'Post-Quantum',
    tags: ['post-quantum', 'lattice', 'ml-kem', 'lwe', 'fips-203'],
    difficulty: 'advanced',
    formula: 't = A*s + e (mod q)   [NIST FIPS 203]',
    learningObjectives: [
      'Explain why Shor’s algorithm threatens RSA/ECC ("harvest now, decrypt later") and motivates lattice-based KEMs.',
      'Describe how Encaps(ek) and Decaps(dk, ct) establish a shared secret in NIST FIPS 203 (ML-KEM).',
    ],
    explanation: [
      {
        heading: 'Module Learning With Errors (MLWE)',
        body: 'ML-KEM hides a secret vector s inside noisy linear lattice equations t = A*s + e (mod q). Without the small noise term e, solving for s is trivial Gaussian elimination; with bounded noise, the problem resists known classical and quantum algorithms.',
      },
      {
        heading: 'Key Encapsulation vs. Direct Encryption',
        body: 'Rather than encrypting arbitrary messages directly, ML-KEM encapsulates a fresh random shared secret into a ciphertext ct. Protocols like TLS 1.3 pair ML-KEM with X25519 and HKDF to derive AES-GCM session keys.',
      },
    ],
    strengths: ['Believed resistant to both classical and quantum (Shor) cryptanalysis.'],
    limitations: ['Larger public keys/ciphertexts than ECDH; careful side-channel hardening required.'],
    modernSecurityStatus: 'Current NIST Post-Quantum Standard (FIPS 203, 2024).',
    relatedExhibits: ['lamport-merkle', 'diffie-hellman', 'rsa'],
    references: [
      {
        title: 'FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism Standard',
        publisher: 'NIST',
        url: 'https://csrc.nist.gov/pubs/fips/203/final',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
      {
        title: 'Kyber / ML-KEM — Lattice-Based Key Encapsulation',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Kyber',
        accessedAt: '2026-12-03',
        type: 'other',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=post-quantum-kem',
    workbenchId: 'post-quantum-kem',
    endpoint: {
      encrypt: '/api/mlkem/demo',
      decrypt: '/api/mlkem/demo',
    },
    defaultParams: { q: 97, a: [12, 25], s: [3, 2], e: 1 },
    challenge: {
      prompt:
        'What hard mathematical problem underpins NIST FIPS 203 (ML-KEM) security against quantum computers?',
      ciphertext: 'b = A·s + e (mod q)',
      hint: 'Adding small noise e to linear equations modulo q defines Learning With Errors (LWE).',
      answer: 'LWE',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'ecc',
    slug: 'ecc',
    name: 'Elliptic Curve Cryptography',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'ECDH Key Exchange & ECDSA Signatures (P-256)',
    summary:
      'Uses points on an elliptic curve over a finite field to achieve strong asymmetric security with compact keys.',
    description:
      'Uses points on an elliptic curve over a finite field (y² ≡ x³ + ax + b mod p) to achieve strong asymmetric security with much smaller keys than RSA.',
    historicalContext:
      'Independently proposed in 1985 by Neal Koblitz and Victor S. Miller. Standardized in NIST P-256 (secp256r1) and Curve25519, ECC now secures TLS 1.3, Signal, SSH, and cryptocurrency signatures.',
    vulnerabilities:
      'Reusing or predicting the per-signature random nonce k in ECDSA immediately leaks the private key d = (s·k - z) · r⁻¹ mod n. Quantum Shor’s algorithm also solves the Elliptic Curve Discrete Logarithm Problem.',
    timeline: '1985 AD–Present – Compact Public-Key Era',
    era: 'Modern Public-Key',
    tags: ['ecc', 'ecdh', 'ecdsa', 'p-256', 'elliptic-curve'],
    difficulty: 'advanced',
    formula: 'y^2 = x^3 + ax + b (mod p),  Q = d * G',
    learningObjectives: [
      'Distinguish ECDH (key exchange) from ECDSA (digital signatures) over elliptic curve groups.',
      'Explain why 256-bit ECC provides ~128-bit classical security and why ECDSA nonce reuse leaks the private key.',
    ],
    explanation: [
      {
        heading: 'Elliptic Curve Group Arithmetic',
        body: 'Points on y^2 = x^3 + ax + b (mod p) form an abelian group under chord-and-tangent point addition. Scalar multiplication Q = d*G is fast via double-and-add, while inverting Q to find d (ECDLP) lacks known sub-exponential classical attacks.',
      },
      {
        heading: 'Deterministic Nonces and Primitive Separation',
        body: 'ECDH derives a shared secret point S = d_A * Q_B, whereas ECDSA signs message digests using a per-signature nonce k. Reusing k across two signatures leaks d directly, motivating deterministic nonces (RFC 6979).',
      },
    ],
    strengths: ['256-bit ECC matches ~3072-bit RSA classical security with faster operations.'],
    limitations: ['ECDSA nonce reuse leaks private keys; quantum-vulnerable long-term.'],
    modernSecurityStatus: 'Current standard in TLS 1.3 (ECDHE/ECDSA); quantum-vulnerable long-term.',
    relatedExhibits: ['diffie-hellman', 'rsa-signatures', 'hkdf'],
    references: [
      {
        title: 'RFC 6090: Fundamental Elliptic Curve Cryptography Algorithms',
        publisher: 'IETF',
        url: 'https://www.rfc-editor.org/rfc/rfc6090',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
      {
        title: 'FIPS 186-5: Digital Signature Standard (ECDSA & EdDSA)',
        publisher: 'NIST',
        url: 'https://csrc.nist.gov/pubs/fips/186-5/final',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=ecc',
    workbenchId: 'ecc',
    endpoint: {
      encrypt: '/api/ecc/ecdh',
      decrypt: '/api/ecc/verify',
    },
    defaultParams: { curve: 'secp256r1' },
    challenge: {
      prompt:
        'In ECDSA, what critical mistake allows an attacker to recover the signer’s private key from two signatures?',
      ciphertext: 's1 = k⁻¹(z1 + r·d),  s2 = k⁻¹(z2 + r·d)',
      hint: 'Both signatures share the exact same r = (k·G).x because the signer reused the random ____.',
      answer: 'nonce',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'otp-chacha20',
    slug: 'otp-chacha20',
    name: 'One-Time Pad & ChaCha20',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Information-Theoretic Secrecy & ARX Stream Cipher',
    summary:
      'Contrasts Shannon’s One-Time Pad (perfect secrecy with a true random key) with Bernstein’s ChaCha20 ARX stream cipher.',
    description:
      'Contrasts Claude Shannon’s unconditionally secure One-Time Pad (XOR with a true random key) with Daniel J. Bernstein’s modern ChaCha20 quarter-round stream cipher.',
    historicalContext:
      'Gilbert Vernam patented the One-Time Pad in 1919 and Shannon proved its perfect secrecy in 1949. In 2008, Bernstein designed ChaCha20 (RFC 8439) using Add-Rotate-XOR operations for fast, constant-time software encryption.',
    vulnerabilities:
      'Reusing a key or nonce in either OTP or ChaCha20 produces a "two-time pad", where C1 ⊕ C2 = P1 ⊕ P2 leaks both plaintexts.',
    timeline: '1919–2008 AD – Stream Ciphers & Perfect Secrecy',
    era: 'Modern Symmetric',
    tags: ['stream-cipher', 'one-time-pad', 'chacha20', 'arx', 'shannon'],
    difficulty: 'intermediate',
    formula: 'OTP: C = P xor K  |  ChaCha20: ARX(a, b, c, d) x 20',
    learningObjectives: [
      'State Shannon’s three conditions for perfect secrecy in a One-Time Pad (true random key, length >= plaintext, never reused).',
      'Explain how ChaCha20 uses Add-Rotate-XOR (ARX) quarter-rounds to generate a constant-time pseudorandom keystream.',
    ],
    explanation: [
      {
        heading: 'Information-Theoretic Secrecy (OTP)',
        body: 'In 1949 Claude Shannon proved that XORing plaintext with a uniformly random, single-use key at least as long as the message reveals zero information about the plaintext—but any key reuse leaks P1 XOR P2.',
      },
      {
        heading: 'ChaCha20-Poly1305 in Software (RFC 8439)',
        body: 'ChaCha20 expands a 256-bit key, 96-bit nonce, and 32-bit counter through 20 rounds of 32-bit addition, rotation, and XOR—avoiding table-lookup cache-timing side channels and pairing with Poly1305 for AEAD.',
      },
    ],
    strengths: [
      'OTP achieves information-theoretic secrecy; ChaCha20 runs fast in constant-time software.',
    ],
    limitations: ['Key/nonce reuse breaks confidentiality; OTP requires key length >= message length.'],
    modernSecurityStatus:
      'ChaCha20-Poly1305 (RFC 8439) is a current TLS 1.3 standard; OTP is impractical at scale.',
    relatedExhibits: ['aes', 'aes-gcm', 'lorenz'],
    references: [
      {
        title: 'RFC 8439: ChaCha20 and Poly1305 for IETF Protocols',
        publisher: 'IETF',
        url: 'https://www.rfc-editor.org/rfc/rfc8439',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
      {
        title: 'Communication Theory of Secrecy Systems (Claude E. Shannon, 1949)',
        publisher: 'Bell System Technical Journal',
        url: 'https://doi.org/10.1002/j.1538-7305.1949.tb00928.x',
        accessedAt: '2026-12-03',
        type: 'paper',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=otp-chacha20',
    workbenchId: 'otp-chacha20',
    endpoint: {
      encrypt: '/api/chacha20/encrypt',
      decrypt: '/api/chacha20/decrypt',
    },
    defaultParams: { mode: 'chacha20' },
    challenge: {
      prompt:
        'What bitwise operation combines plaintext with the keystream in both the One-Time Pad and ChaCha20?',
      ciphertext: 'C = P ⊕ K',
      hint: 'This reversible operation returns P when applied again with the same keystream K.',
      answer: 'XOR',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'shamir-secret-sharing',
    slug: 'shamir-secret-sharing',
    name: "Shamir's Secret Sharing",
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Threshold Cryptography & Lagrange Polynomial Interpolation',
    summary:
      'Splits a secret S into n shares over GF(p) such that any k shares reconstruct S while k - 1 reveal zero information.',
    description:
      'Splits a secret S into n shares over a finite field GF(p) such that any k shares uniquely reconstruct S via polynomial interpolation, while k - 1 shares reveal zero information.',
    historicalContext:
      'Invented by Adi Shamir in 1979 in "How to Share a Secret". Today, threshold secret sharing underpins hardware security module (HSM) key ceremonies, MPC wallets, and distributed key custody.',
    vulnerabilities:
      'If an adversary compromises k or more shares, the secret is immediately recovered. Using a non-prime modulus or predictable polynomial coefficients can also leak partial information.',
    timeline: '1979 AD–Present – Threshold Cryptography',
    era: 'Modern Protocols',
    tags: ['threshold', 'secret-sharing', 'lagrange', 'polynomial'],
    difficulty: 'intermediate',
    formula: 'f(x) = S + a1*x + ... + a_{k-1}*x^{k-1} (mod p)',
    learningObjectives: [
      'Explain how a degree-(k-1) polynomial over GF(p) enables (k, n) threshold secret sharing.',
      'Prove why k - 1 shares reveal zero information about the secret constant term S.',
    ],
    explanation: [
      {
        heading: 'Polynomial Construction Over GF(p)',
        body: 'To split secret S into n shares with threshold k, choose k - 1 uniformly random coefficients over a prime field GF(p) to form f(x) with f(0) = S, then evaluate (i, f(i)) for i = 1..n.',
      },
      {
        heading: 'Lagrange Interpolation & Perfect Threshold Secrecy',
        body: 'Any k distinct points uniquely determine f(x) via Lagrange interpolation to recover f(0) = S. With only k - 1 points, every candidate secret S in GF(p) corresponds to a valid polynomial, yielding information-theoretic secrecy.',
      },
    ],
    strengths: ['Information-theoretically secure against fewer than k colluding share holders.'],
    limitations: ['Dealer is a single point of trust during splitting unless distributed keygen is used.'],
    modernSecurityStatus: 'Active modern threshold primitive in HSMs and MPC systems.',
    relatedExhibits: ['zkp-schnorr', 'rsa', 'ecc'],
    references: [
      {
        title: 'How to Share a Secret (Adi Shamir, 1979)',
        publisher: 'Communications of the ACM',
        url: 'https://dl.acm.org/doi/10.1145/359168.359176',
        accessedAt: '2026-12-03',
        type: 'paper',
      },
      {
        title: "Shamir's Secret Sharing — Threshold Cryptography",
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Shamir%27s_secret_sharing',
        accessedAt: '2026-12-03',
        type: 'other',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=shamir-secret-sharing',
    workbenchId: 'shamir-secret-sharing',
    endpoint: {
      encrypt: '/api/shamir/split',
      decrypt: '/api/shamir/reconstruct',
    },
    defaultParams: { threshold: 3, numShares: 5, prime: '1613' },
    challenge: {
      prompt:
        'Which polynomial interpolation method recovers the constant term f(0) from any k shares?',
      ciphertext: 'f(0) = Σ y_i · Π (-x_j)/(x_i - x_j) mod p',
      hint: 'Named after 18th-century mathematician Joseph-Louis ____.',
      answer: 'Lagrange',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'adfgvx',
    slug: 'adfgvx',
    name: 'ADFGVX Cipher',
    category: 'Historical',
    wing: 'Historical Systems Wing',
    subtitle: 'WWI 6×6 Fractionation & Keyed Columnar Transposition',
    summary:
      'Combines a 36-character Polybius checkerboard (A, D, F, G, V, X) with a keyed columnar transposition.',
    description:
      'Combines a 36-character Polybius checkerboard (letters A–Z and digits 0–9) using only the six Morse-distinct symbols A, D, F, G, V, X with a keyed columnar transposition.',
    historicalContext:
      'Deployed by the German Imperial Army in March 1918 during the Spring Offensive. French cryptanalyst Georges Painvin famously broke the cipher in June 1918, enabling the Allied counterattack.',
    vulnerabilities:
      'Messages encrypted with identical transposition keys or stereotyped beginnings leak column lengths and allow anagramming of columnar pairs.',
    timeline: '1918 AD – World War I Field Cipher',
    era: 'World War I',
    tags: ['wwi', 'fractionation', 'transposition', 'polybius', 'morse'],
    difficulty: 'intermediate',
    formula: 'M -> {A,D,F,G,V,X}^2 -> Keyed Columnar Readout',
    learningObjectives: [
      'Trace the two-stage ADFGVX encryption: 6x6 Polybius fractionation followed by keyed columnar transposition.',
      'Explain why A, D, F, G, V, X were selected for WWI Morse radio transmission and how Painvin broke reused keys.',
    ],
    explanation: [
      {
        heading: '6x6 Fractionation for Morse Radio',
        body: 'Each plaintext letter or digit (36 symbols) maps to a pair of coordinates from {A, D, F, G, V, X}—six letters whose Morse code patterns are maximally distinct to reduce radio transcription errors.',
      },
      {
        heading: 'Keyed Columnar Transposition',
        body: 'The fractionated stream is written into rows beneath a transposition keyword and read out by alphabetical column order, separating each symbol’s two coordinate halves across the ciphertext.',
      },
    ],
    strengths: ['Early combination of substitution (fractionation) and transposition (diffusion).'],
    limitations: ['Reused transposition keys and stereotyped headers enabled Painvin’s cryptanalysis.'],
    modernSecurityStatus: 'Obsolete — historical cipher broken in 1918.',
    relatedExhibits: ['polybius', 'scytale', 'enigma'],
    references: [
      {
        title: 'ADFGVX Cipher — WWI Fractionating Transposition',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/ADFGVX_cipher',
        accessedAt: '2026-12-03',
        type: 'other',
      },
      {
        title: 'ADFGVX Cipher Mechanics and Cryptanalysis',
        publisher: 'Interactive Maths',
        url: 'https://crypto.interactive-maths.com/adfgvx-cipher.html',
        accessedAt: '2026-12-03',
        type: 'other',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=adfgvx',
    workbenchId: 'adfgvx',
    endpoint: {
      encrypt: '/api/adfgvx/encrypt',
      decrypt: '/api/adfgvx/decrypt',
    },
    defaultParams: { transpositionKey: 'PRIVACY' },
    challenge: {
      prompt:
        'Which six letters form the ADFGVX fractionation alphabet (chosen for distinct Morse code)?',
      ciphertext: '6×6 Polybius Grid',
      hint: 'Look at the name of the cipher itself.',
      answer: 'ADFGVX',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'jefferson-disk',
    slug: 'jefferson-disk',
    name: 'Jefferson Disk',
    category: 'Historical',
    wing: 'Historical Systems Wing',
    subtitle: 'Bazeries 36-Wheel Mechanical Cipher Cylinder',
    summary:
      'Aligns 36 independently scrambled alphabetic wooden wheels on a central spindle to spell plaintext and read another row.',
    description:
      'Aligns 36 independently scrambled alphabetic wooden wheels on a central spindle to spell the plaintext, then reads any other row along the cylinder as ciphertext.',
    historicalContext:
      'Invented by Thomas Jefferson around 1795 and independently reinvented by Étienne Bazeries in 1891. The U.S. Army later fielded a version as the M-94 cipher device.',
    vulnerabilities:
      'Without changing wheel order, known-plaintext cribs across multiple messages can reconstruct individual wheel alphabets.',
    timeline: '1795 AD–1940s – Mechanical Wheel Era',
    era: '18th–20th Century',
    tags: ['mechanical', 'wheel-cipher', 'polyalphabetic', 'm-94'],
    difficulty: 'intermediate',
    formula: 'C_i = Wheel_{order[i]}[(pos(P_i) + offset) mod 26]',
    learningObjectives: [
      'Explain how ordering 36 scrambled alphabet disks on a spindle creates a polyalphabetic cipher.',
      'Describe how selecting any alternative row along the cylinder produces ciphertext decrypted by scanning rows.',
    ],
    explanation: [
      {
        heading: '36-Wheel Mechanical Polyalphabetic Cylinder',
        body: 'Thomas Jefferson’s 1795 wheel cipher mounts 36 wooden disks, each inscribed with a different scrambled 26-letter alphabet, onto an iron axle. The secret key is the specific ordering of the disks.',
      },
      {
        heading: 'Row Alignment and M-94 Legacy',
        body: 'To encrypt, the sender rotates the disks to spell plaintext on one row and copies any other row as ciphertext. The recipient aligns the ciphertext on one row and scans the remaining 25 rows for the readable plaintext.',
      },
    ],
    strengths: ['Ahead of its time; 36! wheel orderings resisted 19th-century cryptanalysis.'],
    limitations: ['Static wheel wirings can be reconstructed from known-plaintext cribs.'],
    modernSecurityStatus: 'Obsolete — historical mechanical cipher.',
    relatedExhibits: ['enigma', 'vigenere', 'lorenz'],
    references: [
      {
        title: 'Wheel Cipher — Thomas Jefferson Encyclopedia',
        publisher: 'Monticello',
        url: 'https://www.monticello.org/research-education/thomas-jefferson-encyclopedia/wheel-cipher/',
        accessedAt: '2026-12-03',
        type: 'archive',
      },
      {
        title: 'Jefferson Disk (Bazeries Cylinder)',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Jefferson_disk',
        accessedAt: '2026-12-03',
        type: 'other',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=jefferson-disk',
    workbenchId: 'jefferson-disk',
    endpoint: {
      encrypt: '/api/jefferson/encrypt',
      decrypt: '/api/jefferson/decrypt',
    },
    defaultParams: { offset: 5 },
    challenge: {
      prompt:
        'How many scrambled alphabetic wheels are mounted on the classic Jefferson cipher cylinder?',
      ciphertext: '36! wheel permutations',
      hint: 'Between 30 and 40 wheels — specifically six squared.',
      answer: '36',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'aes-gcm',
    slug: 'aes-gcm',
    name: 'AES-GCM AEAD',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Authenticated Encryption with Associated Data',
    summary:
      'Pairs AES-CTR confidentiality with GHASH polynomial authentication over GF(2¹²⁸) to protect payload and AAD.',
    description:
      'Pairs AES-CTR confidentiality with GHASH polynomial authentication over GF(2¹²⁸) to protect both encrypted payloads and unencrypted Associated Data (AAD) headers.',
    historicalContext:
      'Standardized in NIST SP 800-38D (2007) by McGrew and Viega. AES-GCM is the dominant cipher suite in TLS 1.3, QUIC, and IPsec.',
    vulnerabilities:
      'Nonce reuse under the same key is catastrophic: it leaks the XOR of plaintexts and allows an attacker to recover the GHASH key H and forge arbitrary tags.',
    timeline: '2007 AD–Present – Authenticated Encryption',
    era: 'Modern AEAD',
    tags: ['aead', 'aes-gcm', 'ghash', 'tls-1.3', 'nist'],
    difficulty: 'advanced',
    formula: 'Tag = GHASH(H, AAD, C) xor E_K(J0)',
    learningObjectives: [
      'Explain how AES-GCM combines AES-CTR confidentiality with GHASH authentication over GF(2^128) for both ciphertext and AAD.',
      'Demonstrate why 96-bit nonce uniqueness under a given key is mandatory to prevent keystream XOR leaks and GHASH forgery.',
    ],
    explanation: [
      {
        heading: 'Authenticated Encryption with Associated Data (AEAD)',
        body: 'AES-GCM encrypts plaintext with AES-CTR and authenticates both unencrypted Additional Authenticated Data (AAD) and ciphertext using GHASH polynomial multiplication in GF(2^128). Any 1-bit tamper causes tag verification to fail before plaintext is released.',
      },
      {
        heading: 'Catastrophic Nonce Reuse',
        body: 'Reusing a nonce under the same key repeats the CTR keystream (exposing P1 XOR P2) and reveals the GHASH subkey H = E_K(0^128), enabling an attacker to forge valid authentication tags on arbitrary ciphertexts.',
      },
    ],
    strengths: ['Simultaneous confidentiality and integrity with parallelizable GHASH authentication.'],
    limitations: ['Nonce reuse under the same key completely breaks both confidentiality and authenticity.'],
    modernSecurityStatus: 'Current NIST standard (SP 800-38D) and primary AEAD in TLS 1.3.',
    relatedExhibits: ['aes', 'hmac-hash', 'hkdf'],
    references: [
      {
        title: 'NIST SP 800-38D: Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC',
        publisher: 'NIST',
        url: 'https://csrc.nist.gov/pubs/sp/800/38/d/final',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
      {
        title: 'RFC 5116: An Interface and Algorithms for Authenticated Encryption',
        publisher: 'IETF',
        url: 'https://www.rfc-editor.org/rfc/rfc5116',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=aes-gcm',
    workbenchId: 'aes-gcm',
    endpoint: {
      encrypt: '/api/aes-gcm/encrypt',
      decrypt: '/api/aes-gcm/decrypt',
    },
    defaultParams: { aad: 'header=museum-v1' },
    challenge: {
      prompt:
        'What 128-bit polynomial authenticator inside AES-GCM detects ciphertext or AAD tampering?',
      ciphertext: 'Tag = GHASH(H, AAD, C) ⊕ E_K(J0)',
      hint: 'Named after Galois Hash.',
      answer: 'GHASH',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'lamport-merkle',
    slug: 'lamport-merkle',
    name: 'Lamport-Merkle Signatures',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'Post-Quantum Hash-Based Signatures & Merkle Trees',
    summary:
      'Builds quantum-resistant digital signatures purely from cryptographic hash functions and Merkle authentication trees.',
    description:
      'Builds quantum-resistant digital signatures purely from cryptographic hash functions by combining Lamport One-Time Signatures with a binary Merkle authentication tree.',
    historicalContext:
      'Proposed by Leslie Lamport and Ralph Merkle in 1979. Stateful and stateless hash-based schemes (XMSS, LMS, and NIST FIPS 205 SLH-DSA) rely solely on hash preimage/collision resistance.',
    vulnerabilities:
      'Signing two different messages with the same Lamport one-time key reveals half of the private key bits for each differing digest bit, enabling signature forgery.',
    timeline: '1979 AD–Present – Post-Quantum Hash Signatures',
    era: 'Post-Quantum',
    tags: ['post-quantum', 'hash-based', 'merkle-tree', 'lamport', 'signatures'],
    difficulty: 'advanced',
    formula: 'Root = H(H(L0 || L1) || H(L2 || L3))',
    learningObjectives: [
      'Construct a Lamport one-time signature from hash preimage pairs and explain why each key pair can sign only one message.',
      'Describe how a Merkle hash tree aggregates many one-time verification keys under a single root public key.',
    ],
    explanation: [
      {
        heading: 'Lamport One-Time Signatures (OTS)',
        body: 'For a 256-bit message digest, the signer generates 256 pairs of random secrets and publishes their hashes as the public key. Signing reveals one secret per digest bit; signing a second message exposes both secrets at differing bit positions.',
      },
      {
        heading: 'Merkle Trees and Post-Quantum Standardization',
        body: 'Ralph Merkle placed many OTS public keys at the leaves of a binary hash tree, publishing only the root hash. Modern descendants XMSS, LMS, and NIST FIPS 205 (SLH-DSA) rely solely on hash security against quantum computers.',
      },
    ],
    strengths: ['Relies solely on hash function security without number-theoretic assumptions.'],
    limitations: ['One-time keys require strict state management or stateless hypertrees (SLH-DSA).'],
    modernSecurityStatus:
      'Foundation for NIST SP 800-208 (LMS/XMSS) and NIST FIPS 205 (SLH-DSA / SPHINCS+).',
    relatedExhibits: ['sha256', 'post-quantum-kem', 'rsa-signatures'],
    references: [
      {
        title: 'Lamport Signature — One-Time Hash-Based Signatures',
        publisher: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Lamport_signature',
        accessedAt: '2026-12-03',
        type: 'other',
      },
      {
        title: 'FIPS 205: Stateless Hash-Based Digital Signature Standard (SLH-DSA)',
        publisher: 'NIST',
        url: 'https://csrc.nist.gov/pubs/fips/205/final',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=lamport-merkle',
    workbenchId: 'lamport-merkle',
    endpoint: {
      encrypt: '/api/lamport/demo',
      decrypt: '/api/lamport/demo',
    },
    defaultParams: { leafIndex: 0 },
    challenge: {
      prompt:
        'What cryptographic primitive is the sole security assumption behind Lamport-Merkle signatures?',
      ciphertext: 'pk = H(sk), Root = H(H(L0||L1) || H(L2||L3))',
      hint: 'A one-way compression function like SHA-256.',
      answer: 'hash',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
  {
    id: 'hkdf',
    slug: 'hkdf',
    name: 'HKDF Key Derivation',
    category: 'Modern',
    wing: 'Modern Cryptography Wing',
    subtitle: 'RFC 5869 Extract-then-Expand Key Derivation',
    summary:
      'Transforms input keying material (IKM) into strong pseudorandom keys (PRK) and context-bound session keys (OKM).',
    description:
      'Transforms non-uniform input keying material (IKM) into cryptographically strong pseudorandom keys (PRK) and arbitrary-length session keys (OKM) bound to context info.',
    historicalContext:
      'Designed by Hugo Krawczyk and standardized in RFC 5869 (2010). HKDF is the core key-schedule engine inside TLS 1.3, Signal Double Ratchet, and Noise Protocol.',
    vulnerabilities:
      'Skipping the Extract step on low-entropy Diffie-Hellman secrets or omitting domain-separation context info can cause cross-protocol key collisions.',
    timeline: '2010 AD–Present – Modern Key Schedules',
    era: 'Modern Key Schedule',
    tags: ['hkdf', 'kdf', 'hmac', 'tls-1.3', 'rfc-5869'],
    difficulty: 'intermediate',
    formula: 'PRK = HMAC(salt, IKM) -> OKM = Expand(PRK, info, L)',
    learningObjectives: [
      'Distinguish the HKDF-Extract stage (concentrating entropy into PRK) from HKDF-Expand (deriving domain-separated output keys).',
      'Explain why distinct `info` context labels prevent key reuse across protocol roles and directions.',
    ],
    explanation: [
      {
        heading: 'Extract-then-Expand Paradigm (RFC 5869)',
        body: 'Raw key-agreement outputs (such as ECDH or ML-KEM shared secrets) are not uniformly distributed. HKDF-Extract(salt, IKM) uses HMAC to produce a uniform pseudorandom key PRK, which HKDF-Expand(PRK, info, L) stretches into arbitrary-length keys.',
      },
      {
        heading: 'Domain Separation via Context Info',
        body: 'Passing explicit context strings in `info` (e.g., client vs. server write keys in TLS 1.3) binds each derived key to its exact purpose so keys never collide across roles.',
      },
    ],
    strengths: ['Cleanly separates entropy extraction from domain-separated key expansion.'],
    limitations: ['Not a password-hashing function; do not replace Argon2/scrypt for low-entropy passwords.'],
    modernSecurityStatus: 'Current IETF standard (RFC 5869) used across TLS 1.3 and Signal.',
    relatedExhibits: ['hmac-hash', 'diffie-hellman', 'aes-gcm'],
    references: [
      {
        title: 'RFC 5869: HMAC-based Extract-and-Expand Key Derivation Function (HKDF)',
        publisher: 'IETF',
        url: 'https://www.rfc-editor.org/rfc/rfc5869',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
      {
        title: 'NIST SP 800-56C Rev. 2: Recommendation for Key-Derivation Methods in Key-Establishment Schemes',
        publisher: 'NIST',
        url: 'https://csrc.nist.gov/pubs/sp/800/56/c/r2/final',
        accessedAt: '2026-12-03',
        type: 'standard',
      },
    ],
    contentStatus: 'sourced',
    threeDRoute: '/3d?exhibit=hkdf',
    workbenchId: 'hkdf',
    endpoint: {
      encrypt: '/api/hkdf/derive',
      decrypt: '/api/hkdf/derive',
    },
    defaultParams: { length: 32 },
    challenge: {
      prompt: 'What are the two sequential stages of RFC 5869 HKDF?',
      ciphertext: 'PRK = HMAC(salt, IKM) → OKM = Expand(PRK, info, L)',
      hint: 'First ______, then Expand.',
      answer: 'Extract',
    },
    educationalOnly: true,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  },
];

export const STATUE_CATALOG: StatueCatalogEntry[] = [
  {
    id: 'statue-alkindi',
    name: 'Al-Kindi',
    lifespan: 'c. 801–873',
    title: 'The Father of Cryptanalysis',
    landmarkPaper:
      "A Manuscript on Deciphering Cryptographic Messages (Risalah fi Istikhraj al-Mu'amma)",
    description:
      'Known as the father of cryptanalysis. In the 9th century, he authored A Manuscript on Deciphering Cryptographic Messages, introducing frequency analysis. He proved that monoalphabetic substitution ciphers could be systematically broken using letter distribution statistics.',
    historicalSignificance:
      "During the Islamic Golden Age in Baghdad's House of Wisdom (Bayt al-Hikmah), Al-Kindi pioneered the mathematical analysis of language. By observing that specific letters appear with predictable statistical regularity in natural language, he turned cryptography from an art of intuition into a rigorous empirical science.",
    coreBreakthrough:
      'Statistical Frequency Analysis: Establishing that counting letter occurrences enables the deterministic decryption of monoalphabetic substitution ciphers without knowing the secret key.',
    keyContributions: [
      'Invention of cryptographic frequency analysis',
      'Author of the earliest known cryptanalysis treatise',
      'Pioneered statistical techniques in linguistics and decoding',
      'Proved monoalphabetic substitution ciphers are fundamentally insecure',
    ],
    associatedWing: 'Classical Ciphers Wing',
    plaqueSummary:
      'Father of Cryptanalysis • Author of the 9th Century Treatise on Deciphering Messages',
    interactiveDemoType: 'frequency-analysis',
  },
  {
    id: 'statue-turing',
    name: 'Alan Turing',
    lifespan: '1912–1954',
    title: 'The Titan of Wartime Cryptanalysis',
    landmarkPaper: 'On Computable Numbers (1936) & The Bombe Machine (1940)',
    description:
      "The titan of electromechanical cryptanalysis and founder of modern theoretical computer science. At Bletchley Park's Hut 8 during World War II, Turing devised the Bombe machine to systematically break the German Enigma cipher, saving millions of lives and laying the foundation for modern computing.",
    historicalSignificance:
      'Stationed at Bletchley Park, Turing applied rigorous mathematical logic, group theory, and electromechanical automation to crack the German naval Enigma. His design of the British Bombe machine tested thousands of rotor possibilities concurrently using known-plaintext "cribs", fundamentally transforming wartime intelligence and the birth of the computer age.',
    coreBreakthrough:
      'Electromechanical Crib Matching & The Bombe: Automating the deduction of rotor wirings and daily settings by eliminating electrical contradictions across simultaneous virtual Enigma paths.',
    keyContributions: [
      'Designed the British Bombe electromechanical cryptanalysis machine',
      'Cracked the German Naval Enigma (M3 & M4) at Bletchley Park Hut 8',
      'Invented the Turing Machine, defining the mathematical foundation of computation',
      'Pioneered automated cryptanalysis using known-plaintext "cribs"',
    ],
    associatedWing: 'Historical Systems Wing',
    plaqueSummary:
      'Titan of Wartime Cryptanalysis • Breaker of Enigma & Father of Computer Science',
    interactiveDemoType: 'turing-bombe',
  },
  {
    id: 'statue-shannon',
    name: 'Claude Shannon',
    lifespan: '1916–2001',
    title: 'The Architect of Mathematical Cryptography',
    landmarkPaper: 'Communication Theory of Secrecy Systems (1949)',
    description:
      'The architect of mathematical cryptography. His 1949 landmark paper, Communication Theory of Secrecy Systems, established the rigorous mathematical foundation of cryptography, defined information theory, and proved the absolute secrecy of the one-time pad.',
    historicalSignificance:
      'Working at Bell Labs and advising during World War II on secure wartime communications, Shannon revolutionized computer science and telecommunications. He formalized the concept of entropy H(X) as the measure of information uncertainty, and proved that unconditional secrecy requires key entropy at least equal to message entropy.',
    coreBreakthrough:
      'Mathematical Proof of Perfect Secrecy: H(M|C) = H(M), proving that the Vernam One-Time Pad is impenetrable to infinite computing power if the key is truly random, never reused, and as long as the plaintext.',
    keyContributions: [
      'Established Information Theory and mathematical secrecy',
      'Proved unconditional mathematical security of the One-Time Pad',
      'Defined entropy, redundancy, and equivocation in cipher design',
      'Introduced the core principles of Confusion and Diffusion',
    ],
    associatedWing: 'Historical Systems Wing',
    plaqueSummary:
      'Architect of Mathematical Cryptography • Founder of Information Theory',
    interactiveDemoType: 'information-entropy',
  },
  {
    id: 'statue-diffie-hellman',
    name: 'Whitfield Diffie & Martin Hellman',
    lifespan: 'Diffie (1944– ) & Hellman (1945– ) [with Ralph Merkle (1952– )]',
    title: 'Pioneers of Public-Key Cryptography',
    landmarkPaper: 'New Directions in Cryptography (1976)',
    description:
      'Their 1976 paper, New Directions in Cryptography, introduced public-key cryptography and the Diffie–Hellman key exchange. They solved the ancient "key distribution problem"—allowing two parties to establish a shared secret over an insecure channel without meeting beforehand. (Ralph Merkle is often recognized alongside them for independently conceptualizing public-key agreements via Merkle’s Puzzles).',
    historicalSignificance:
      'For millennia, secure communication required pre-sharing secret keys in person or via trusted couriers. Diffie, Hellman, and Merkle broke this paradigm using one-way trapdoor mathematical functions, creating the bedrock for modern internet encryption, TLS/HTTPS, and e-commerce.',
    coreBreakthrough:
      'Asymmetric Key Exchange: Using modular exponentiation (g^a mod p and g^b mod p) to calculate a shared secret g^(ab) mod p over an eavesdropped public network without exposing private keys.',
    keyContributions: [
      'Invented Public-Key (Asymmetric) Cryptography',
      'Devised the Diffie-Hellman Key Exchange algorithm',
      'Solved the millennia-old Key Distribution Problem',
      "Merkle's Puzzles: Earliest independent conceptualization of public-key exchange",
    ],
    associatedWing: 'Modern Cryptography Wing',
    plaqueSummary:
      "Pioneers of Public-Key Cryptography • Diffie-Hellman Key Exchange & Merkle's Puzzles",
    interactiveDemoType: 'key-exchange',
  },
];

const ROUTE_SAFE_PATTERN = /^[a-z0-9-]+$/;

export function getExhibitById(id: string): ExhibitCatalogEntry | undefined {
  return EXHIBIT_CATALOG.find((item) => item.id === id);
}

export function getExhibitBySlug(slug: string): ExhibitCatalogEntry | undefined {
  return EXHIBIT_CATALOG.find((item) => item.slug === slug);
}

export function getRelatedExhibits(entry: ExhibitCatalogEntry): ExhibitCatalogEntry[] {
  return entry.relatedExhibits
    .map((relId) => EXHIBIT_CATALOG.find((candidate) => candidate.id === relId))
    .filter((candidate): candidate is ExhibitCatalogEntry => Boolean(candidate));
}

interface CatalogContentGap {
  id: string;
  name: string;
  missingReferences: boolean;
  missingLearningObjectives: boolean;
}

export function getCatalogContentGaps(
  entries: ExhibitCatalogEntry[] = EXHIBIT_CATALOG
): CatalogContentGap[] {
  return entries
    .map((entry) => ({
      id: entry.id,
      name: entry.name,
      missingReferences: entry.references.length === 0,
      missingLearningObjectives: entry.learningObjectives.length === 0,
    }))
    .filter((gap) => gap.missingReferences || gap.missingLearningObjectives);
}

interface CatalogValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateExhibitCatalog(
  entries: ExhibitCatalogEntry[] = EXHIBIT_CATALOG
): CatalogValidationResult {
  const errors: string[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();

  for (const entry of entries) {
    if (!entry.id || !ROUTE_SAFE_PATTERN.test(entry.id)) {
      errors.push(`Invalid exhibit ID "${entry.id}"`);
    }
    if (!entry.slug || !ROUTE_SAFE_PATTERN.test(entry.slug)) {
      errors.push(`Invalid exhibit slug "${entry.slug}"`);
    }
    if (ids.has(entry.id)) {
      errors.push(`Duplicate exhibit ID "${entry.id}"`);
    }
    if (slugs.has(entry.slug)) {
      errors.push(`Duplicate exhibit slug "${entry.slug}"`);
    }
    ids.add(entry.id);
    slugs.add(entry.slug);

    if (!entry.name.trim() || !entry.summary.trim() || !entry.category) {
      errors.push(`Exhibit "${entry.id}" is missing required title, summary, or category`);
    }
    if (entry.educationalOnly !== true) {
      errors.push(`Exhibit "${entry.id}" must mark educationalOnly: true`);
    }
    if (entry.threeDRoute !== `/3d?exhibit=${entry.slug}`) {
      errors.push(`Exhibit "${entry.id}" has unexpected threeDRoute "${entry.threeDRoute}"`);
    }
    if (!entry.endpoint?.encrypt?.trim() || !entry.endpoint?.decrypt?.trim()) {
      errors.push(`Exhibit "${entry.id}" is missing encrypt/decrypt endpoint paths`);
    }
    if (!WING_CATALOG.some((w) => w.name === entry.wing)) {
      errors.push(`Exhibit "${entry.id}" references unknown wing "${entry.wing}"`);
    }
    if (entry.contentStatus === 'sourced' && entry.references.length === 0) {
      errors.push(`Sourced exhibit "${entry.id}" must include at least one reference`);
    }

    for (const ref of entry.references) {
      try {
        const parsed = new URL(ref.url);
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
          errors.push(`Invalid reference URL protocol for "${entry.id}": ${ref.url}`);
        }
      } catch {
        errors.push(`Invalid reference URL for "${entry.id}": ${ref.url}`);
      }
    }
  }

  for (const entry of entries) {
    for (const relId of entry.relatedExhibits) {
      if (relId === entry.id) {
        errors.push(`Exhibit "${entry.id}" cannot reference itself in relatedExhibits`);
      } else if (!ids.has(relId)) {
        errors.push(`Unknown related exhibit ID "${relId}" referenced by "${entry.id}"`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
