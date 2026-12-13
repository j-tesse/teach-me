import {
  memo,
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import type { ComponentType } from 'react';
import type { gsap } from 'gsap';
import type { Lesson, Scene } from '@teach-me/lesson';
import { Icon } from './icons.js';
import {
  NarrationContext,
  SceneContext,
  type NarrationState,
  type SceneContextValue,
} from './sceneContext.js';
import { initialPlayerState, playerReducer } from './state.js';
import {
  sceneTimings,
  segmentIndexAt,
  timelineTime,
  totalDuration,
  type NarrationManifest,
} from './timing.js';
import { useReducedMotion } from './useReducedMotion.js';
import { useNarrationClock } from './useNarrationClock.js';
import './player.css';

/** Lesson components by export name; they read scene state via `useScene`/`useNarration`/`useSceneTimeline`. */
export type ComponentRegistry = Readonly<Record<string, ComponentType>>;

export interface LessonPlayerProps {
  lesson: Lesson;
  components: ComponentRegistry;
  /** Generated narration audio + durations. Without it, durations are estimated and playback is silent. */
  manifest?: NarrationManifest;
}

type Theme = 'light' | 'dark';

const formatTime = (s: number) => {
  const total = Math.floor(s);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

function at<T>(items: readonly T[], i: number): T {
  const item = items[i];
  if (item === undefined) throw new RangeError(`No scene at index ${i}`);
  return item;
}

const componentName = (scene: Scene) =>
  scene.kind === 'narrated' ? scene.animation : scene.component;

const isTypingTarget = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));

const Stage = memo(function Stage({
  Component,
  name,
}: {
  Component: ComponentType | undefined;
  name: string;
}) {
  if (!Component) {
    return (
      <p className="tm-missing" role="alert">
        Missing component <code>{name}</code>
      </p>
    );
  }
  return <Component />;
});

