// Bromo Derby — game modes: three ways to play, each with its own stakes.
// Quick Match is the classic 90-second derby; Derby Cup is a two-round
// knockout (semifinal, then a rainy night final); Free-Kick Challenge is a
// five-attempt set-piece shootout against a wall and a keeper.
export const MODES = [
  {
    id: 'quick',
    name: 'QUICK MATCH',
    tagline: 'Lava FC vs Kawah FC · 90 detik',
    hint: 'Satu pertandingan cepat — siapa mencetak gol terbanyak, dia juara.',
  },
  {
    id: 'cup',
    name: 'DERBY CUP',
    tagline: 'Semifinal + final · malam hujan',
    hint: 'Menangkan semifinal, lalu final di Stadion Kawah yang licin dan hujan.',
  },
  {
    id: 'freekick',
    name: 'FREE-KICK CHALLENGE',
    tagline: '5 tendangan bebas · kejar poin',
    hint: 'Tembak melewati pagar betis: sudut atas 15 poin, sudut bawah 10 poin.',
  },
];

/** The mode for an id, or Quick Match when the id is unknown. */
export function modeById(id) {
  return MODES.find((mode) => mode.id === id) || MODES[0];
}
