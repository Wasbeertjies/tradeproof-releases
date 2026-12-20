export type Verdict = 'normal' | 'caution' | 'discard';

export type Symptom = {
  title: string;
  verdict: Verdict;
  detail: string;
};

/**
 * General signs, summarised from common home-fermentation guidance
 * (e.g. USDA / National Center for Home Food Preservation advice on sauerkraut and pickles).
 * When unsure, the safe choice is to throw it out.
 */
export const SYMPTOMS: Symptom[] = [
  {
    title: 'Cloudy brine',
    verdict: 'normal',
    detail: 'Lactic acid bacteria multiplying make brine cloudy. It is expected in vegetable ferments.',
  },
  {
    title: 'White sediment at the bottom',
    verdict: 'normal',
    detail: 'Settled bacteria and yeast. Harmless.',
  },
  {
    title: 'Bubbles, fizzing, brine overflowing',
    verdict: 'normal',
    detail: 'CO₂ from active fermentation. Keep a dish under the jar and keep vegetables pressed down.',
  },
  {
    title: 'Flat white or cream film, wrinkled',
    verdict: 'caution',
    detail:
      'Usually kahm yeast — harmless, but it can add off flavours. Skim it off, wipe the jar rim, and keep everything under brine. A slightly lower temperature and an airlock help.',
  },
  {
    title: 'Garlic turned blue or green',
    verdict: 'normal',
    detail: 'A harmless pigment reaction between garlic and acid.',
  },
  {
    title: 'Slimy or ropy brine',
    verdict: 'caution',
    detail:
      'Some bacteria make brine viscous early on, especially when warm, and it often clears with time. If it is still slimy and smells bad, discard it.',
  },
  {
    title: 'Fuzzy, raised spots (blue, green, black, pink, orange)',
    verdict: 'discard',
    detail:
      'This is mold. For brined and liquid ferments, and for kombucha (SCOBY included), the cautious choice is to discard. Some people scrape small surface spots from solid, high-salt ferments like miso; if it runs below the surface, discard.',
  },
  {
    title: 'Pink colour in sauerkraut',
    verdict: 'discard',
    detail: 'Caused by surface yeast growth, often from uneven salting or poor covering. USDA guidance is to discard.',
  },
  {
    title: 'Mushy, rotting vegetables or putrid smell',
    verdict: 'discard',
    detail: 'Signs of spoilage, usually too little salt or too warm. A good ferment smells sour and pleasant, not rotten.',
  },
  {
    title: 'Bulging lid on a sealed jar',
    verdict: 'caution',
    detail:
      'Normal CO₂ in an active vegetable ferment — burp it. But a bulging can of a low-acid food that was not fermenting can mean botulism: do not taste it.',
  },
];

export const VERDICT_LABEL: Record<Verdict, string> = {
  normal: 'Normal',
  caution: 'Keep an eye on it',
  discard: 'Throw it out',
};
