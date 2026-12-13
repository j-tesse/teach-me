/**
 * Pure player state machine. The clock (audio / rAF) feeds it `tick`s; the UI
 * feeds it learner actions. No React or DOM here so it is easy to test.
 */

export type PlayerStatus = 'paused' | 'playing' | 'checkpoint';

export interface PlayerState {
  /** Narration length per scene (seconds); 0 for interactive scenes without intro. */
  durations: readonly number[];
  sceneIndex: number;
  status: PlayerStatus;
  /** Seconds into the current scene's narration. */
  time: number;
  /** Bumped on every discontinuity (seek, scene change) so the clock can resync. */
  epoch: number;
  /** Scenes whose checkpoint the learner has continued past. */
  completed: readonly boolean[];
  /** Learner continued past the last checkpoint. */
  finished: boolean;
}

export type PlayerAction =
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'togglePlay' }
  | { type: 'tick'; time: number }
  | { type: 'seek'; time: number }
  | { type: 'replay' }
  | { type: 'goto'; index: number }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'continue' };

export function initialPlayerState(durations: readonly number[]): PlayerState {
  return {
    durations,
    sceneIndex: 0,
    status: (durations[0] ?? 0) > 0 ? 'paused' : 'checkpoint',
    time: 0,
    epoch: 0,
    completed: durations.map(() => false),
    finished: false,
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Starts a scene from the beginning; scenes without narration go straight to their checkpoint. */
function enterScene(state: PlayerState, index: number): PlayerState {
  const sceneIndex = clamp(index, 0, state.durations.length - 1);
  const duration = state.durations[sceneIndex] ?? 0;
  return {
    ...state,
    sceneIndex,
    time: 0,
    epoch: state.epoch + 1,
    status: duration > 0 ? 'playing' : 'checkpoint',
    finished: false,
  };
}

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  const duration = state.durations[state.sceneIndex] ?? 0;
  switch (action.type) {
    case 'play':
      if (state.status !== 'paused') return state;
      if (state.time >= duration) return enterScene(state, state.sceneIndex);
      return { ...state, status: 'playing', finished: false };
    case 'pause':
      return state.status === 'playing' ? { ...state, status: 'paused' } : state;
    case 'togglePlay':
      if (state.status === 'checkpoint') return state;
      return playerReducer(state, { type: state.status === 'playing' ? 'pause' : 'play' });
    case 'tick':
      if (state.status !== 'playing') return state;
      if (action.time >= duration) return { ...state, time: duration, status: 'checkpoint' };
      return { ...state, time: Math.max(0, action.time) };
    case 'seek': {
      const time = clamp(action.time, 0, duration);
      const status =
        time >= duration ? 'checkpoint' : state.status === 'checkpoint' ? 'paused' : state.status;
      return { ...state, time, status, epoch: state.epoch + 1 };
    }
    case 'replay':
      return enterScene(state, state.sceneIndex);
    case 'goto':
      return enterScene(state, action.index);
    case 'next':
      if (state.sceneIndex >= state.durations.length - 1) return state;
      return enterScene(state, state.sceneIndex + 1);
    case 'prev':
      return enterScene(state, state.sceneIndex > 0 ? state.sceneIndex - 1 : 0);
    case 'continue': {
      if (state.status !== 'checkpoint') return state;
      const completed = state.completed.map((c, i) => c || i === state.sceneIndex);
      if (state.sceneIndex >= state.durations.length - 1) {
        return { ...state, completed, finished: true };
      }
      return enterScene({ ...state, completed }, state.sceneIndex + 1);
    }
  }
}
