interface ExhibitSpatialLayout {
  position: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  macroPosition: [number, number, number];
  macroTarget: [number, number, number];
  rotationY: number;
}

interface WingSpatialLayout {
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

interface StatueSpatialLayout {
  position: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  rotationY: number;
  accentColor: number;
  accentHex: string;
}

export const WING_LAYOUTS: Record<string, WingSpatialLayout> = {
  'wing-classical': {
    cameraPosition: [-45, 8, 12],
    cameraTarget: [-45, 1.5, -35],
  },
  'wing-historical': {
    cameraPosition: [0, 8, -10],
    cameraTarget: [0, 1.5, -45],
  },
  'wing-modern': {
    cameraPosition: [45, 8, 12],
    cameraTarget: [45, 1.5, -35],
  },
};

export const EXHIBIT_LAYOUTS: Record<string, ExhibitSpatialLayout> = {
  caesar: {
    position: [-35, 0, -15],
    cameraPosition: [-35, 2.2, -11.5],
    cameraTarget: [-35, 1.6, -15],
    macroPosition: [-35, 2.8, -13.2],
    macroTarget: [-35, 1.6, -15],
    rotationY: 0,
  },
  affine: {
    position: [-55, 0, -15],
    cameraPosition: [-55, 2.2, -11.5],
    cameraTarget: [-55, 1.6, -15],
    macroPosition: [-55, 2.8, -13.2],
    macroTarget: [-55, 1.6, -15],
    rotationY: 0,
  },
  vigenere: {
    position: [-35, 0, -40],
    cameraPosition: [-35, 2.2, -36.5],
    cameraTarget: [-35, 1.6, -40],
    macroPosition: [-35, 2.8, -38.2],
    macroTarget: [-35, 1.6, -40],
    rotationY: 0,
  },
  playfair: {
    position: [-55, 0, -40],
    cameraPosition: [-55, 2.2, -36.5],
    cameraTarget: [-55, 1.6, -40],
    macroPosition: [-55, 2.8, -38.2],
    macroTarget: [-55, 1.6, -40],
    rotationY: 0,
  },
  polybius: {
    position: [-35, 0, -65],
    cameraPosition: [-35, 2.2, -61.5],
    cameraTarget: [-35, 1.6, -65],
    macroPosition: [-35, 2.8, -63.2],
    macroTarget: [-35, 1.6, -65],
    rotationY: 0,
  },
  scytale: {
    position: [-55, 0, -65],
    cameraPosition: [-55, 2.2, -61.5],
    cameraTarget: [-55, 1.6, -65],
    macroPosition: [-55, 2.8, -63.2],
    macroTarget: [-55, 1.6, -65],
    rotationY: 0,
  },
  substitution: {
    position: [-45, 0, -90],
    cameraPosition: [-45, 2.2, -86.5],
    cameraTarget: [-45, 1.6, -90],
    macroPosition: [-45, 2.8, -88.2],
    macroTarget: [-45, 1.6, -90],
    rotationY: 0,
  },
  enigma: {
    position: [-10, 0, -45],
    cameraPosition: [-10, 2.2, -41.5],
    cameraTarget: [-10, 1.6, -45],
    macroPosition: [-10, 2.8, -43.2],
    macroTarget: [-10, 1.6, -45],
    rotationY: 0,
  },
  lorenz: {
    position: [10, 0, -45],
    cameraPosition: [10, 2.2, -41.5],
    cameraTarget: [10, 1.6, -45],
    macroPosition: [10, 2.8, -43.2],
    macroTarget: [10, 1.6, -45],
    rotationY: 0,
  },
  rsa: {
    position: [35, 0, -15],
    cameraPosition: [35, 2.2, -11.5],
    cameraTarget: [35, 1.6, -15],
    macroPosition: [35, 2.8, -13.2],
    macroTarget: [35, 1.6, -15],
    rotationY: 0,
  },
  aes: {
    position: [55, 0, -15],
    cameraPosition: [55, 2.2, -11.5],
    cameraTarget: [55, 1.6, -15],
    macroPosition: [55, 2.8, -13.2],
    macroTarget: [55, 1.6, -15],
    rotationY: 0,
  },
  sha256: {
    position: [45, 0, -45],
    cameraPosition: [45, 2.2, -41.5],
    cameraTarget: [45, 1.6, -45],
    macroPosition: [45, 2.8, -43.2],
    macroTarget: [45, 1.6, -45],
    rotationY: 0,
  },
  'hmac-hash': {
    position: [35, 0, -75],
    cameraPosition: [35, 2.2, -71.5],
    cameraTarget: [35, 1.6, -75],
    macroPosition: [35, 2.8, -73.2],
    macroTarget: [35, 1.6, -75],
    rotationY: 0,
  },
  'diffie-hellman': {
    position: [55, 0, -75],
    cameraPosition: [55, 2.2, -71.5],
    cameraTarget: [55, 1.6, -75],
    macroPosition: [55, 2.8, -73.2],
    macroTarget: [55, 1.6, -75],
    rotationY: 0,
  },
  'rsa-signatures': {
    position: [75, 0, -15],
    cameraPosition: [75, 2.2, -11.5],
    cameraTarget: [75, 1.6, -15],
    macroPosition: [75, 2.8, -13.2],
    macroTarget: [75, 1.6, -15],
    rotationY: 0,
  },
  'zkp-schnorr': {
    position: [75, 0, -45],
    cameraPosition: [75, 2.2, -41.5],
    cameraTarget: [75, 1.6, -45],
    macroPosition: [75, 2.8, -43.2],
    macroTarget: [75, 1.6, -45],
    rotationY: 0,
  },
  'post-quantum-kem': {
    position: [75, 0, -75],
    cameraPosition: [75, 2.2, -71.5],
    cameraTarget: [75, 1.6, -75],
    macroPosition: [75, 2.8, -73.2],
    macroTarget: [75, 1.6, -75],
    rotationY: 0,
  },
  ecc: {
    position: [25, 0, -96],
    cameraPosition: [25, 2.2, -92.5],
    cameraTarget: [25, 1.6, -96],
    macroPosition: [25, 2.8, -94.2],
    macroTarget: [25, 1.6, -96],
    rotationY: 0,
  },
  'otp-chacha20': {
    position: [65, 0, -96],
    cameraPosition: [65, 2.2, -92.5],
    cameraTarget: [65, 1.6, -96],
    macroPosition: [65, 2.8, -94.2],
    macroTarget: [65, 1.6, -96],
    rotationY: 0,
  },
  'shamir-secret-sharing': {
    position: [45, 0, -96],
    cameraPosition: [45, 2.2, -92.5],
    cameraTarget: [45, 1.6, -96],
    macroPosition: [45, 2.8, -94.2],
    macroTarget: [45, 1.6, -96],
    rotationY: 0,
  },
  adfgvx: {
    position: [-10, 0, -75],
    cameraPosition: [-10, 2.2, -71.5],
    cameraTarget: [-10, 1.6, -75],
    macroPosition: [-10, 2.8, -73.2],
    macroTarget: [-10, 1.6, -75],
    rotationY: 0,
  },
  'jefferson-disk': {
    position: [10, 0, -75],
    cameraPosition: [10, 2.2, -71.5],
    cameraTarget: [10, 1.6, -75],
    macroPosition: [10, 2.8, -73.2],
    macroTarget: [10, 1.6, -75],
    rotationY: 0,
  },
  'aes-gcm': {
    position: [25, 0, -118],
    cameraPosition: [25, 2.2, -114.5],
    cameraTarget: [25, 1.6, -118],
    macroPosition: [25, 2.8, -116.2],
    macroTarget: [25, 1.6, -118],
    rotationY: 0,
  },
  'lamport-merkle': {
    position: [45, 0, -118],
    cameraPosition: [45, 2.2, -114.5],
    cameraTarget: [45, 1.6, -118],
    macroPosition: [45, 2.8, -116.2],
    macroTarget: [45, 1.6, -118],
    rotationY: 0,
  },
  hkdf: {
    position: [65, 0, -118],
    cameraPosition: [65, 2.2, -114.5],
    cameraTarget: [65, 1.6, -118],
    macroPosition: [65, 2.8, -116.2],
    macroTarget: [65, 1.6, -118],
    rotationY: 0,
  },
};

export const STATUE_LAYOUTS: Record<string, StatueSpatialLayout> = {
  'statue-alkindi': {
    position: [-9.0, 0, 8.5],
    cameraPosition: [-7.8, 2.4, 12.0],
    cameraTarget: [-9.0, 2.3, 8.5],
    rotationY: 0.35,
    accentColor: 0xd97706,
    accentHex: '#d97706',
  },
  'statue-turing': {
    position: [-3.8, 0, 4.2],
    cameraPosition: [-2.8, 2.4, 7.8],
    cameraTarget: [-3.8, 2.3, 4.2],
    rotationY: 0.15,
    accentColor: 0xf59e0b,
    accentHex: '#f59e0b',
  },
  'statue-shannon': {
    position: [3.8, 0, 4.2],
    cameraPosition: [4.8, 2.4, 7.8],
    cameraTarget: [3.8, 2.3, 4.2],
    rotationY: -0.15,
    accentColor: 0x0284c7,
    accentHex: '#0284c7',
  },
  'statue-diffie-hellman': {
    position: [9.0, 0, 8.5],
    cameraPosition: [10.2, 2.4, 12.0],
    cameraTarget: [9.0, 2.3, 8.5],
    rotationY: -0.35,
    accentColor: 0x9333ea,
    accentHex: '#9333ea',
  },
};
