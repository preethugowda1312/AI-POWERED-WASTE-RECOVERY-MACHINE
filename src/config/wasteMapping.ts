import type {
  BinDestination,
  ConfidenceTier,
  WasteCategory,
  WasteClassificationEntry,
} from '../types/waste';

/**
 * Confidence thresholds defined by application specification:
 * - >= 80%: High confidence
 * - 60% - 79%: Moderate confidence
 * - < 60%: Uncertain / Unidentified
 */
export const CONFIDENCE_THRESHOLDS = {
  HIGH: 80,
  MODERATE: 60,
} as const;

export const UNCERTAIN_MESSAGE =
  'Unable to confidently identify this waste. Please try again.';

export const CATEGORY_META: Record<
  WasteCategory,
  {
    label: string;
    shortLabel: string;
    binLabel: string;
    description: string;
  }
> = {
  ORGANIC_WET: {
    label: 'Organic / Wet Waste',
    shortLabel: 'Organic / Wet',
    binLabel: 'WET WASTE BIN',
    description: 'Biodegradable organic, food, and garden waste suitable for composting or anaerobic digestion.',
  },
  RECYCLABLE_DRY: {
    label: 'Recyclable / Dry Waste',
    shortLabel: 'Recyclable / Dry',
    binLabel: 'DRY WASTE BIN',
    description: 'Clean, recoverable dry materials that can be reprocessed into new raw feedstock.',
  },
  NON_RECYCLABLE_DRY: {
    label: 'Non-Recyclable / Dry Waste',
    shortLabel: 'Non-Recyclable / Dry',
    binLabel: 'DRY WASTE BIN',
    description: 'Dry waste that is contaminated, multilayered, or unrecoverable in standard recycling streams.',
  },
  UNCERTAIN: {
    label: 'Uncertain Classification',
    shortLabel: 'Uncertain',
    binLabel: 'RE-SCAN REQUIRED',
    description: UNCERTAIN_MESSAGE,
  },
};

/**
 * Extensible waste classification registry.
 * Add new classes or custom Teachable Machine labels here without changing inference code.
 */
