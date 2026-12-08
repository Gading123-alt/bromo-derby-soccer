// Bromo Derby — stadiums: three grounds with their own light, weather and
// pitch. Bromo Day is the sunny home ground with a dry, grippy pitch. Kawah
// Night plays under floodlights in the rain, on a slick pitch where the ball
// slides further and shots skid — the final of the Derby Cup is played there.
// Tengger Dusk is the dusty evening ground on the sea of sand: a heavy pitch
// that holds the ball back and a low orange sun.
export const STADIUMS = [
  {
    id: 'bromo-day',
    name: 'STADION BROMO',
    subtitle: 'Siang cerah · rumput kering',
    rain: false,
    night: false,
    groundFriction: 0.988, // the dry-pitch keep factor from config BALL.friction
  },
  {
    id: 'kawah-night',
    name: 'STADION KAWAH',
    subtitle: 'Malam hujan · lampu sorot · lapangan licin',
    rain: true,
    night: true,
    groundFriction: 0.9945, // slick: the ball keeps more of its speed
  },
  {
    id: 'tengger-dusk',
    name: 'STADION TENGGER',
    subtitle: 'Senja berdebu · angin pasir · bola berat',
    rain: false,
    night: false,
    dusk: true,
    groundFriction: 0.984, // heavy sand-dry pitch: the ball checks sooner
  },
];

/** The stadium for an id, or the home ground when the id is unknown. */
export function stadiumById(id) {
  return STADIUMS.find((stadium) => stadium.id === id) || STADIUMS[0];
}

/** The next stadium in the list, wrapping around to the first. */
export function nextStadiumId(id) {
  const index = STADIUMS.findIndex((stadium) => stadium.id === id);
  return STADIUMS[(index + 1) % STADIUMS.length].id;
}
