// Bromo Derby — the three difficulty levels. Santai slows the AI and softens
// its keepers for a first derby; Derby is the balanced default the game was
// tuned on; Legenda speeds the AI up, sharpens its shooting and turns both
// keepers into wall-builders. The level multiplies three things only — AI
// movement speed, keeper dive/reaction speed and AI aim spread — so the
// physics the player feels (their own pace, the ball, the curve) never change.
export const DIFFICULTIES = [
  {
    id: 'santai', name: 'SANTAI', blurb: 'AI lebih lambat, kiper lebih lunak',
    aiSpeed: 0.88, keeperSpeed: 0.82, aiAimSpread: 1.6,
  },
  {
    id: 'derby', name: 'DERBY', blurb: 'Seimbang — derby sebagaimana mestinya',
    aiSpeed: 1.0, keeperSpeed: 1.0, aiAimSpread: 1.0,
  },
  {
    id: 'legenda', name: 'LEGENDA', blurb: 'AI cepat, tembakan presisi, kiper baja',
    aiSpeed: 1.1, keeperSpeed: 1.18, aiAimSpread: 0.55,
  },
];

/** The difficulty for an index, wrapping around the list. */
export function difficultyAt(index) {
  return DIFFICULTIES[((index % DIFFICULTIES.length) + DIFFICULTIES.length) % DIFFICULTIES.length];
}