export const WASTE_CLASSIFICATION_REGISTRY: WasteClassificationEntry[] = [
  {
    key: 'biological',
    displayName: 'Organic / Biological Waste',
    category: 'ORGANIC_WET',
    bin: 'WET_BIN',
    recyclable: false,
    examples: ['Vegetable peels', 'Fruit scraps', 'Leftover food', 'Leaves', 'Tea waste'],
    explanation:
      'Identified as biodegradable organic matter containing natural moisture and compostable nutrients.',
    disposalInstruction:
      'Deposit into the Green WET WASTE BIN. Keep free of plastic bags, foil, or synthetic wrappers.',
    recyclingTip:
      'Ideal for aerobic composting or biogas recovery to produce nutrient-rich soil amendment.',
    aliases: [
      'biological',
      'organic',
      'biodegradable',
      'food',
      'food waste',
      'fruit',
      'vegetable',
      'compost',
      'leaves',
      'garden',
      'wet',
      'wet waste',
      'brown-grass',
      'tea',
    ],
  },
  {
    key: 'plastic_bottle',
    displayName: 'Recyclable Plastic Bottle (PET / HDPE)',
    category: 'RECYCLABLE_DRY',
    bin: 'DRY_BIN',
    recyclable: true,
    examples: ['Water bottles', 'Soda bottles', 'Milk jugs', 'Rigid HDPE containers'],
    explanation:
      'Identified as a rigid, single-polymer recyclable plastic container commonly accepted by MRF sorting lines.',
    disposalInstruction:
      'Empty remaining liquid, lightly rinse, crush to save space, and place in the Blue DRY WASTE BIN (Recyclable).',
    recyclingTip:
      'Clean PET (#1) and HDPE (#2) bottles retain high mechanical recycling value.',
    aliases: ['plastic_bottle', 'bottle', 'pet', 'hdpe', 'water bottle'],
  },
  {
    key: 'plastic',
    displayName: 'Recyclable Rigid Plastic',
    category: 'RECYCLABLE_DRY',
    bin: 'DRY_BIN',
    recyclable: true,
    examples: ['Rigid plastic containers', 'Plastic bottles', 'Clean tubs', 'Plastic caps'],
    explanation:
      'Identified as dry molded plastic material suitable for dry-stream recovery when clean and uncontaminated.',
    disposalInstruction:
      'Ensure the item is dry and free of food residue, then place in the Blue DRY WASTE BIN (Recyclable).',
    recyclingTip:
      'If the plastic is greasy, food-stained, or a thin multilayered wrapper, divert it to Non-Recyclable Dry waste.',
    aliases: ['plastic', 'rigid plastic', 'recyclable plastic'],
  },
  {
    key: 'paper',
    displayName: 'Paper Waste',
    category: 'RECYCLABLE_DRY',
    bin: 'DRY_BIN',
    recyclable: true,
    examples: ['Office paper', 'Newspapers', 'Magazines', 'Envelopes', 'Notebooks'],
    explanation:
      'Identified as dry cellulose fiber paper suitable for pulping and paper mill recovery.',
    disposalInstruction:
      'Keep dry and unsoiled, flatten, and place in the Blue DRY WASTE BIN (Recyclable).',
    recyclingTip:
      'Avoid mixing wet, oil-stained, or laminated thermal paper with clean paper fibers.',
    aliases: ['paper', 'newspaper', 'magazine', 'office paper', 'document'],
  },
  {
    key: 'cardboard',
    displayName: 'Corrugated Cardboard',
    category: 'RECYCLABLE_DRY',
    bin: 'DRY_BIN',
    recyclable: true,
    examples: ['Shipping boxes', 'Cereal cartons', 'Packaging sleeves', 'Kraft board'],
    explanation:
      'Identified as dry corrugated or boxboard fiber with high recyclability across municipal facilities.',
    disposalInstruction:
      'Remove excessive tape/foam, flatten the box, and place in the Blue DRY WASTE BIN (Recyclable).',
    recyclingTip:
      'Grease-soaked pizza box bottoms belong in Organic or Non-Recyclable waste rather than clean cardboard.',
    aliases: ['cardboard', 'carton', 'box', 'corrugated'],
  },
  {
    key: 'metal',
    displayName: 'Metal / Aluminum Can',
    category: 'RECYCLABLE_DRY',
    bin: 'DRY_BIN',
    recyclable: true,
    examples: ['Soda cans', 'Tin food cans', 'Clean aluminum containers', 'Metal lids'],
    explanation:
      'Identified as ferrous or non-ferrous metal scrap that can be infinitely recycled with minimal energy loss.',
    disposalInstruction:
      'Empty and rinse briefly to prevent odor, then place in the Blue DRY WASTE BIN (Recyclable).',
    recyclingTip:
      'Recycling aluminum saves up to 95% of the energy required to produce virgin aluminum.',
    aliases: ['metal', 'can', 'aluminum', 'aluminium', 'tin', 'steel'],
  },
  {
    key: 'glass',
    displayName: 'Glass Bottle / Jar',
    category: 'RECYCLABLE_DRY',
    bin: 'DRY_BIN',
    recyclable: true,
    examples: ['Glass beverage bottles', 'Food jars', 'Clear/green/amber glass'],
    explanation:
      'Identified as recyclable container glass suitable for cullet crushing and remelting.',
    disposalInstruction:
      'Rinse out contents, handle carefully to avoid breakage, and place in the Blue DRY WASTE BIN (Recyclable).',
    recyclingTip:
      'Do not mix heat-resistant Pyrex, mirrors, or broken light bulbs with standard container glass.',
    aliases: ['glass', 'green-glass', 'white-glass', 'brown-glass', 'jar'],
  },
  {
    key: 'plastic_other',
    displayName: 'Non-Recyclable Film / Multilayer Plastic',
    category: 'NON_RECYCLABLE_DRY',
    bin: 'DRY_BIN',
    recyclable: false,
    examples: [
      'Chip packets',
      'Multilayer laminated wrappers',
      'Thin carry bags',
      'Blister packs',
      'Plastic pouches',
    ],
    explanation:
      'Identified as flexible, multilayered, or mixed polymer plastic that clogs mechanical sorters and is generally non-recyclable.',
    disposalInstruction:
      'Place in the Blue DRY WASTE BIN marked Non-Recyclable / Reject Dry. Do not mix into clean PET/HDPE recyclables.',
    recyclingTip:
      'Separating multilayer wrappers prevents contamination of high-grade recyclable plastic bales.',
    aliases: [
      'plastic_other',
      'wrapper',
      'wrappers',
      'film',
      'pouch',
      'multilayer',
      'sachet',
      'contaminated packaging',
    ],
  },
  {
    key: 'trash',
    displayName: 'Non-Recyclable Mixed Dry Waste',
    category: 'NON_RECYCLABLE_DRY',
    bin: 'DRY_BIN',
    recyclable: false,
    examples: [
      'Contaminated food packaging',
      'Soiled paper cups',
      'Composite wrappers',
      'Foam / Styrofoam',
      'Mixed dry refuse',
    ],
    explanation:
      'Identified as residual dry waste that is soiled, composite, or lacks an economically viable recycling pathway.',
    disposalInstruction:
      'Place in the Blue DRY WASTE BIN (Non-Recyclable / Residual Dry) for controlled landfill or waste-to-energy recovery.',
    recyclingTip:
      'Keep non-recyclable dry residue out of wet compost and clean recyclable bins to protect recovery quality.',
    aliases: [
      'trash',
      'other',
      'non-recyclable',
      'non recyclable',
      'residual',
      'mixed',
      'styrofoam',
      'clothes',
      'shoes',
      'contaminated',
      'general waste',
    ],
  },
  {
    key: 'battery',
    displayName: 'Battery / Hazardous Dry Item',
    category: 'NON_RECYCLABLE_DRY',
    bin: 'DRY_BIN',
    recyclable: false,
    hazardous: true,
    examples: ['AA/AAA cells', 'Lithium-ion batteries', 'Button cells', 'Small e-waste'],
    explanation:
      'Identified as a battery or electronic cell containing heavy metals and reactive electrolytes that cannot enter normal recycling.',
    disposalInstruction:
      'Divert from standard bins—assign to Hazardous / Dry E-Waste drop-off. Never crush, puncture, or incinerate.',
    recyclingTip:
      'Tape lithium terminals before handing over to a certified e-waste or battery collection point.',
    aliases: ['battery', 'batteries', 'e-waste', 'ewaste', 'cell'],
  },
];

