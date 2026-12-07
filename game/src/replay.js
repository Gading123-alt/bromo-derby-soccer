// Bromo Derby — instant replay: the last eight seconds of the match, kept as
// a ring buffer of snapshots (ball plus every player, one per fixed step).
// After a goal, R replays the goal at half speed; R again (or the end of the
// clip) returns to the celebration. Nothing here touches the live world —
// the renderer draws the snapshot, never the live positions.
export const REPLAY_MAX_FRAMES = 480; // 8 seconds at 60 steps a second
const REPLAY_STEP_SECONDS = 1 / 30; // half speed: one frame per two steps

/** An empty replay, ready to record. */
export function createReplay() {
  return { frames: [], playing: false, index: 0, ready: false, timer: 0 };
}

/** Record one frame of the match; the oldest frame drops off past the cap. */
export function recordReplayFrame(world) {
  const replay = world.replay;
  if (replay.playing) return;
  replay.frames.push({
    ball: { x: world.ball.x, y: world.ball.y, z: world.ball.z },
    players: world.players.map((player) => ({
      x: player.x,
      y: player.y,
      facing: player.facing,
      team: player.team,
      role: player.role,
      number: player.number,
    })),
    score: [world.score[0], world.score[1]],
  });
  if (replay.frames.length > REPLAY_MAX_FRAMES) replay.frames.shift();
}

/** Start playing the recorded clip from its first frame. */
export function startReplay(world) {
  const replay = world.replay;
  if (!replay.ready || replay.frames.length < 30) return false;
  replay.playing = true;
  replay.index = 0;
  replay.timer = 0;
  return true;
}

/** Advance the clip at half speed; it stops itself at the last frame. */
export function stepReplay(world, dt) {
  const replay = world.replay;
  if (!replay.playing) return;
  replay.timer += dt;
  while (replay.timer >= REPLAY_STEP_SECONDS) {
    replay.timer -= REPLAY_STEP_SECONDS;
    replay.index += 1;
    if (replay.index >= replay.frames.length - 1) {
      replay.index = replay.frames.length - 1;
      replay.playing = false;
      return;
    }
  }
}

/** The frame the renderer should draw right now. */
export function replayFrame(world) {
  const replay = world.replay;
  return replay.frames[Math.min(replay.index, replay.frames.length - 1)] || null;
}
