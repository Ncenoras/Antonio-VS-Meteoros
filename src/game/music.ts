export type MusicTrack = 'menu' | 'gameplay' | 'boss';

const NOTE_FREQ: Record<string, number> = {
  A1: 55.0,
  Bb1: 58.27,
  B1: 61.74,
  C2: 65.41,
  Cs2: 69.3,
  D2: 73.42,
  Eb2: 77.78,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  Cs3: 138.59,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  Bb5: 932.33,
  C6: 1046.5,
  Cs6: 1108.73,
  D6: 1174.66,
  Eb6: 1244.51,
  E6: 1318.51,
};

interface LeadNote {
  step: number;
  note: string;
  durSteps: number;
  harmony?: string;
}

// ============================================================================
// MENU (92 BPM) - Cosmic synth & bell leitmotif with 4 evolving sections
// ============================================================================
const MENU_PADS: Array<{ step: number; notes: string[]; durSteps: number }> = [
  { step: 0, notes: ['D3', 'A3', 'E4', 'F4'], durSteps: 16 },
  { step: 16, notes: ['Bb2', 'F3', 'A3', 'D4'], durSteps: 16 },
  { step: 32, notes: ['G2', 'D3', 'Bb3', 'F4'], durSteps: 16 },
  { step: 48, notes: ['A2', 'E3', 'G3', 'D4'], durSteps: 8 },
  { step: 56, notes: ['A2', 'E3', 'G3', 'Cs4'], durSteps: 8 },
];

const MENU_BASS: Array<string | null> = [
  'D2', null, null, null, null, null, 'A2', null,
  'D2', null, null, null, null, null, null, null,
  'Bb1', null, null, null, null, null, 'F2', null,
  'Bb1', null, null, null, null, null, null, null,
  'G2', null, null, null, null, null, 'D3', null,
  'G2', null, null, null, null, null, null, null,
  'A1', null, null, null, null, null, 'E2', null,
  'A1', null, null, null, null, null, null, null,
];

const MENU_ARP_A: Array<string | null> = [
  'D5', null, 'F5', null, 'A5', null, 'E6', null,
  'A5', null, 'F5', null, 'D5', null, 'A4', null,
  'Bb4', null, 'D5', null, 'F5', null, 'A5', null,
  'F5', null, 'D5', null, 'Bb4', null, 'F4', null,
  'G4', null, 'Bb4', null, 'D5', null, 'A5', null,
  'D5', null, 'Bb4', null, 'G4', null, 'D5', null,
  'A4', null, 'D5', null, 'E5', null, 'G5', null,
  'Cs5', null, 'E5', null, 'A5', null, null, null,
];

const MENU_ARP_B: Array<string | null> = [
  'A5', null, 'E6', null, 'F5', null, 'D5', null,
  'E5', null, 'A5', null, 'F5', null, 'D5', null,
  'A5', null, 'F5', null, 'D5', null, 'Bb4', null,
  'D5', null, 'F5', null, 'A5', null, 'D6', null,
  'Bb5', null, 'F5', null, 'D5', null, 'Bb4', null,
  'D5', null, 'G5', null, 'A5', null, 'D5', null,
  'G5', null, 'E5', null, 'D5', null, 'A4', null,
  'E5', null, 'Cs5', null, 'A4', null, 'E5', null,
];

// All Menu lead phrases strictly lock onto 8th-note steps (even indices) aligned with bass & arps
const MENU_LEADS: LeadNote[][] = [
  [
    { step: 0, note: 'D5', durSteps: 6 },
    { step: 6, note: 'F5', durSteps: 2 },
    { step: 8, note: 'A5', durSteps: 8 },
    { step: 16, note: 'G5', durSteps: 6 },
    { step: 22, note: 'F5', durSteps: 2 },
    { step: 24, note: 'D5', durSteps: 8 },
    { step: 32, note: 'Bb4', durSteps: 6 },
    { step: 38, note: 'D5', durSteps: 2 },
    { step: 40, note: 'F5', durSteps: 8 },
    { step: 48, note: 'E5', durSteps: 8 },
    { step: 56, note: 'Cs5', durSteps: 6 },
  ],
  [
    { step: 0, note: 'A5', durSteps: 6 },
    { step: 6, note: 'C6', durSteps: 2 },
    { step: 8, note: 'D6', durSteps: 8 },
    { step: 16, note: 'A5', durSteps: 6 },
    { step: 22, note: 'G5', durSteps: 2 },
    { step: 24, note: 'F5', durSteps: 8 },
    { step: 32, note: 'G5', durSteps: 6 },
    { step: 38, note: 'F5', durSteps: 2 },
    { step: 40, note: 'D5', durSteps: 8 },
    { step: 48, note: 'E5', durSteps: 8 },
    { step: 56, note: 'A4', durSteps: 6 },
  ],
  [
    { step: 0, note: 'F5', durSteps: 6, harmony: 'D5' },
    { step: 6, note: 'A5', durSteps: 2 },
    { step: 8, note: 'C6', durSteps: 8, harmony: 'A5' },
    { step: 16, note: 'Bb5', durSteps: 6 },
    { step: 22, note: 'A5', durSteps: 2 },
    { step: 24, note: 'F5', durSteps: 8 },
    { step: 32, note: 'D5', durSteps: 6, harmony: 'Bb4' },
    { step: 38, note: 'F5', durSteps: 2 },
    { step: 40, note: 'A5', durSteps: 8 },
    { step: 48, note: 'G5', durSteps: 6 },
    { step: 54, note: 'E5', durSteps: 2 },
    { step: 56, note: 'Cs5', durSteps: 6 },
  ],
  [
    { step: 0, note: 'E5', durSteps: 6 },
    { step: 6, note: 'D5', durSteps: 2 },
    { step: 8, note: 'A4', durSteps: 8 },
    { step: 16, note: 'F5', durSteps: 6, harmony: 'D5' },
    { step: 22, note: 'E5', durSteps: 2 },
    { step: 24, note: 'D5', durSteps: 8 },
    { step: 32, note: 'G5', durSteps: 6, harmony: 'D5' },
    { step: 38, note: 'A5', durSteps: 2 },
    { step: 40, note: 'Bb5', durSteps: 8 },
    { step: 48, note: 'A5', durSteps: 6 },
    { step: 54, note: 'E5', durSteps: 2 },
    { step: 56, note: 'D5', durSteps: 6 },
  ],
];

