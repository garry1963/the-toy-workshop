import { ToyCollectionDefinition, ToyDefinition } from './types';

export const TOY_COLLECTIONS: ToyCollectionDefinition[] = [
  {
    id: 'classic',
    name: 'Classic Wooden Toys',
    subtitle: 'Timeless workshop heirlooms carved in warm beech and paint.',
    color: '#d97736',
    toyIds: ['train', 'rocking-horse', 'teddy-bear', 'wooden-blocks', 'toy-drum', 'spinning-top'],
    completionBonus: 200,
  },
  {
    id: 'fantasy',
    name: 'Fantasy Toys',
    subtitle: 'Storybook keepsakes from enchanted playroom castles.',
    color: '#8b5cf6',
    toyIds: ['dragon', 'wizard-castle', 'unicorn', 'fairy-house', 'magic-wand', 'treasure-chest'],
    completionBonus: 250,
  },
  {
    id: 'vehicles',
    name: 'Vehicles',
    subtitle: 'Swift racers, rescue rigs, and sky-high wooden flyers.',
    color: '#2f80ed',
    toyIds: ['race-car', 'fire-engine', 'toy-airplane', 'submarine', 'rocket', 'tractor'],
    completionBonus: 250,
  },
  {
    id: 'space',
    name: 'Space Toys',
    subtitle: 'Cosmic explorers crafted for starry bedroom adventures.',
    color: '#0d9488',
    toyIds: ['astronaut', 'moon-rover', 'space-shuttle', 'alien', 'satellite', 'planet-model'],
    completionBonus: 300,
  },
];