const ENTRY_BY_KEY = new Map(WASTE_CLASSIFICATION_REGISTRY.map((entry) => [entry.key, entry]));

/**
 * Resolves any raw model label (from WasteWise, iAny, Teachable Machine, or future models)
 * into a structured WasteClassificationEntry.
 */
export function resolveWasteEntry(rawLabel: string): WasteClassificationEntry {
  const normalized = rawLabel.trim().toLowerCase().replace(/[-_]+/g, ' ');
  const exactKey = rawLabel.trim().toLowerCase();

  if (ENTRY_BY_KEY.has(exactKey)) {
    return ENTRY_BY_KEY.get(exactKey)!;
  }

  for (const entry of WASTE_CLASSIFICATION_REGISTRY) {
    if (entry.aliases.some((alias) => alias.toLowerCase() === exactKey || alias.toLowerCase() === normalized)) {
      return entry;
    }
  }

  // Fuzzy keyword containment fallback for custom Teachable Machine labels
  for (const entry of WASTE_CLASSIFICATION_REGISTRY) {
    if (entry.aliases.some((alias) => normalized.includes(alias.toLowerCase()))) {
      return entry;
    }
  }

  // Default safe fallback: treat unknown custom dry-like label as non-recyclable dry rather than falsely claiming recyclable
  return ENTRY_BY_KEY.get('trash')!;
}

export function evaluateConfidenceTier(confidencePercent: number): ConfidenceTier {
  if (confidencePercent >= CONFIDENCE_THRESHOLDS.HIGH) return 'HIGH';
  if (confidencePercent >= CONFIDENCE_THRESHOLDS.MODERATE) return 'MODERATE';
  return 'LOW';
}

export function getBinForCategory(category: WasteCategory): BinDestination {
  if (category === 'ORGANIC_WET') return 'WET_BIN';
  if (category === 'RECYCLABLE_DRY' || category === 'NON_RECYCLABLE_DRY') return 'DRY_BIN';
  return 'UNCERTAIN';
}