// ============================================================================
// GAMEPLAY (128 BPM) - Driving cosmic arcade pulse with 4 evolving sections
// ============================================================================
const GAME_BASS: Array<string | null> = [
  'D2', null, 'D3', null, 'D2', null, 'D3', null,
  'D2', null, 'D3', null, 'D2', null, 'F2', null,
  'Bb1', null, 'Bb2', null, 'Bb1', null, 'Bb2', null,
  'Bb1', null, 'Bb2', null, 'Bb1', null, 'C2', null,
  'C2', null, 'C3', null, 'C2', null, 'C3', null,
  'C2', null, 'C3', null, 'C2', null, 'G2', null,
  'A1', null, 'A2', null, 'A1', null, 'A2', null,
  'A1', null, 'A2', null, 'Cs2', null, 'E2', null,
];

const GAME_ARP_A: Array<string | null> = [
  'D4', 'F4', 'A4', 'F4', 'D4', 'F4', 'A4', 'D5',
  'D4', 'F4', 'A4', 'F4', 'D4', 'F4', 'A4', 'F4',
  'Bb3', 'D4', 'F4', 'D4', 'Bb3', 'D4', 'F4', 'Bb4',
  'Bb3', 'D4', 'F4', 'D4', 'Bb3', 'D4', 'F4', 'D4',
  'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5',
  'C4', 'E4', 'G4', 'E4', 'C4', 'E4', 'G4', 'E4',
  'A3', 'Cs4', 'E4', 'Cs4', 'A3', 'E4', 'A4', 'E4',
  'A3', 'Cs4', 'E4', 'G4', 'A4', 'E4', 'Cs4', 'A3',
];

const GAME_ARP_B: Array<string | null> = [
  'A4', 'F4', 'D5', 'A4', 'F4', 'D4', 'A4', 'E5',
  'D5', 'A4', 'F4', 'D4', 'F4', 'A4', 'D5', 'A4',
  'F4', 'D4', 'Bb4', 'F4', 'D4', 'Bb3', 'F4', 'C5',
  'Bb4', 'F4', 'D4', 'F4', 'Bb4', 'F4', 'D4', 'Bb3',
  'G4', 'E4', 'C5', 'G4', 'E4', 'C4', 'G4', 'D5',
  'C5', 'G4', 'E4', 'C4', 'E4', 'G4', 'C5', 'G4',
  'E4', 'Cs4', 'A4', 'E4', 'Cs4', 'A4', 'Cs5', 'A4',
  'E5', 'Cs5', 'A4', 'E4', 'G4', 'E4', 'Cs4', 'A3',
];

