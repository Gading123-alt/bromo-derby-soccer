// Bromo Derby — stadiums: two grounds with their own light, weather and pitch.
// Bromo Day is the sunny home ground with a dry, grippy pitch. Kawah Night
// plays under floodlights in the rain, on a slick pitch where the ball slides
// further and shots skid — the final of the Derby Cup is played there.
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