export function LessonPlayer({ lesson, components, manifest }: LessonPlayerProps) {
  const timings = useMemo(
    () => lesson.scenes.map((s) => sceneTimings(s, manifest)),
    [lesson, manifest],
  );
  const [state, dispatch] = useReducer(
    playerReducer,
    timings.map(totalDuration),
    initialPlayerState,
  );
  const [theme, setTheme] = useState<Theme>(() =>
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light',
  );

  const scene = at(lesson.scenes, state.sceneIndex);
  const segments = at(timings, state.sceneIndex);
  const duration = state.durations[state.sceneIndex] ?? 0;
  const playing = state.status === 'playing';
  const isLast = state.sceneIndex === lesson.scenes.length - 1;

  useNarrationClock({
    playing,
    epoch: state.epoch,
    time: state.time,
    timings: segments,
    onTick: (time) => dispatch({ type: 'tick', time }),
  });

  // GSAP timelines registered by the current scene, seeked to narration time
  // (with reduced motion: to the end of the current segment, so tweens snap to their end state).
  const reducedMotion = useReducedMotion();
  const timelines = useRef(new Set<gsap.core.Timeline>());
  const seekTime = timelineTime(segments, state.time, reducedMotion);
  const seekRef = useRef(seekTime);
  const registerTimeline = useCallback((tl: gsap.core.Timeline) => {
    timelines.current.add(tl);
    tl.seek(seekRef.current, false);
    return () => {
      timelines.current.delete(tl);
    };
  }, []);
  useLayoutEffect(() => {
    seekRef.current = seekTime;
    for (const tl of timelines.current) tl.seek(seekTime, false);
  }, [seekTime]);

  const sceneValue = useMemo<SceneContextValue>(
    () => ({ scene, segments, duration, registerTimeline }),
    [scene, segments, duration, registerTimeline],
  );
  const segmentIndex = segmentIndexAt(segments, state.time);
  const segment = segments[segmentIndex];
  const narration: NarrationState = {
    time: state.time,
    duration,
    playing,
    segmentId: segment?.id ?? null,
    segmentIndex,
    segmentProgress: segment
      ? Math.min(1, Math.max(0, (state.time - segment.start) / segment.duration))
      : 0,
  };

  // Move focus to Continue at the end of narrated scenes (not interactive ones: the learner may be exploring).
  const continueRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (state.status === 'checkpoint' && scene.kind === 'narrated') continueRef.current?.focus();
  }, [state.status, scene.kind]);

  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || isTypingTarget(e.target))
      return;
    const onButton = e.target instanceof HTMLButtonElement;
    switch (e.key) {
      case ' ':
      case 'k':
        if (onButton && e.key === ' ') return; // let the button handle its own activation
        e.preventDefault();
        dispatch({ type: state.status === 'checkpoint' ? 'continue' : 'togglePlay' });
        break;
      case 'ArrowRight':
        e.preventDefault();
        dispatch({ type: 'next' });
        break;
      case 'ArrowLeft':
        e.preventDefault();
        dispatch({ type: 'prev' });
        break;
      case 'r':
        dispatch({ type: 'replay' });
        break;
    }
  });
  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKeyDown(e);
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const name = componentName(scene);
  const atCheckpoint = state.status === 'checkpoint';
  const doneCount = state.completed.filter(Boolean).length;

  return (
    <div className="tm-player" data-theme={theme}>
      <header className="tm-header">
        <div className="tm-heading">
          <h1 className="tm-title">{lesson.title}</h1>
          <p className="tm-subtitle">{lesson.description}</p>
        </div>
        <button
          type="button"
          className="tm-icon-button"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
      </header>

      <nav className="tm-scenes" aria-label="Scenes">
        <p className="tm-scenes-count">
          {doneCount} of {lesson.scenes.length} completed
        </p>
        <ol>
          {lesson.scenes.map((s, i) => {
            const current = i === state.sceneIndex;
            const done = state.completed[i];
            return (
              <li key={s.id}>
                <button
                  type="button"
                  className="tm-scene-button"
                  data-current={current || undefined}
                  data-done={done || undefined}
                  aria-current={current ? 'step' : undefined}
                  onClick={() => dispatch({ type: 'goto', index: i })}
                >
                  <span className="tm-scene-marker" aria-hidden="true">
                    {done ? <Icon name="check" /> : i + 1}
                  </span>
                  <span className="tm-scene-label">
                    {s.title}
                    {done && <span className="tm-visually-hidden"> (completed)</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <main className="tm-main">
        <h2 className="tm-scene-title" aria-live="polite">
          <span className="tm-visually-hidden">
            Scene {state.sceneIndex + 1} of {lesson.scenes.length}:{' '}
          </span>
          {scene.title}
        </h2>

        <SceneContext.Provider value={sceneValue}>
          <NarrationContext.Provider value={narration}>
            <div className="tm-stage" data-kind={scene.kind}>
              <Stage key={scene.id} Component={components[name]} name={name} />
            </div>
          </NarrationContext.Provider>
        </SceneContext.Provider>

        <p
          className="tm-caption"
          aria-live={segment?.src ? 'off' : 'polite'}
          data-empty={!segment || atCheckpoint || undefined}
        >
          {segment && !atCheckpoint ? segment.text : ''}
        </p>

        {atCheckpoint && (
          <section className="tm-checkpoint" aria-label="Checkpoint">
            {state.finished ? (
              <>
                <p className="tm-checkpoint-prompt">Lesson complete. Nice work!</p>
                <button
                  type="button"
                  className="tm-primary"
                  onClick={() => dispatch({ type: 'goto', index: 0 })}
                >
                  Start over
                </button>
              </>
            ) : (
              <>
                {scene.checkpoint.prompt && (
                  <p className="tm-checkpoint-prompt">{scene.checkpoint.prompt}</p>
                )}
                <button
                  ref={continueRef}
                  type="button"
                  className="tm-primary"
                  onClick={() => dispatch({ type: 'continue' })}
                >
                  {isLast ? 'Finish' : 'Continue'}
                </button>
              </>
            )}
          </section>
        )}
      </main>

      <div className="tm-controls" role="toolbar" aria-label="Playback">
        <button
          type="button"
          className="tm-icon-button"
          onClick={() => dispatch({ type: 'prev' })}
          disabled={state.sceneIndex === 0}
          aria-label="Previous scene"
          aria-keyshortcuts="ArrowLeft"
        >
          <Icon name="prev" />
        </button>
        <button
          type="button"
          className="tm-icon-button tm-play"
          onClick={() => dispatch({ type: 'togglePlay' })}
          disabled={atCheckpoint}
          aria-label={playing ? 'Pause' : 'Play'}
          aria-keyshortcuts="Space"
        >
          <Icon name={playing ? 'pause' : 'play'} />
        </button>
        <button
          type="button"
          className="tm-icon-button"
          onClick={() => dispatch({ type: 'replay' })}
          aria-label="Replay scene"
          aria-keyshortcuts="R"
        >
          <Icon name="replay" />
        </button>
        <button
          type="button"
          className="tm-icon-button"
          onClick={() => dispatch({ type: 'next' })}
          disabled={isLast}
          aria-label="Next scene"
          aria-keyshortcuts="ArrowRight"
        >
          <Icon name="next" />
        </button>
        <input
          className="tm-seek"
          type="range"
          min={0}
          max={duration || 1}
          step={0.05}
          value={state.time}
          disabled={duration === 0}
          onChange={(e) => dispatch({ type: 'seek', time: Number(e.target.value) })}
          aria-label="Scene position"
          aria-valuetext={`${formatTime(state.time)} of ${formatTime(duration)}`}
        />
        <span className="tm-time" aria-hidden="true">
          {formatTime(state.time)} / {formatTime(duration)}
        </span>
      </div>
    </div>
  );
}