const GAME_LEADS: LeadNote[][] = [
  [
    { step: 0, note: 'D5', durSteps: 4 },
    { step: 4, note: 'F5', durSteps: 2 },
    { step: 6, note: 'A5', durSteps: 4 },
    { step: 10, note: 'G5', durSteps: 2 },
    { step: 12, note: 'F5', durSteps: 4 },
    { step: 16, note: 'Bb5', durSteps: 4 },
    { step: 20, note: 'A5', durSteps: 4 },
    { step: 24, note: 'F5', durSteps: 4 },
    { step: 28, note: 'D5', durSteps: 4 },
    { step: 32, note: 'C5', durSteps: 4 },
    { step: 36, note: 'E5', durSteps: 2 },
    { step: 38, note: 'G5', durSteps: 4 },
    { step: 42, note: 'F5', durSteps: 2 },
    { step: 44, note: 'E5', durSteps: 4 },
    { step: 48, note: 'A4', durSteps: 6 },
    { step: 54, note: 'Cs5', durSteps: 4 },
    { step: 58, note: 'E5', durSteps: 6 },
  ],
  [
    { step: 0, note: 'D6', durSteps: 4 },
    { step: 4, note: 'C6', durSteps: 2 },
    { step: 6, note: 'A5', durSteps: 4 },
    { step: 10, note: 'G5', durSteps: 2 },
    { step: 12, note: 'A5', durSteps: 4 },
    { step: 16, note: 'Bb5', durSteps: 4 },
    { step: 20, note: 'D6', durSteps: 4 },
    { step: 24, note: 'C6', durSteps: 4 },
    { step: 28, note: 'Bb5', durSteps: 4 },
    { step: 32, note: 'G5', durSteps: 4 },
    { step: 36, note: 'E5', durSteps: 4 },
    { step: 40, note: 'C5', durSteps: 4 },
    { step: 44, note: 'E5', durSteps: 4 },
    { step: 48, note: 'A5', durSteps: 6 },
    { step: 54, note: 'G5', durSteps: 4 },
    { step: 58, note: 'E5', durSteps: 6 },
  ],
  [
    { step: 0, note: 'A5', durSteps: 4, harmony: 'F5' },
    { step: 4, note: 'F5', durSteps: 2 },
    { step: 6, note: 'D5', durSteps: 4 },
    { step: 10, note: 'A5', durSteps: 2, harmony: 'F5' },
    { step: 12, note: 'G5', durSteps: 4 },
    { step: 16, note: 'F5', durSteps: 4, harmony: 'D5' },
    { step: 20, note: 'D5', durSteps: 4 },
    { step: 24, note: 'Bb4', durSteps: 4 },
    { step: 28, note: 'F5', durSteps: 4 },
    { step: 32, note: 'E5', durSteps: 4, harmony: 'C5' },
    { step: 36, note: 'G5', durSteps: 2 },
    { step: 38, note: 'C6', durSteps: 4, harmony: 'G5' },
    { step: 42, note: 'Bb5', durSteps: 2 },
    { step: 44, note: 'A5', durSteps: 4 },
    { step: 48, note: 'E5', durSteps: 4, harmony: 'Cs5' },
    { step: 52, note: 'Cs5', durSteps: 4 },
    { step: 56, note: 'A4', durSteps: 4 },
    { step: 60, note: 'E5', durSteps: 4 },
  ],
  [
    { step: 0, note: 'F5', durSteps: 4, harmony: 'D5' },
    { step: 4, note: 'E5', durSteps: 4 },
    { step: 8, note: 'D5', durSteps: 4 },
    { step: 12, note: 'A5', durSteps: 4, harmony: 'F5' },
    { step: 16, note: 'Bb5', durSteps: 4, harmony: 'F5' },
    { step: 20, note: 'A5', durSteps: 4 },
    { step: 24, note: 'G5', durSteps: 4 },
    { step: 28, note: 'F5', durSteps: 4 },
    { step: 32, note: 'G5', durSteps: 4, harmony: 'E5' },
    { step: 36, note: 'A5', durSteps: 4 },
    { step: 40, note: 'Bb5', durSteps: 4, harmony: 'G5' },
    { step: 44, note: 'C6', durSteps: 4, harmony: 'G5' },
    { step: 48, note: 'A5', durSteps: 4, harmony: 'E5' },
    { step: 52, note: 'G5', durSteps: 4 },
    { step: 56, note: 'E5', durSteps: 4 },
    { step: 60, note: 'Cs5', durSteps: 4 },
  ],
];

// ============================================================================
// BOSS (148 BPM) - Intense Phrygian / harmonic-minor showdown with 4 sections
// ============================================================================
const BOSS_BASS_A: Array<string | null> = [
  'D2', 'D2', 'D3', 'D2', 'D2', 'D2', 'D3', 'D2',
  'D2', 'D2', 'D3', 'D2', 'F2', null, 'E2', null,
  'Eb2', 'Eb2', 'Eb3', 'Eb2', 'Eb2', 'Eb2', 'Eb3', 'Eb2',
  'Eb2', 'Eb2', 'Eb3', 'Eb2', 'G2', null, 'F2', null,
  'G2', 'G2', 'G3', 'G2', 'G2', 'G2', 'G3', 'G2',
  'Bb2', 'Bb2', 'Bb1', 'Bb2', 'G2', null, 'F2', null,
  'A1', 'A1', 'A2', 'A1', 'A1', 'A1', 'A2', 'A1',
  'Cs2', 'Cs2', 'E2', 'E2', 'G2', 'A2', 'Cs3', null,
];

