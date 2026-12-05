import type { AbuseCategory, ThreatTriageResult } from '../types/gasha';

interface RuleMatch {
  term: string;
  weight: number;
}

const TIER1_ENGLISH_PATTERNS: RuleMatch[] = [
  { term: 'rape', weight: 10 },
  { term: 'raping', weight: 10 },
  { term: 'sexual assault', weight: 10 },
  { term: 'sexually assault', weight: 10 },
  { term: 'he is outside', weight: 10 },
  { term: 'outside my house', weight: 10 },
  { term: 'outside my door', weight: 10 },
  { term: 'at my door', weight: 9 },
  { term: 'waiting outside', weight: 9 },
  { term: 'going to kill', weight: 10 },
  { term: 'will kill me', weight: 10 },
  { term: 'kill you', weight: 9 },
  { term: 'kill me', weight: 10 },
  { term: 'going to hurt me', weight: 9 },
  { term: 'hurt me', weight: 8 },
  { term: 'beat me', weight: 9 },
  { term: 'physical violence', weight: 9 },
  { term: 'hitting me', weight: 9 },
  { term: 'strangle', weight: 10 },
  { term: 'choke', weight: 9 },
  { term: 'knife', weight: 8 },
  { term: 'gun', weight: 8 },
  { term: 'weapon', weight: 8 },
  { term: 'breaking in', weight: 10 },
  { term: 'trapped', weight: 8 },
  { term: 'bleeding', weight: 9 },
  { term: 'force me', weight: 8 },
];

const TIER1_AMHARIC_TERMS: RuleMatch[] = [
  { term: 'መደፈር', weight: 10 },
  { term: 'ሊደፍረኝ', weight: 10 },
  { term: 'ደፈረኝ', weight: 10 },
  { term: 'አስገድዶ', weight: 10 },
  { term: 'ሊገድለኝ', weight: 10 },
  { term: 'እገድልሻለሁ', weight: 10 },
  { term: 'መግደል', weight: 9 },
  { term: 'ድብደባ', weight: 9 },
  { term: 'ሊመታኝ', weight: 9 },
  { term: 'ደበደበኝ', weight: 10 },
  { term: 'ውጪ ነው', weight: 9 },
  { term: 'በር ላይ', weight: 9 },
  { term: 'ደጃፍ ላይ', weight: 9 },
  { term: 'ሊያጠቃኝ', weight: 9 },
  { term: 'ቢላዋ', weight: 8 },
  { term: 'ስለት', weight: 8 },
  { term: 'ሽጉጥ', weight: 8 },
  { term: 'ደም', weight: 7 },
];

