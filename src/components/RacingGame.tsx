import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { childPhoto, DRIVER_NAME } from '../config/assets';
import {
  createGameState,
  moveLane,
  resizeGame,
  setLane,
  startGame,
  updateGame,
} from '../game/engine';
import type { GamePhase, GameState, Lane } from '../game/types';
import { colors } from '../theme/colors';
import BackgroundMusic from './BackgroundMusic';
import GameCanvas from './GameCanvas';

function LaneButton({ label, onPress, color }: { label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.laneButton,
        color ? { backgroundColor: color } : null,
        pressed && styles.laneButtonPressed,
      ]}
    >
      <Text style={styles.laneButtonText}>{label}</Text>
    </Pressable>
  );
}

export default function RacingGame() {
  const { width, height } = useWindowDimensions();
  const gameRef = useRef<GameState>(createGameState(width, height));
  const [phase, setPhase] = useState<GamePhase>('menu');
  const [, setFrame] = useState(0);
  const [muted, setMuted] = useState(false);
  const rafRef = useRef<number | null>(null);

  const bumpFrame = useCallback(() => setFrame((f) => f + 1), []);
  const toggleMute = useCallback(() => setMuted((prev) => !prev), []);

  const swipeLane = useCallback(
    (direction: -1 | 1) => {
      if (gameRef.current.phase !== 'playing') return;
      moveLane(gameRef.current, direction);
      bumpFrame();
    },
    [bumpFrame],
  );

  useEffect(() => {
    resizeGame(gameRef.current, width, height);
    bumpFrame();
  }, [width, height, bumpFrame]);

  useEffect(() => {
    if (phase !== 'playing') {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      return;
    }

    const state = gameRef.current;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      updateGame(state, dt, {
        onBananaCollected: () => {},
        onHeartCollected: () => {},
        onMilestone: () => {},
      });
      bumpFrame();
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, bumpFrame]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (phase !== 'playing') return;
      if (event.key === 'ArrowLeft' || event.key === 'a') swipeLane(-1);
      else if (event.key === 'ArrowRight' || event.key === 'd') swipeLane(1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, swipeLane]);

  const state = gameRef.current;
  const showCheer = phase === 'playing' && state.elapsed < state.cheerUntil && state.cheerMessage.length > 0;

  if (width <= 0 || height <= 0) {
    return (
      <View style={[styles.root, styles.loading]}>
        <Text style={styles.title}>🏎️ מירוץ של {DRIVER_NAME}!</Text>
      </View>
    );
  }

  const handleStart = () => {
    startGame(gameRef.current);
    setPhase('playing');
    bumpFrame();
  };

  const handleLane = (lane: Lane) => {
    setLane(gameRef.current, lane);
    bumpFrame();
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 20,
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx < -25) swipeLane(-1);
        else if (gesture.dx > 25) swipeLane(1);
      },
    }),
  ).current;

  return (
    <View style={styles.root}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.skyTop }]} />
      <View style={styles.gameArea} {...panResponder.panHandlers}>
        <GameCanvas state={state} />
      </View>

      {phase === 'playing' && <BackgroundMusic muted={muted} />}

      {phase === 'playing' && (
        <Pressable onPress={toggleMute} style={styles.muteButton}>
          <Text style={styles.muteButtonText}>{muted ? '🔇' : '🔊'}</Text>
        </Pressable>
      )}

      {phase === 'playing' && (
        <View style={styles.hud} pointerEvents="none">
          <View style={styles.scoreRow}>
            <View style={styles.scorePill}>
              <Text style={styles.scoreLabel}>🍌 {state.bananas}</Text>
            </View>
            <View style={styles.scorePill}>
              <Text style={styles.scoreLabel}>❤️ {state.hearts}</Text>
            </View>
          </View>
          <Text style={styles.winLabel}>תמיד מנצח! 🏆</Text>
        </View>
      )}

      {showCheer && (
        <View style={styles.cheerBanner} pointerEvents="none">
          <Text style={styles.cheerText}>{state.cheerMessage}</Text>
        </View>
      )}

      {phase === 'playing' && (
        <View style={styles.laneControls}>
          <LaneButton label="⬅️" onPress={() => handleLane(Math.max(0, gameRef.current.targetLane - 1) as Lane)} color={colors.button} />
          <LaneButton label="🍌" onPress={() => handleLane(1)} color={colors.buttonAlt} />
          <LaneButton label="➡️" onPress={() => handleLane(Math.min(2, gameRef.current.targetLane + 1) as Lane)} color={colors.button} />
        </View>
      )}

      {phase === 'menu' && (
        <View style={styles.overlay}>
          <View style={styles.menuPhotoFrame}>
            <Image source={childPhoto} style={styles.menuPhoto} resizeMode="contain" />
          </View>
          <Text style={styles.title}>🏎️ מירוץ של {DRIVER_NAME}!</Text>
          <Text style={styles.subtitle}>אסוף בננות ולבבות של אמא ואבא! 🍌❤️</Text>
          <Pressable onPress={handleStart} style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}>
            <Text style={styles.primaryButtonText}>יאללה נוסעים! 🚗</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.skyTop,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  gameArea: {
    flex: 1,
  },
  muteButton: {
    position: 'absolute',
    top: 48,
    right: 16,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.hudShadow,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  muteButtonText: {
    fontSize: 24,
  },
  hud: {
    position: 'absolute',
    top: 48,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 6,
  },
  scoreRow: {
    flexDirection: 'row',
    gap: 10,
  },
  scorePill: {
    backgroundColor: colors.hudShadow,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 28,
  },
  scoreLabel: {
    color: colors.hudText,
    fontSize: 32,
    fontWeight: '900',
  },
  winLabel: {
    color: colors.accent,
    fontSize: 16,
    fontWeight: '800',
    textShadowColor: colors.hudShadow,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  cheerBanner: {
    position: 'absolute',
    top: '42%',
    alignSelf: 'center',
    backgroundColor: 'rgba(255,241,118,0.95)',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 24,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    zIndex: 20,
  },
  cheerText: {
    color: '#E65100',
    fontSize: 30,
    fontWeight: '900',
    textAlign: 'center',
  },
  laneControls: {
    position: 'absolute',
    bottom: 24,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  laneButton: {
    flex: 1,
    backgroundColor: colors.button,
    paddingVertical: 22,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  laneButtonPressed: {
    transform: [{ scale: 0.94 }],
    opacity: 0.9,
  },
  laneButtonText: {
    fontSize: 30,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  menuPhotoFrame: {
    width: 150,
    height: 190,
    borderRadius: 16,
    borderWidth: 5,
    borderColor: '#FFFFFF',
    backgroundColor: '#E3F2FD',
    overflow: 'hidden',
    marginBottom: 8,
  },
  menuPhoto: {
    width: '100%',
    height: '100%',
  },
  title: {
    color: colors.title,
    fontSize: 34,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    color: colors.title,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    opacity: 0.95,
  },
  primaryButton: {
    marginTop: 16,
    backgroundColor: colors.buttonAlt,
    paddingHorizontal: 40,
    paddingVertical: 20,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  primaryButtonPressed: {
    transform: [{ scale: 0.96 }],
  },
  primaryButtonText: {
    color: colors.buttonText,
    fontSize: 26,
    fontWeight: '900',
  },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