const BOSS_BASS_B: Array<string | null> = [
  'D2', 'D3', 'D2', 'D3', 'D2', 'F2', 'D3', 'D2',
  'D2', 'D3', 'A2', 'D3', 'F2', 'E2', 'Eb2', 'D2',
  'Eb2', 'Eb3', 'Eb2', 'Eb3', 'Eb2', 'G2', 'Eb3', 'Eb2',
  'Eb2', 'Eb3', 'Bb2', 'Eb3', 'G2', 'F2', 'Eb2', 'D2',
  'G2', 'G3', 'G2', 'G3', 'G2', 'Bb2', 'G3', 'G2',
  'Bb1', 'Bb2', 'D3', 'Bb2', 'G2', 'F2', 'Eb2', 'D2',
  'A1', 'A2', 'E2', 'A2', 'A1', 'Cs2', 'E2', 'A2',
  'Cs2', 'E2', 'G2', 'A2', 'Cs3', 'A2', 'G2', 'E2',
];

const BOSS_ARP_A: Array<string | null> = [
  'D5', 'Eb5', 'A5', 'Eb5', 'D5', 'F5', 'A5', 'F5',
  'D5', 'Eb5', 'A5', 'Eb5', 'D5', 'A5', 'D6', 'A5',
  'Eb5', 'G5', 'Bb5', 'G5', 'Eb5', 'G5', 'Bb5', 'G5',
  'Eb5', 'G5', 'Bb5', 'Eb6', 'Eb5', 'Bb5', 'G5', 'Eb5',
  'G4', 'Bb4', 'D5', 'Bb4', 'G4', 'Bb4', 'D5', 'G5',
  'Bb4', 'D5', 'F5', 'D5', 'G4', 'Bb4', 'D5', 'Bb4',
  'A4', 'Cs5', 'E5', 'Cs5', 'A4', 'E5', 'G5', 'E5',
  'A4', 'Cs5', 'E5', 'G5', 'A5', 'G5', 'E5', 'Cs5',
];

const BOSS_ARP_B: Array<string | null> = [
  'A5', 'F5', 'Eb5', 'D5', 'A5', 'D6', 'A5', 'F5',
  'D6', 'A5', 'F5', 'Eb5', 'D5', 'Eb5', 'F5', 'A5',
  'Bb5', 'G5', 'Eb5', 'Bb4', 'G5', 'Bb5', 'Eb6', 'Bb5',
  'Eb6', 'Bb5', 'G5', 'Eb5', 'G5', 'Bb5', 'G5', 'Eb5',
  'D5', 'Bb4', 'G4', 'D5', 'G5', 'D5', 'Bb4', 'G4',
  'F5', 'D5', 'Bb4', 'F5', 'D5', 'Bb4', 'G4', 'Bb4',
  'E5', 'Cs5', 'A4', 'E5', 'A5', 'E5', 'Cs5', 'A4',
  'Cs6', 'A5', 'G5', 'E5', 'Cs5', 'E5', 'G5', 'A5',
];

