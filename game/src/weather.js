// Bromo Derby — weather: the rain that falls on Kawah Night. Drops are
// seeded, so the same stadium always opens with the same rain pattern, and
// the slick pitch changes how far the ball slides (see stadiums.js).
import { VIEW } from './config.js';
import { makeSeededRandom } from './seed.js';

const DROP_COUNT = 160;

/** Build the weather for a stadium: rain only when the stadium says so. */
export function createWeather(stadium, seed = 777) {
  const random = makeSeededRandom(seed);
  const drops = [];
  if (stadium.rain) {
    for (let i = 0; i < DROP_COUNT; i += 1) {
      drops.push({
        x: random() * VIEW.width,
        y: random() * VIEW.height,
        speed: 520 + random() * 260, // fall speed, px per second
        length: 10 + random() * 14, // streak length on screen
        slant: -0.18 - random() * 0.12, // wind pushes the rain sideways
      });
    }
  }
  return { raining: stadium.rain, drops, time: 0 };
}

/** Let the rain fall; drops that leave the bottom wrap back to the top. */
export function updateWeather(weather, dt) {
  if (!weather.raining) return;
  weather.time += dt;
  for (const drop of weather.drops) {
    drop.y += drop.speed * dt;
    drop.x += drop.speed * drop.slant * dt;
    if (drop.y > VIEW.height + 20) {
      drop.y = -20;
      drop.x = Math.random() * VIEW.width;
    }
    if (drop.x < -20) drop.x = VIEW.width + 20;
  }
}

/** The ground-friction keep factor the ball uses on this stadium's pitch. */
export function weatherBallFriction(stadium) {
  return stadium.groundFriction;
}