const TIER2_CATEGORY_TERMS: Record<AbuseCategory, RuleMatch[]> = {
  sextortion: [
    { term: 'sextortion', weight: 5 },
    { term: 'blackmail', weight: 5 },
    { term: 'extort', weight: 5 },
    { term: 'pay me', weight: 4 },
    { term: 'send money', weight: 4 },
    { term: 'telebirr', weight: 4 },
    { term: 'cbe birr', weight: 4 },
    { term: 'birr', weight: 3 },
    { term: 'leak your', weight: 5 },
    { term: 'leak the', weight: 4 },
    { term: 'expose you', weight: 4 },
    { term: 'send to your family', weight: 5 },
    { term: 'send to family', weight: 5 },
    { term: 'post your video', weight: 5 },
    { term: 'post your photo', weight: 4 },
    { term: 'intimate photo', weight: 5 },
    { term: 'nudes', weight: 5 },
    { term: 'naked', weight: 4 },
    { term: 'pay or else', weight: 5 },
    { term: 'ቴሌብር', weight: 5 },
    { term: 'ብር ላኪ', weight: 5 },
    { term: 'ገንዘብ', weight: 3 },
    { term: 'ብር', weight: 3 },
    { term: 'እለቀዋለሁ', weight: 5 },
    { term: 'ለቤተሰብሽ', weight: 5 },
    { term: 'ለቤተሰብ', weight: 4 },
    { term: 'ማስፈራሪያ', weight: 4 },
    { term: 'ቪዲዮውን', weight: 4 },
    { term: 'ፎቶውን እለጥፋለሁ', weight: 5 },
    { term: 'ካልከፈልሽ', weight: 5 },
  ],
  deepfake: [
    { term: 'deepfake', weight: 6 },
    { term: 'deep fake', weight: 6 },
    { term: 'ai generated', weight: 5 },
    { term: 'ai-generated', weight: 5 },
    { term: 'face swap', weight: 5 },
    { term: 'faceswap', weight: 5 },
    { term: 'fake nude', weight: 6 },
    { term: 'edited photo', weight: 4 },
    { term: 'photoshopped', weight: 4 },
    { term: 'manipulated image', weight: 5 },
    { term: 'undress app', weight: 6 },
    { term: 'synthetic media', weight: 5 },
    { term: 'not me in the photo', weight: 5 },
    { term: 'ዲፕፌክ', weight: 6 },
    { term: 'የተቀነባበረ', weight: 5 },
    { term: 'ፎቶ ቅንብር', weight: 5 },
    { term: 'ኤአይ', weight: 4 },
    { term: 'ሀሰተኛ ፎቶ', weight: 5 },
    { term: 'ፊቴን', weight: 4 },
  ],
  doxxing_stalking: [
    { term: 'doxx', weight: 5 },
    { term: 'dox', weight: 4 },
    { term: 'stalking', weight: 5 },
    { term: 'stalker', weight: 5 },
    { term: 'following me', weight: 5 },
    { term: 'tracking me', weight: 5 },
    { term: 'home address', weight: 5 },
    { term: 'leaked my address', weight: 5 },
    { term: 'posted my number', weight: 5 },
    { term: 'phone number', weight: 3 },
    { term: 'location', weight: 3 },
    { term: 'gps', weight: 4 },
    { term: 'spyware', weight: 5 },
    { term: 'hacked account', weight: 4 },
    { term: 'አድራሻ', weight: 4 },
    { term: 'መከታተል', weight: 5 },
    { term: 'ይከታተለኛል', weight: 5 },
    { term: 'ስልክ ቁጥር', weight: 4 },
    { term: 'ቦታሽን', weight: 5 },
    { term: 'ቤትሽን', weight: 5 },
  ],
  workplace_harassment: [
    { term: 'workplace', weight: 4 },
    { term: 'boss', weight: 4 },
    { term: 'manager', weight: 4 },
    { term: 'supervisor', weight: 4 },
    { term: 'coworker', weight: 4 },
    { term: 'colleague', weight: 4 },
    { term: 'promotion', weight: 3 },
    { term: 'fire me', weight: 4 },
    { term: 'lose my job', weight: 4 },
    { term: 'verbal abuse', weight: 4 },
    { term: 'harassing me', weight: 4 },
    { term: 'harassment', weight: 4 },
    { term: 'slur', weight: 4 },
    { term: 'insulting', weight: 3 },
    { term: 'ስራ ቦታ', weight: 5 },
    { term: 'አለቃ', weight: 4 },
    { term: 'ስድብ', weight: 4 },
    { term: 'ትንኮሳ', weight: 5 },
    { term: 'ማዋከብ', weight: 5 },
    { term: 'ያዋክበኛል', weight: 5 },
  ],
};

function findMatches(text: string, rules: RuleMatch[]): { terms: string[]; score: number } {
  const normalized = text.toLowerCase();
  const terms: string[] = [];
  let score = 0;

  for (const rule of rules) {
    if (normalized.includes(rule.term.toLowerCase())) {
      if (!terms.includes(rule.term)) {
        terms.push(rule.term);
        score += rule.weight;
      }
    }
  }
  return { terms, score };
}