const BOSS_LEADS: LeadNote[][] = [
  [
    { step: 0, note: 'D5', durSteps: 2 },
    { step: 2, note: 'Eb5', durSteps: 2 },
    { step: 4, note: 'F5', durSteps: 2 },
    { step: 6, note: 'A5', durSteps: 4 },
    { step: 10, note: 'G5', durSteps: 2 },
    { step: 12, note: 'F5', durSteps: 4 },
    { step: 16, note: 'Eb5', durSteps: 4 },
    { step: 20, note: 'G5', durSteps: 4 },
    { step: 24, note: 'Bb5', durSteps: 4 },
    { step: 28, note: 'A5', durSteps: 4 },
    { step: 32, note: 'G5', durSteps: 4 },
    { step: 36, note: 'Bb5', durSteps: 2 },
    { step: 38, note: 'D6', durSteps: 4 },
    { step: 42, note: 'C6', durSteps: 2 },
    { step: 44, note: 'Bb5', durSteps: 4 },
    { step: 48, note: 'A5', durSteps: 6 },
    { step: 54, note: 'G5', durSteps: 4 },
    { step: 58, note: 'E5', durSteps: 6 },
  ],
  [
    { step: 0, note: 'D6', durSteps: 4 },
    { step: 4, note: 'A5', durSteps: 2 },
    { step: 6, note: 'F5', durSteps: 2 },
    { step: 8, note: 'D5', durSteps: 4 },
    { step: 12, note: 'F5', durSteps: 4 },
    { step: 16, note: 'Eb5', durSteps: 4 },
    { step: 20, note: 'G5', durSteps: 2 },
    { step: 22, note: 'Bb5', durSteps: 4 },
    { step: 26, note: 'A5', durSteps: 2 },
    { step: 28, note: 'G5', durSteps: 4 },
    { step: 32, note: 'D6', durSteps: 4 },
    { step: 36, note: 'Bb5', durSteps: 4 },
    { step: 40, note: 'G5', durSteps: 4 },
    { step: 44, note: 'F5', durSteps: 4 },
    { step: 48, note: 'E5', durSteps: 4 },
    { step: 52, note: 'A5', durSteps: 4 },
    { step: 56, note: 'Cs6', durSteps: 6 },
  ],
  [
    { step: 0, note: 'A5', durSteps: 2, harmony: 'D5' },
    { step: 2, note: 'Bb5', durSteps: 2 },
    { step: 4, note: 'A5', durSteps: 2 },
    { step: 6, note: 'G5', durSteps: 4 },
    { step: 10, note: 'F5', durSteps: 2 },
    { step: 12, note: 'Eb5', durSteps: 4 },
    { step: 16, note: 'G5', durSteps: 4, harmony: 'Eb5' },
    { step: 20, note: 'Bb5', durSteps: 2 },
    { step: 22, note: 'Eb6', durSteps: 4, harmony: 'Bb5' },
    { step: 26, note: 'D6', durSteps: 2 },
    { step: 28, note: 'Bb5', durSteps: 4 },
    { step: 32, note: 'G5', durSteps: 4, harmony: 'D5' },
    { step: 36, note: 'F5', durSteps: 2 },
    { step: 38, note: 'Eb5', durSteps: 4 },
    { step: 42, note: 'D5', durSteps: 2 },
    { step: 44, note: 'Bb4', durSteps: 4 },
    { step: 48, note: 'A4', durSteps: 2 },
    { step: 50, note: 'Cs5', durSteps: 4 },
    { step: 54, note: 'E5', durSteps: 4, harmony: 'A4' },
    { step: 58, note: 'A5', durSteps: 6, harmony: 'E5' },
  ],
  [
    { step: 0, note: 'D5', durSteps: 4, harmony: 'A4' },
    { step: 4, note: 'F5', durSteps: 4 },
    { step: 8, note: 'A5', durSteps: 4, harmony: 'D5' },
    { step: 12, note: 'D6', durSteps: 4, harmony: 'A5' },
    { step: 16, note: 'Eb6', durSteps: 4, harmony: 'Bb5' },
    { step: 20, note: 'D6', durSteps: 4 },
    { step: 24, note: 'Bb5', durSteps: 4 },
    { step: 28, note: 'G5', durSteps: 4 },
    { step: 32, note: 'Bb5', durSteps: 4, harmony: 'G5' },
    { step: 36, note: 'C6', durSteps: 4 },
    { step: 40, note: 'D6', durSteps: 4, harmony: 'Bb5' },
    { step: 44, note: 'Eb6', durSteps: 4, harmony: 'G5' },
    { step: 48, note: 'Cs6', durSteps: 4, harmony: 'A5' },
    { step: 52, note: 'A5', durSteps: 4 },
    { step: 56, note: 'G5', durSteps: 4 },
    { step: 60, note: 'E5', durSteps: 4 },
  ],
];

export class MusicDirector {
  private ctx: AudioContext | null = null;
  private busInput: BiquadFilterNode | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayWet: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private activeTrack: MusicTrack | 'none' = 'none';
  private desiredTrack: MusicTrack | 'none' = 'none';
  private volumeScale = 0;

  private schedulerId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;
  private loopCount = 0;
  private documentHidden = false;

  constructor() {
    if (typeof document !== 'undefined') {
      this.documentHidden = document.hidden;
      document.addEventListener('visibilitychange', () => {
        this.documentHidden = document.hidden;
        if (this.documentHidden) {
          this.stopScheduler();
        } else if (
          this.ctx &&
          this.ctx.state === 'running' &&
          this.desiredTrack !== 'none' &&
          this.volumeScale > 0.001
        ) {
          this.nextStepTime = this.ctx.currentTime + 0.05;
          this.startScheduler();
        }
      });
    }
  }

  private ensureBus(ctx: AudioContext): void {
    if (this.ctx === ctx && this.busInput && this.masterGain) return;

    this.ctx = ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

    const busFilter = ctx.createBiquadFilter();
    busFilter.type = 'lowpass';
    busFilter.frequency.setValueAtTime(16000, ctx.currentTime);
    busFilter.Q.setValueAtTime(0.7, ctx.currentTime);

    // Subtle cosmic stereo-like echo send (fed ONLY by lead & bells, never bass/pads/drums)
    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.326, ctx.currentTime);

    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(2000, ctx.currentTime);

    const delayFeedback = ctx.createGain();
    delayFeedback.gain.setValueAtTime(0.16, ctx.currentTime);

    const delayWet = ctx.createGain();
    delayWet.gain.setValueAtTime(0.16, ctx.currentTime);

