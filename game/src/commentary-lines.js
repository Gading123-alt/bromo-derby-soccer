// Bromo Derby — commentary line banks: the words the ticker can say for each
// kind of moment, picked with the match's seeded random so the same moment
// does not always sound the same. Every line is original Indonesian, written
// for this game.
export const GOAL_LINES = [
  'GOOOL! Bola melengkung itu tak terhentikan!',
  'GOOOL! Kiper hanya bisa menonton bola masuk!',
  'GOOOL! Aftertouch yang sempurna dari Lava FC!',
  'GOOOL! Stadion Bromo meledak!',
  'GOOOL! Tembakan keras menembus gawang!',
  'GOOOL! Begitulah cara mencetak gol di derby ini!',
];

export const SAVE_LINES = [
  'Penyelamatan gemilang kiper!',
  'Kiper terbang dan menepis bola!',
  'Tembakan bagus, penyelamatan lebih bagus!',
  'Kiper membaca arah bola dengan sempurna!',
];

export const SKILL_LINES = [
  'Gerakan indah! Bek lawan terkecoh!',
  'Skill move yang memukau penonton!',
  'Sentuhan magis di tengah lapangan!',
  'Bek itu dibiarkan berdiri sendiri!',
];

export const CUP_LINES = [
  'Lava FC melaju ke final Derby Cup!',
  'Satu langkah lagi menuju trofi!',
  'Final menanti — di tengah hujan Stadion Kawah!',
];

export const RAIN_LINES = [
  'Hujan turun di Stadion Kawah — lapangan licin, bola meluncur jauh!',
  'Malam hujan di Kawah: siapa yang paling tenang, dia yang menang!',
];

/** Pick one line from a bank with the match's seeded random. */
export function pickLine(random, lines) {
  if (!lines || lines.length === 0) return '';
  return lines[Math.floor(random() * lines.length)];
}
