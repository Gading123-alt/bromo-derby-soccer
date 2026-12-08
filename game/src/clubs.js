// Bromo Derby — the eight clubs of the volcano league: colours, chants, a
// home ground and a named three-man squad each (striker 9, winger 7, keeper 1),
// every player rated for pace, power and curve. The two clubs picked for a
// match are copied into the TEAMS slots in config.js, so every screen,
// chant and commentary line speaks the clubs' real names, and the ratings
// bend the AI: pace scales a player's AI speed, the keeper's rating scales
// his dive speed, and a shooter's curve rating steadies his aim.
export const CLUBS = [
  {
    id: 'lava', name: 'LAVA FC', short: 'LAV', colour: '#e8442e', dark: '#8f1d10',
    trim: '#ffd23e', chant: 'LAVA! LAVA!', stadiumId: 'bromo-day',
    roster: [
      { number: 9, name: 'Bagas Prasetyo', pace: 88, power: 90, curve: 86 },
      { number: 7, name: 'Raka Aditya', pace: 93, power: 78, curve: 82 },
      { number: 1, name: 'Dimas Saputra', pace: 70, power: 74, curve: 60, keeper: 88 },
    ],
  },
  {
    id: 'kawah', name: 'KAWAH FC', short: 'KAW', colour: '#2e7fe8', dark: '#123a75',
    trim: '#7fe3ff', chant: 'KAWAH! KAWAH!', stadiumId: 'kawah-night',
    roster: [
      { number: 9, name: 'Fajar Ramadhan', pace: 86, power: 88, curve: 80 },
      { number: 7, name: 'Ilham Pratama', pace: 91, power: 76, curve: 84 },
      { number: 1, name: 'Rizky Firmansyah', pace: 68, power: 72, curve: 58, keeper: 90 },
    ],
  },
  {
    id: 'semeru', name: 'SEMERU FC', short: 'SEM', colour: '#f2a007', dark: '#8a5a00',
    trim: '#fff3d6', chant: 'SEMERU! SEMERU!', stadiumId: 'bromo-day',
    roster: [
      { number: 9, name: 'Galih Nugroho', pace: 84, power: 92, curve: 78 },
      { number: 7, name: 'Yusuf Hakim', pace: 89, power: 80, curve: 76 },
      { number: 1, name: 'Andre Kurniawan', pace: 66, power: 78, curve: 55, keeper: 85 },
    ],
  },
  {
    id: 'arjuno', name: 'ARJUNO FC', short: 'ARJ', colour: '#37b24d', dark: '#1d5c2a',
    trim: '#e7f9ec', chant: 'ARJUNO! ARJUNO!', stadiumId: 'tengger-dusk',
    roster: [
      { number: 9, name: 'Bima Arya', pace: 87, power: 84, curve: 88 },
      { number: 7, name: 'Dedi Supriadi', pace: 90, power: 74, curve: 90 },
      { number: 1, name: 'Eko Purnomo', pace: 69, power: 70, curve: 62, keeper: 86 },
    ],
  },
  {
    id: 'ijen', name: 'IJEN FC', short: 'IJE', colour: '#12b5a5', dark: '#075e55',
    trim: '#d8fffa', chant: 'IJEN! IJEN!', stadiumId: 'kawah-night',
    roster: [
      { number: 9, name: 'Hendra Wijaya', pace: 85, power: 86, curve: 83 },
      { number: 7, name: 'Satria Bima', pace: 92, power: 77, curve: 81 },
      { number: 1, name: 'Feri Andrianto', pace: 67, power: 71, curve: 57, keeper: 89 },
    ],
  },
  {
    id: 'penanjakan', name: 'PENANJAKAN FC', short: 'PEN', colour: '#9775fa', dark: '#4b2e83',
    trim: '#efe9ff', chant: 'PENANJAKAN!', stadiumId: 'tengger-dusk',
    roster: [
      { number: 9, name: 'Reza Mahendra', pace: 83, power: 85, curve: 91 },
      { number: 7, name: 'Nanda Rizaldi', pace: 88, power: 75, curve: 87 },
      { number: 1, name: 'Teguh Santoso', pace: 65, power: 73, curve: 59, keeper: 84 },
    ],
  },
  {
    id: 'savana', name: 'SAVANA FC', short: 'SAV', colour: '#e8e3d5', dark: '#6b6248',
    trim: '#3f6212', chant: 'SAVANA! SAVANA!', stadiumId: 'bromo-day',
    roster: [
      { number: 9, name: 'Joko Prasetyo', pace: 82, power: 89, curve: 75 },
      { number: 7, name: 'Agus Salim', pace: 87, power: 79, curve: 74 },
      { number: 1, name: 'Bambang Sutrisno', pace: 64, power: 76, curve: 54, keeper: 87 },
    ],
  },
  {
    id: 'cemara', name: 'CEMARA FC', short: 'CEM', colour: '#862e9c', dark: '#44154f',
    trim: '#f3d9fa', chant: 'CEMARA! CEMARA!', stadiumId: 'kawah-night',
    roster: [
      { number: 9, name: 'Wahyu Hidayat', pace: 86, power: 83, curve: 85 },
      { number: 7, name: 'Ivan Kurnia', pace: 90, power: 76, curve: 83 },
      { number: 1, name: 'Rudi Hartono', pace: 66, power: 72, curve: 56, keeper: 85 },
    ],
  },
];

/** The club for an index, wrapping around the league table. */
export function clubAt(index) {
  return CLUBS[((index % CLUBS.length) + CLUBS.length) % CLUBS.length];
}

/** The roster entry of a club for a squad slot: 0 striker, 1 winger, 2 keeper. */
export function rosterEntry(club, slotIndex) {
  return club.roster[slotIndex] || club.roster[0];
}