    busFilter.connect(masterGain);
    delay.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delay);
    delayFilter.connect(delayWet);
    delayWet.connect(busFilter);

    masterGain.connect(ctx.destination);

    this.busInput = busFilter;
    this.masterGain = masterGain;
    this.delayNode = delay;
    this.delayWet = delayWet;

    // Pre-build 0.25s noise buffer for percussion hits
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  public sync(
    ctx: AudioContext | null,
    scale: number,
    track: MusicTrack | 'none',
    ducked: boolean
  ): void {
    this.volumeScale = scale;
    this.desiredTrack = track;

    if (!ctx || ctx.state !== 'running') {
      return;
    }

    this.ensureBus(ctx);
    const now = ctx.currentTime;

    if (this.masterGain && this.busInput) {
      const targetGain =
        track === 'none' || scale <= 0.001
          ? 0.0001
          : scale * (ducked ? 0.34 : 1.0);
      const gainTau = track === 'none' ? 0.065 : 0.13;
      this.masterGain.gain.setTargetAtTime(targetGain, now, gainTau);

      const targetCutoff = ducked ? 820 : track === 'menu' ? 7500 : 15000;
      this.busInput.frequency.setTargetAtTime(targetCutoff, now, 0.14);
    }

    if (this.delayNode && this.delayWet) {
      const bpm = track === 'boss' ? 148 : track === 'gameplay' ? 128 : 92;
      // Beat-synced 8th-note delay (quarter-note on menu for cleaner bell tails)
      const delaySec = track === 'menu' ? 60 / bpm : 60 / bpm / 2;
      this.delayNode.delayTime.setTargetAtTime(delaySec, now, 0.08);
      this.delayWet.gain.setTargetAtTime(
        track === 'menu' ? 0.18 : track === 'gameplay' ? 0.14 : 0.11,
        now,
        0.12
      );
    }

    if (track === 'none' || scale <= 0.001) {
      this.activeTrack = track;
      this.stopScheduler();
      return;
    }

    if (track !== this.activeTrack) {
      this.activeTrack = track;
      this.currentStep = 0;
      this.loopCount = 0;
      this.nextStepTime = now + 0.05;
    }

    if (!this.documentHidden && this.schedulerId === null) {
      if (this.nextStepTime < now) {
        this.nextStepTime = now + 0.04;
      }
      this.startScheduler();
    }
  }

  private getStepDurationSec(track: MusicTrack): number {
    const bpm = track === 'boss' ? 148 : track === 'gameplay' ? 128 : 92;
    return 60 / bpm / 4; // 16th-note step
  }

  private startScheduler(): void {
    if (this.schedulerId !== null || typeof window === 'undefined') return;
    this.schedulerId = window.setInterval(() => {
      this.tickScheduler();
    }, 25);
  }

  private stopScheduler(): void {
    if (this.schedulerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  private tickScheduler(): void {
    if (
      !this.ctx ||
      this.ctx.state !== 'running' ||
      this.activeTrack === 'none' ||
      this.volumeScale <= 0.001 ||
      this.documentHidden
    ) {
      return;
    }

    const stepDur = this.getStepDurationSec(this.activeTrack);
    const lookAhead = 0.12;

    // Prevent note bursts if main thread stalled briefly
    if (this.nextStepTime < this.ctx.currentTime - 0.12) {
      this.nextStepTime = this.ctx.currentTime + 0.03;
    }

    while (this.nextStepTime < this.ctx.currentTime + lookAhead) {
      this.scheduleStep(
        this.activeTrack,
        this.currentStep,
        this.loopCount,
        this.nextStepTime,
        stepDur
      );
      this.nextStepTime += stepDur;
      this.currentStep += 1;
      if (this.currentStep >= 64) {
        this.currentStep = 0;
        this.loopCount += 1;
      }
    }
  }

  private scheduleStep(
    track: MusicTrack,
    step: number,
    loop: number,
    time: number,
    stepDur: number
  ): void {
    if (!this.ctx || !this.busInput) return;

    if (track === 'menu') {
      this.scheduleMenuStep(step, loop, time, stepDur);
    } else if (track === 'gameplay') {
      this.scheduleGameplayStep(step, loop, time, stepDur);
    } else {
      this.scheduleBossStep(step, loop, time, stepDur);
    }
  }

  private scheduleMenuStep(
    step: number,
    loop: number,
    time: number,
    stepDur: number
  ): void {
    const section = loop % 4;
    const cycle = Math.floor(loop / 4) % 3;
    const padCutoff = [900, 1080, 1280, 1140][section];

    for (const pad of MENU_PADS) {
      if (pad.step === step) {
        this.playPadChord(pad.notes, time, pad.durSteps * stepDur, 0.032, padCutoff);
      }
    }

    const bassNote = MENU_BASS[step];
    if (bassNote) {
      this.playTone(bassNote, 'sine', time, stepDur * 5.2, 0.085, 360);
    }

    const arpList = loop % 2 === 0 ? MENU_ARP_A : MENU_ARP_B;
    const arpNote = arpList[step];
    if (arpNote) {
      this.playBell(arpNote, time, stepDur * 2.4, 0.035);
    }

    const leadList = MENU_LEADS[section];
    for (const item of leadList) {
      if (item.step === step) {
        this.playLead(
          item.note,
          'triangle',
          time,
          item.durSteps * stepDur,
          0.048,
          2600 + cycle * 220
        );
        if (item.harmony && cycle >= 1) {
          this.playLead(
            item.harmony,
            'sine',
            time,
            item.durSteps * stepDur,
            0.025,
            1900
          );
        }
      }
    }
  }

  private scheduleGameplayStep(
    step: number,
    loop: number,
    time: number,
    stepDur: number
  ): void {
    const section = loop % 4;
    const cycle = Math.floor(loop / 4) % 3;
    const beatStep = step % 16;
    const isBridgeBar = section === 3 && step >= 32 && step < 48;

    // Drums with section variations & turnarounds
    if (isBridgeBar) {
      if (beatStep === 0 || beatStep === 8) {
        this.playKick(time, 0.11);
      }
    } else if (beatStep === 0 || beatStep === 4 || beatStep === 8 || beatStep === 12) {
      this.playKick(time, 0.14);
    } else if ((section === 1 && step === 30) || step === 62) {
      this.playKick(time, 0.095);
    }

    if (!isBridgeBar && (beatStep === 4 || beatStep === 12)) {
      this.playSnare(time, 0.075);
    } else if (
      (section === 1 && (step === 62 || step === 63)) ||
      (section === 3 && (step === 58 || step === 60 || step === 62 || step === 63)) ||
      (section !== 3 && step === 63)
    ) {
      this.playSnare(time, step >= 60 ? 0.062 : 0.045);
    }

    if (step % 2 === 1) {
      const openAccent =
        beatStep === 15 || (section >= 2 && (step === 31 || step === 47));
      this.playHat(time, openAccent ? 0.042 : 0.025, openAccent);
    } else if (cycle >= 1 && section >= 2 && beatStep % 4 === 2) {
      this.playHat(time, 0.015, false);
    }

    // Driving Bass with subtle filter opening across sections
    const bassNote = GAME_BASS[step];
    if (bassNote) {
      const isOctaveHigh = step % 4 === 2;
      const baseCutoff = isOctaveHigh ? 1400 : 720;
      this.playTone(
        bassNote,
        isOctaveHigh ? 'triangle' : 'sawtooth',
        time,
        stepDur * 1.75,
        isOctaveHigh ? 0.07 : 0.065,
        baseCutoff + (section === 2 ? 260 : 0) + cycle * 90
      );
    }

    // Cosmic 16th Arp alternating A/B phrasing
    const arpList = section % 2 === 0 ? GAME_ARP_A : GAME_ARP_B;
    const arpNote = arpList[step];
    if (arpNote) {
      this.playTone(
        arpNote,
        'triangle',
        time,
        stepDur * 0.9,
        section >= 2 ? 0.027 : 0.023,
        2400 + section * 140
      );
    }

    // Heroic Arcade Lead with counter-harmony on peak sections
    const leadList = GAME_LEADS[section];
    for (const item of leadList) {
      if (item.step === step) {
        this.playLead(
          item.note,
          'triangle',
          time,
          item.durSteps * stepDur,
          0.062,
          3400 + cycle * 250
        );
        if (item.harmony && (section >= 2 || cycle >= 1)) {
          this.playLead(
            item.harmony,
            'triangle',
            time,
            item.durSteps * stepDur,
            0.032,
            2400
          );
        }
      }
    }
  }

  private scheduleBossStep(
    step: number,
    loop: number,
    time: number,
    stepDur: number
  ): void {
    const section = loop % 4;
    const cycle = Math.floor(loop / 4) % 3;
    const beatStep = step % 16;
    const isHalfTimeIntroBar = section === 3 && step < 16;

    // Urgent Boss Drums with double-kicks, half-time drop & fills
    if (isHalfTimeIntroBar) {
      if (step === 0 || step === 8) {
        this.playKick(time, 0.18);
      }
      if (step === 8) {
        this.playSnare(time, 0.105);
      }
    } else {
      if (
        beatStep === 0 ||
        beatStep === 4 ||
        beatStep === 6 ||
        beatStep === 8 ||
        beatStep === 12 ||
        (section >= 2 && beatStep === 14)
      ) {
        this.playKick(time, beatStep === 0 || beatStep === 8 ? 0.17 : 0.12);
      }
      if (beatStep === 4 || beatStep === 12) {
        this.playSnare(time, 0.095);
      } else if (
        (section === 1 && (step === 30 || step === 31 || step >= 60)) ||
        (section === 3 && step >= 56) ||
        step >= 60
      ) {
        this.playSnare(time, 0.068);
      }
    }

    if (step % 2 === 0 || beatStep === 15) {
      this.playHat(time, beatStep % 4 === 2 ? 0.036 : 0.02, beatStep === 14);
    }

    // Galloping Boss Bass (alternates into octave-jump gallop on later sections)
    const bassList = section >= 2 ? BOSS_BASS_B : BOSS_BASS_A;
    const bassNote = bassList[step];
    if (bassNote) {
      this.playTone(
        bassNote,
        'sawtooth',
        time,
        stepDur * 0.92,
        0.075,
        (section >= 2 ? 1120 : 920) + cycle * 120
      );
    }

    // Tense Ostinato Arp alternating A/B
    const arpList = section % 2 === 0 ? BOSS_ARP_A : BOSS_ARP_B;
    const arpNote = arpList[step];
    if (arpNote) {
      this.playTone(
        arpNote,
        'square',
        time,
        stepDur * 0.78,
        0.018,
        1750 + section * 150
      );
    }

    // Fierce Boss Motif Lead with dramatic harmonies
    const leadList = BOSS_LEADS[section];
    for (const item of leadList) {
      if (item.step === step) {
        this.playLead(
          item.note,
          'sawtooth',
          time,
          item.durSteps * stepDur,
          0.048,
          2600 + cycle * 220
        );
        if (item.harmony && (section >= 2 || cycle >= 1)) {
          this.playLead(
            item.harmony,
            'triangle',
            time,
            item.durSteps * stepDur,
            0.034,
            2100
          );
        }
      }
    }
  }

  private playTone(
    note: string,
    type: OscillatorType,
    time: number,
    dur: number,
    peak: number,
    cutoff: number
  ): void {
    if (!this.ctx || !this.busInput) return;
    const freq = NOTE_FREQ[note];
    if (!freq) return;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.04, dur));

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.busInput);

    osc.start(time);
    osc.stop(time + Math.max(0.05, dur + 0.02));
  }

  private playBell(
    note: string,
    time: number,
    dur: number,
    peak: number
  ): void {
    if (!this.ctx || !this.busInput) return;
    const freq = NOTE_FREQ[note];
    if (!freq) return;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    overGain.gain.setValueAtTime(0.0001, time);
    overGain.gain.linearRampToValueAtTime(peak * 0.26, time + 0.005);
    overGain.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.55);

    osc.connect(gain);
    overtone.connect(overGain);
    gain.connect(this.busInput);
    overGain.connect(this.busInput);
    if (this.delayNode) {
      gain.connect(this.delayNode);
    }

    osc.start(time);
    overtone.start(time);
    osc.stop(time + dur + 0.02);
    overtone.stop(time + dur * 0.6 + 0.02);
  }

  private playPadChord(
    notes: string[],
    time: number,
    dur: number,
    peakPerVoice: number,
    cutoff = 950
  ): void {
    if (!this.ctx || !this.busInput) return;

    for (const note of notes) {
      const freq = NOTE_FREQ[note];
      if (!freq) continue;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(peakPerVoice, time + Math.min(0.32, dur * 0.24));
      gain.gain.setValueAtTime(peakPerVoice * 0.85, time + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.busInput);

      osc.start(time);
      osc.stop(time + dur + 0.04);
    }
  }

  private playLead(
    note: string,
    type: OscillatorType,
    time: number,
    dur: number,
    peak: number,
    cutoff: number
  ): void {
    if (!this.ctx || !this.busInput) return;
    const freq = NOTE_FREQ[note];
    if (!freq) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = type;
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.004, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, time);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(550, cutoff * 0.45),
      time + dur
    );

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.007);
    gain.gain.setValueAtTime(peak * 0.78, time + dur * 0.68);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.busInput);
    if (this.delayNode) {
      gain.connect(this.delayNode);
    }

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur + 0.03);
    osc2.stop(time + dur + 0.03);
  }

  private playKick(time: number, peak: number): void {
    if (!this.ctx || !this.busInput) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(138, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

    gain.gain.setValueAtTime(peak, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);

    osc.connect(gain);
    gain.connect(this.busInput);

    osc.start(time);
    osc.stop(time + 0.14);
  }

  private playSnare(time: number, peak: number): void {
    if (!this.ctx || !this.busInput || !this.noiseBuffer) return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(1850, time);
    hp.Q.setValueAtTime(0.9, time);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(peak, time);
    nGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.12);

    src.connect(hp);
    hp.connect(nGain);
    nGain.connect(this.busInput);
    src.start(time);
    src.stop(time + 0.13);

    const body = this.ctx.createOscillator();
    const bGain = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, time);
    body.frequency.exponentialRampToValueAtTime(105, time + 0.07);
    bGain.gain.setValueAtTime(peak * 0.65, time);
    bGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.08);
    body.connect(bGain);
    bGain.connect(this.busInput);
    body.start(time);
    body.stop(time + 0.09);
  }

  private playHat(time: number, peak: number, open: boolean): void {
    if (!this.ctx || !this.busInput || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, time);

    const dur = open ? 0.11 : 0.045;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(peak, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.busInput);
    src.start(time);
    src.stop(time + dur + 0.01);
  }
}