export const TOYS: ToyDefinition[] = [
  // Classic Wooden Toys
  {
    id: 'train',
    name: 'Wooden Train',
    collectionId: 'classic',
    description: 'A cheerful red-and-blue pull engine with spinning maple wheels and brass bell.',
    unlockLevel: 1,
    accentColor: '#e84855',
  },
  {
    id: 'rocking-horse',
    name: 'Rocking Horse',
    collectionId: 'classic',
    description: 'Hand-sanded honey oak pony balanced on smooth curved runners.',
    unlockLevel: 2,
    accentColor: '#b9773e',
  },
  {
    id: 'teddy-bear',
    name: 'Teddy Bear',
    collectionId: 'classic',
    description: 'A stitched workshop plush friend sporting a bright blue bowtie.',
    unlockLevel: 3,
    accentColor: '#c78852',
  },
  {
    id: 'wooden-blocks',
    name: 'Wooden Blocks',
    collectionId: 'classic',
    description: 'Painted alphabet and shape cubes stacked into a tidy tower.',
    unlockLevel: 4,
    accentColor: '#2f80ed',
  },
  {
    id: 'toy-drum',
    name: 'Toy Drum',
    collectionId: 'classic',
    description: 'A festive marching drum trimmed with gold lacing and drumsticks.',
    unlockLevel: 5,
    accentColor: '#e84855',
  },
  {
    id: 'spinning-top',
    name: 'Spinning Top',
    collectionId: 'classic',
    description: 'A striped lathe-turned whirligig that hums as it dances across the bench.',
    unlockLevel: 6,
    accentColor: '#f2b705',
  },

  // Fantasy Toys
  {
    id: 'dragon',
    name: 'Pocket Dragon',
    collectionId: 'fantasy',
    description: 'A friendly emerald wyrm with painted felt wings and a warm grin.',
    unlockLevel: 7,
    accentColor: '#27a866',
  },
  {
    id: 'wizard-castle',
    name: 'Wizard Castle',
    collectionId: 'fantasy',
    description: 'Stacked spires capped in cobalt roofs with a tiny fluttering pennant.',
    unlockLevel: 8,
    accentColor: '#8b5cf6',
  },
  {
    id: 'unicorn',
    name: 'Rainbow Unicorn',
    collectionId: 'fantasy',
    description: 'A pearly carousel mare painted with a pastel ribbon mane and golden horn.',
    unlockLevel: 9,
    accentColor: '#ec4899',
  },
  {
    id: 'fairy-house',
    name: 'Fairy House',
    collectionId: 'fantasy',
    description: 'A cozy toadstool cottage with a glowing round window and wooden latch door.',
    unlockLevel: 10,
    accentColor: '#e84855',
  },
  {
    id: 'magic-wand',
    name: 'Magic Wand',
    collectionId: 'fantasy',
    description: 'A polished walnut baton crowned with a golden five-point star.',
    unlockLevel: 11,
    accentColor: '#f2b705',
  },
  {
    id: 'treasure-chest',
    name: 'Treasure Chest',
    collectionId: 'fantasy',
    description: 'A brass-banded oak coffer overflowing with shiny workshop coins.',
    unlockLevel: 12,
    accentColor: '#f97316',
  },

  // Vehicles
  {
    id: 'race-car',
    name: 'Race Car',
    collectionId: 'vehicles',
    description: 'A streamlined red grand-prix flyer painted with a crisp cream stripe.',
    unlockLevel: 13,
    accentColor: '#e84855',
  },
  {
    id: 'fire-engine',
    name: 'Fire Engine',
    collectionId: 'vehicles',
    description: 'A trusty ladder truck finished in glossy enamel with golden fittings.',
    unlockLevel: 14,
    accentColor: '#dc2626',
  },
  {
    id: 'toy-airplane',
    name: 'Wooden Airplane',
    collectionId: 'vehicles',
    description: 'A cheerful biplane with twin painted wings and a spinning beech propeller.',
    unlockLevel: 15,
    accentColor: '#2f80ed',
  },
  {
    id: 'submarine',
    name: 'Toy Submarine',
    collectionId: 'vehicles',
    description: 'A sunny yellow deep-sea explorer complete with portholes and periscope.',
    unlockLevel: 16,
    accentColor: '#f2b705',
  },
  {
    id: 'rocket',
    name: 'Toy Rocket',
    collectionId: 'vehicles',
    description: 'A retro finned starship ready to blast off from the craft shelf.',
    unlockLevel: 17,
    accentColor: '#e84855',
  },
  {
    id: 'tractor',
    name: 'Farm Tractor',
    collectionId: 'vehicles',
    description: 'A chunky green meadow tractor with oversized treaded wooden tyres.',
    unlockLevel: 18,
    accentColor: '#27a866',
  },

  // Space Toys
  {
    id: 'astronaut',
    name: 'Astronaut',
    collectionId: 'space',
    description: 'A brave little moon-walker wearing a shiny visor helmet and backpack.',
    unlockLevel: 19,
    accentColor: '#2f80ed',
  },
  {
    id: 'moon-rover',
    name: 'Moon Rover',
    collectionId: 'space',
    description: 'A six-wheeled lunar buggy sporting a dish antenna and amber lamps.',
    unlockLevel: 20,
    accentColor: '#f97316',
  },
  {
    id: 'space-shuttle',
    name: 'Space Shuttle',
    collectionId: 'space',
    description: 'A delta-wing wooden orbiter trimmed in crisp workshop navy and white.',
    unlockLevel: 21,
    accentColor: '#0d9488',
  },
  {
    id: 'alien',
    name: 'Friendly Alien',
    collectionId: 'space',
    description: 'A joyful teal visitor with bouncy antennae and a bright painted smile.',
    unlockLevel: 22,
    accentColor: '#0d9488',
  },
  {
    id: 'satellite',
    name: 'Orbital Satellite',
    collectionId: 'space',
    description: 'A brass-bodied star watcher unfolding twin indigo solar wings.',
    unlockLevel: 23,
    accentColor: '#8b5cf6',
  },
  {
    id: 'planet-model',
    name: 'Planet Model',
    collectionId: 'space',
    description: 'A hand-painted ringed world mounted on a gleaming brass stand.',
    unlockLevel: 24,
    accentColor: '#f97316',
  },
];

export const TOY_MAP: Record<string, ToyDefinition> = Object.fromEntries(
  TOYS.map((t) => [t.id, t])
);

export function getToyForLevel(levelNumber: number): ToyDefinition {
  const index = (levelNumber - 1) % TOYS.length;
  return TOYS[index];
}
