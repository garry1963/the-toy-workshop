import { Difficulty, GameSettings, PowerUpInventory, ScrewColorId, ScrewColorMeta } from './types';

export const BOARD_WIDTH = 1000;
export const BOARD_HEIGHT = 760;

export const SCREW_COLORS: Record<ScrewColorId, ScrewColorMeta> = {
  red: {
    id: 'red',
    name: 'Coral Red',
    hex: '#e84855',
    light: '#ff8a93',
    dark: '#9e212b',
    rim: '#c8323e',
    caseBg: '#f9d6d9',
    symbol: 'heart',
  },
  blue: {
    id: 'blue',
    name: 'Sky Blue',
    hex: '#2f80ed',
    light: '#7ab6ff',
    dark: '#194a91',
    rim: '#1f64c4',
    caseBg: '#d4e6fd',
    symbol: 'diamond',
  },
  green: {
    id: 'green',
    name: 'Leaf Green',
    hex: '#27a866',
    light: '#6ee0a4',
    dark: '#14623a',
    rim: '#1d8650',
    caseBg: '#d2f2e1',
    symbol: 'club',
  },
  yellow: {
    id: 'yellow',
    name: 'Sun Yellow',
    hex: '#f2b705',
    light: '#ffe175',
    dark: '#9c6e00',
    rim: '#cc9500',
    caseBg: '#fef0c3',
    symbol: 'star',
  },
  purple: {
    id: 'purple',
    name: 'Plum Purple',
    hex: '#8b5cf6',
    light: '#c4a8ff',
    dark: '#4c269c',
    rim: '#6f3fd6',
    caseBg: '#e7ddfe',
    symbol: 'triangle',
  },
  pink: {
    id: 'pink',
    name: 'Berry Pink',
    hex: '#ec4899',
    light: '#f99cc8',
    dark: '#961e59',
    rim: '#c92e7b',
    caseBg: '#fce0ef',
    symbol: 'flower',
  },
  orange: {
    id: 'orange',
    name: 'Tangerine',
    hex: '#f97316',
    light: '#ffb37a',
    dark: '#9c3f02',
    rim: '#d45a06',
    caseBg: '#fde4d0',
    symbol: 'hex',
  },
  teal: {
    id: 'teal',
    name: 'Workshop Teal',
    hex: '#0d9488',
    light: '#5eead4',
    dark: '#09554f',
    rim: '#0a756b',
    caseBg: '#cff2ee',
    symbol: 'drop',
  },
};

export const SCREW_COLOR_LIST: ScrewColorId[] = [
  'red',
  'blue',
  'green',
  'yellow',
  'purple',
  'pink',
  'orange',
  'teal',
];

export const PANEL_PALETTE: { fill: string; stroke: string; name: string }[] = [
  { fill: '#f2726c', stroke: '#b83c36', name: 'Coral' },
  { fill: '#5ba4f5', stroke: '#2c68ad', name: 'Sky' },
  { fill: '#64cc8c', stroke: '#2d8450', name: 'Mint' },
  { fill: '#f7c957', stroke: '#b58414', name: 'Honey' },
  { fill: '#a985f5', stroke: '#623fb3', name: 'Lavender' },
  { fill: '#f287b8', stroke: '#ad4172', name: 'Blossom' },
  { fill: '#f79c5b', stroke: '#b55c20', name: 'Apricot' },
  { fill: '#5cc4bd', stroke: '#247a74', name: 'Seafoam' },
  { fill: '#e8b98a', stroke: '#9c6c3f', name: 'Birch' },
  { fill: '#f3d7a4', stroke: '#a88446', name: 'Maple' },
];

export const DIFFICULTY_REWARDS: Record<Difficulty, number> = {
  Easy: 50,
  Normal: 75,
  Hard: 125,
  'Super Hard': 200,
};

export const POWERUP_COSTS: Record<keyof PowerUpInventory, number> = {
  hint: 25,
  undo: 15,
  extraSlot: 40,
  magnet: 45,
  panelPreview: 30,
};

export const DEFAULT_POWERUPS: PowerUpInventory = {
  hint: 3,
  undo: 5,
  extraSlot: 2,
  magnet: 2,
  panelPreview: 2,
};

export const DEFAULT_SETTINGS: GameSettings = {
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.35,
  sfxVolume: 0.72,
  hapticsEnabled: true,
  animationSpeed: 'normal',
  showSymbolsOnBoard: true,
  glowingScrews: false,
};

export const ANIMATION_SPEED_SCALE = {
  slow: 1.4,
  normal: 1.0,
  fast: 0.6,
};

export const STORAGE_KEY = 'toy_workshop_save_v1';
export const IDB_NAME = 'ToyWorkshopDB';
export const IDB_STORE = 'saves';