export function analyzeThreatText(rawText: string): ThreatTriageResult {
  const text = rawText.trim();
  const analyzedAt = new Date().toISOString();

  if (!text) {
    return {
      tier: 'none',
      category: null,
      matchedTerms: [],
      severityScore: 0,
      analyzedAt,
    };
  }

  const tier1En = findMatches(text, TIER1_ENGLISH_PATTERNS);
  const tier1Am = findMatches(text, TIER1_AMHARIC_TERMS);
  const tier1Terms = [...tier1En.terms, ...tier1Am.terms];
  const tier1Score = tier1En.score + tier1Am.score;

  // Determine strongest Tier 2 category even if Tier 1 triggers (useful for context)
  let bestCategory: AbuseCategory | null = null;
  let bestScore = 0;
  let bestTerms: string[] = [];

  (Object.keys(TIER2_CATEGORY_TERMS) as AbuseCategory[]).forEach((category) => {
    const res = findMatches(text, TIER2_CATEGORY_TERMS[category]);
    if (res.score > bestScore) {
      bestScore = res.score;
      bestCategory = category;
      bestTerms = res.terms;
    }
  });

  if (tier1Terms.length > 0) {
    return {
      tier: 'tier1',
      category: bestCategory,
      matchedTerms: [...tier1Terms, ...bestTerms].slice(0, 8),
      severityScore: Math.min(100, 75 + tier1Score),
      analyzedAt,
    };
  }

  if (bestCategory && bestScore >= 3) {
    return {
      tier: 'tier2',
      category: bestCategory,
      matchedTerms: bestTerms.slice(0, 8),
      severityScore: Math.min(74, 30 + bestScore * 4),
      analyzedAt,
    };
  }

  return {
    tier: 'none',
    category: null,
    matchedTerms: [],
    severityScore: 0,
    analyzedAt,
  };
}

export interface DemoSimulationPreset {
  id: string;
  labelEn: string;
  labelAm: string;
  tierBadge: 'TIER 1' | 'TIER 2';
  sampleOcrText: string;
  sampleNote: string;
}

export const DEMO_SIMULATION_PRESETS: DemoSimulationPreset[] = [
  {
    id: 'amharic-sextortion',
    labelEn: 'Amharic + EN Sextortion (Telebirr)',
    labelAm: 'የቴሌብር ማስፈራሪያ (Sextortion)',
    tierBadge: 'TIER 2',
    sampleOcrText:
      'Telegram Chat [@anon_et99]: ካልከፈልሽ ቪዲዮውን ለቤተሰብሽ እና ለጓደኞችሽ እለቀዋለሁ! Send 5,000 Birr via Telebirr to 0911XXXXXX within 2 hours.',
    sampleNote: 'Received on Telegram; demanding 5,000 Birr via Telebirr or threatening to leak private images to family.',
  },
  {
    id: 'tier1-immediate-danger',
    labelEn: 'Tier 1: Immediate Physical Danger (AM/EN)',
    labelAm: 'ደረጃ 1: አስቸኳይ የአካል አደጋ',
    tierBadge: 'TIER 1',
    sampleOcrText:
      'SMS Alert: በር ላይ ነኝ ውጪ ነው የቆምኩት! Open the door or ሊገድለኝ ነው / I am going to hurt you tonight!',
    sampleNote: 'He is outside my door right now threatening physical violence (ሊገድለኝ / ድብደባ).',
  },
  {
    id: 'ai-deepfake',
    labelEn: 'Non-Consensual AI Deepfake Threat',
    labelAm: 'የኤአይ ዲፕፌክ (AI Deepfake) ጥቃት',
    tierBadge: 'TIER 2',
    sampleOcrText:
      'Instagram DM: Look at this AI generated fake photo (የተቀነባበረ ዲፕፌክ ፎቶ) I made with a face swap app. Pay me or I post it at your university.',
    sampleNote: 'Perpetrator fabricated non-consensual AI deepfake images using public profile photos.',
  },
  {
    id: 'stalking-doxxing',
    labelEn: 'Doxxing & Physical Stalking (AM/EN)',
    labelAm: 'አድራሻ ማጋለጥ እና መከታተል',
    tierBadge: 'TIER 2',
    sampleOcrText:
      'Channel Post: Here is her phone number and home address near Bole. Someone is following me home from work (ይከታተለኛል).',
    sampleNote: 'Personal phone number and neighborhood address leaked on a public Telegram channel.',
  },
];
