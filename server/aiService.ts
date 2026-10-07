export interface ExtractedAiData {
  n: string;
  b: string;
  c: 'ac' | 'fridge' | 'wm' | 'tv' | 'wp' | 'mw' | 'gy' | 'other';
  pd?: string;
  p?: number;
  s?: string;
  sn?: string;
}

/**
 * Self-contained simulated extraction for demo mode.
 * Contains zero external API keys, tokens, or network dependencies.
 */
export async function extractApplianceFromMedia(options: {
  imageBase64: string;
  mimeType: string;
  type: 'bill' | 'scan';
}): Promise<ExtractedAiData> {
  const isBill = options.type === 'bill';

  if (isBill) {
    return {
      n: 'Samsung 253L Double Door Refrigerator',
      b: 'Samsung',
      c: 'fridge',
      pd: new Date().toISOString().split('T')[0],
      p: 32990,
      s: 'Reliance Digital',
      sn: 'RT28T3722S8',
    };
  } else {
    return {
      n: 'LG 1.5 Ton 5 Star Split AC',
      b: 'LG',
      c: 'ac',
      sn: 'MS-Q18YNZA',
    };
  }
}
