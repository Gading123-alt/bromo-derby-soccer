// Bromo Derby — commentary line banks: the words the ticker can say for each
// kind of moment, picked with the match's seeded random so the same moment
// does not always sound the same. Every line is original Indonesian, written
// for this game. Club names are never baked into a line — the clubs playing
// change from match to match (see clubs.js), so the match module speaks the
// names itself and these banks stay neutral.
export const GOAL_LINES = [
  'GOOOL! Bola melengkung itu tak terhentikan!',
  'GOOOL! Kiper hanya bisa menonton bola masuk!',
  'GOOOL! Aftertouch yang sempurna!',
  'GOOOL! Stadion meledak!',
  'GOOOL! Tembakan keras menembus gawang!',
  'GOOOL! Begitulah cara mencetak gol di derby ini!',
  'GOOOL! Bola bersarang di sudut atas!',
  'GOOOL! Lengkungan yang membuat kiper salah langkah!',
  'GOOOL! Penyelesaian dingin di depan gawang!',
];

export const SAVE_LINES = [
  'Penyelamatan gemilang kiper!',
  'Kiper terbang dan menepis bola!',
  'Tembakan bagus, penyelamatan lebih bagus!',
  'Kiper membaca arah bola dengan sempurna!',
  'Refleks luar biasa di bawah mistar!',
  'Satu tangan cukup untuk menghentikan bola itu!',
];

export const SKILL_LINES = [
  'Gerakan indah! Bek lawan terkecoh!',
  'Skill move yang memukau penonton!',
  'Sentuhan magis di tengah lapangan!',
  'Bek itu dibiarkan berdiri sendiri!',
  'Putaran roulette yang membuat penonton berdiri!',
  'Step-over cepat — bek hanya bisa menebak!',
];

export const CUP_LINES = [
  'Satu langkah lagi menuju trofi!',
  'Final menanti — di tengah hujan Stadion Kawah!',
  'Semifinal yang tak terlupakan!',
];

export const RAIN_LINES = [
  'Hujan turun di Stadion Kawah — lapangan licin, bola meluncur jauh!',
  'Malam hujan di Kawah: siapa yang paling tenang, dia yang menang!',
];

export const DUSK_LINES = [
  'Senja di Stadion Tengger — debu pasir beterbangan, bola terasa berat!',
  'Matahari terbenam di lautan pasir: derby senja dimulai!',
];

export const SHOOTOUT_GOAL_LINES = [
  'MASUK! Penalti yang dingin dan terukur!',
  'GOOOL! Kiper bergerak ke arah yang salah!',
  'Penalti sempurna ke sudut gawang!',
  'MASUK! Lengkungan aftertouch di titik penalti!',
];

export const SHOOTOUT_SAVE_LINES = [
  'DITEPIS! Kiper membaca arah penalti!',
  'PENYELAMATAN! Stadion bergemuruh!',
  'Kiper menebak dengan benar — bola ditepis!',
];

export const SHOOTOUT_MISS_LINES = [
  'MELESET! Bola melambung di atas mistar!',
  'KELUAR! Penalti yang terbuang!',
  'Bola menyamping — kesempatan hilang!',
];

export const PRESSURE_LINES = [
  'Tendangan penentu — seluruh stadion menahan napas!',
  'Satu tendangan untuk menang. Satu tendangan untuk pulang.',
  'Tekanan sepenuhnya ada di pundak penendang!',
];

/** Pick one line from a bank with the match's seeded random. */
export function pickLine(random, lines) {
  if (!lines || lines.length === 0) return '';
  return lines[Math.floor(random() * lines.length)];
}
