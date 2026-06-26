import {
  BANANA_CHEERS,
  CHEER_MESSAGES,
  HEART_CHEERS,
  MILESTONE_MESSAGES,
} from '../config/assets';
import {
  BANANA_COLLECT_RADIUS,
  BANANA_POINTS,
  BASE_SPEED,
  ENTITY_HIT_RADIUS,
  HEART_COLLECT_RADIUS,
  HEART_POINTS,
  LANE_CHANGE_SPEED,
  LANE_COUNT,
  MAX_COLLECTIBLES_ON_SCREEN,
  MAX_SPEED,
  MILESTONE_EVERY,
  PLAYER_Y_RATIO,
  ROAD_SIDE_PADDING_RATIO,
  ROAD_TOP_RATIO,
  SPAWN_INTERVAL_MIN,
  SPAWN_INTERVAL_START,
  SPEED_RAMP,
} from './constants';
import type { Cloud, CollectibleType, Entity, GamePhase, GameState, Lane, ParentKind, Particle } from './types';

let nextEntityId = 1;
let nextParticleId = 1;

export function laneCenterX(lane: Lane, state: GameState): number {
  const roadLeft = state.screenWidth * ROAD_SIDE_PADDING_RATIO;
  const roadWidth = state.screenWidth * (1 - ROAD_SIDE_PADDING_RATIO * 2);
  const laneWidth = roadWidth / LANE_COUNT;
  return roadLeft + laneWidth * lane + laneWidth / 2;
}

export function createInitialClouds(width: number, height: number): Cloud[] {
  return Array.from({ length: 6 }, (_, i) => ({
    x: (width / 6) * i + Math.random() * 60,
    y: height * (0.04 + Math.random() * 0.12),
    scale: 0.8 + Math.random() * 0.7,
    speed: 12 + Math.random() * 16,
  }));
}

export function createGameState(width: number, height: number, highScore = 0): GameState {
  const laneWidth = (width * (1 - ROAD_SIDE_PADDING_RATIO * 2)) / LANE_COUNT;
  const state: GameState = {
    phase: 'menu',
    playerLane: 1,
    targetLane: 1,
    playerX: 0,
    entities: [],
    particles: [],
    clouds: createInitialClouds(width, height),
    bananas: 0,
    hearts: 0,
    highScore,
    speed: BASE_SPEED,
    roadOffset: 0,
    spawnTimer: 1.5,
    entityId: nextEntityId,
    particleId: nextParticleId,
    elapsed: 0,
    laneWidth,
    roadTop: height * ROAD_TOP_RATIO,
    roadHeight: height * (1 - ROAD_TOP_RATIO),
    screenWidth: width,
    screenHeight: height,
    cheerMessage: '',
    cheerUntil: 0,
    lastMilestone: 0,
    nextSpawn: 'banana',
    nextHeartParent: 'dad',
  };
  state.playerX = laneCenterX(1, state);
  return state;
}

function spawnInterval(elapsed: number): number {
  const t = Math.min(elapsed / 120, 1);
  return SPAWN_INTERVAL_START - t * (SPAWN_INTERVAL_START - SPAWN_INTERVAL_MIN);
}

function pickLane(existing: Entity[]): Lane {
  const occupied = new Set(existing.map((e) => e.lane));
  const free: Lane[] = [];
  for (let i = 0; i < LANE_COUNT; i++) {
    if (!occupied.has(i as Lane)) free.push(i as Lane);
  }
  if (free.length === 0) return Math.floor(Math.random() * LANE_COUNT) as Lane;
  return free[Math.floor(Math.random() * free.length)];
}

function toggleHeartParent(parent: ParentKind): ParentKind {
  return parent === 'dad' ? 'mom' : 'dad';
}

function spawnEntity(state: GameState): void {
  if (state.entities.length >= MAX_COLLECTIBLES_ON_SCREEN) return;

  const lane = pickLane(state.entities);

  if (state.nextSpawn === 'banana') {
    state.entities.push({
      id: state.entityId++,
      lane,
      y: -60,
      type: 'banana',
    });
    state.nextSpawn = 'heart';
    return;
  }

  state.entities.push({
    id: state.entityId++,
    lane,
    y: -60,
    type: 'heart',
    parent: state.nextHeartParent,
  });
  state.nextHeartParent = toggleHeartParent(state.nextHeartParent);
  state.nextSpawn = 'banana';
}

function burstParticles(state: GameState, x: number, y: number, color: string, count = 14): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = 60 + Math.random() * 100;
    state.particles.push({
      id: state.particleId++,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.6 + Math.random() * 0.4,
      color,
      size: 5 + Math.random() * 6,
    });
  }
}

function rectsOverlap(
  ax: number,
  ay: number,
  ar: number,
  bx: number,
  by: number,
  br: number,
): boolean {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy) < ar + br;
}

function setCheer(state: GameState, message?: string): void {
  const text = message ?? CHEER_MESSAGES[Math.floor(Math.random() * CHEER_MESSAGES.length)];
  state.cheerMessage = text;
  const isBigWin = text.includes('🏆') || text.includes('👑') || text.includes('🌟');
  state.cheerUntil = state.elapsed + (isBigWin ? 2.2 : 1.5);
}

function bananaCheer(): string {
  return BANANA_CHEERS[Math.floor(Math.random() * BANANA_CHEERS.length)];
}

function heartCheer(parent: ParentKind): string {
  const list = HEART_CHEERS[parent];
  return list[Math.floor(Math.random() * list.length)];
}

function totalCollected(state: GameState): number {
  return state.bananas + state.hearts;
}

export interface GameEvents {
  onBananaCollected?: () => void;
  onHeartCollected?: () => void;
  onMilestone?: () => void;
}

export function updateGame(state: GameState, dt: number, events: GameEvents = {}): GamePhase {
  if (state.phase !== 'playing') return state.phase;

  state.elapsed += dt;
  state.speed = Math.min(BASE_SPEED + state.elapsed * SPEED_RAMP, MAX_SPEED);
  state.roadOffset = (state.roadOffset + state.speed * dt) % 80;

  for (const cloud of state.clouds) {
    cloud.x += cloud.speed * dt;
    if (cloud.x > state.screenWidth + 80) {
      cloud.x = -80;
      cloud.y = state.screenHeight * (0.04 + Math.random() * 0.12);
    }
  }

  const targetX = laneCenterX(state.targetLane, state);
  state.playerX += (targetX - state.playerX) * Math.min(1, LANE_CHANGE_SPEED * dt);

  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnEntity(state);
    state.spawnTimer = spawnInterval(state.elapsed);
  }

  const playerY = state.screenHeight * PLAYER_Y_RATIO;
  const toRemove = new Set<number>();

  for (const entity of state.entities) {
    entity.y += state.speed * dt;

    if (entity.y > state.screenHeight + 80) {
      toRemove.add(entity.id);
      continue;
    }

    const ex = laneCenterX(entity.lane, state);
    const collectRadius = entity.type === 'banana' ? BANANA_COLLECT_RADIUS : HEART_COLLECT_RADIUS;

    if (!rectsOverlap(state.playerX, playerY, ENTITY_HIT_RADIUS, ex, entity.y, collectRadius)) {
      continue;
    }

    if (entity.type === 'banana') {
      state.bananas += BANANA_POINTS;
      burstParticles(state, ex, entity.y, '#FFE082', 16);
      setCheer(state, bananaCheer());
      events.onBananaCollected?.();
    } else {
      state.hearts += HEART_POINTS;
      burstParticles(state, ex, entity.y, '#FF8A80', 18);
      setCheer(state, heartCheer(entity.parent ?? 'dad'));
      events.onHeartCollected?.();
    }

    const total = totalCollected(state);
    state.highScore = Math.max(state.highScore, total);
    const milestone = Math.floor(total / MILESTONE_EVERY);
    if (milestone > state.lastMilestone) {
      state.lastMilestone = milestone;
      setCheer(state, MILESTONE_MESSAGES[milestone % MILESTONE_MESSAGES.length]);
      events.onMilestone?.();
    }

    toRemove.add(entity.id);
  }

  state.entities = state.entities.filter((e) => !toRemove.has(e.id));

  state.particles = state.particles
    .map((p) => ({
      ...p,
      x: p.x + p.vx * dt,
      y: p.y + p.vy * dt,
      vy: p.vy + 280 * dt,
      life: p.life - dt,
    }))
    .filter((p) => p.life > 0);

  return 'playing';
}

export function startGame(state: GameState): void {
  const { screenWidth, screenHeight, highScore } = state;
  const fresh = createGameState(screenWidth, screenHeight, highScore);
  Object.assign(state, fresh, {
    phase: 'playing',
    highScore,
    cheerMessage: 'יאללה אבינועם! 🍌❤️',
    cheerUntil: 2,
    nextSpawn: 'banana' as CollectibleType,
    nextHeartParent: 'dad' as ParentKind,
  });
}

export function moveLane(state: GameState, direction: -1 | 1): void {
  if (state.phase !== 'playing') return;
  const next = Math.max(0, Math.min(LANE_COUNT - 1, state.targetLane + direction)) as Lane;
  state.targetLane = next;
  state.playerLane = next;
}

export function setLane(state: GameState, lane: Lane): void {
  if (state.phase !== 'playing') return;
  state.targetLane = lane;
  state.playerLane = lane;
}

export function resizeGame(state: GameState, width: number, height: number): void {
  state.screenWidth = width;
  state.screenHeight = height;
  state.laneWidth = (width * (1 - ROAD_SIDE_PADDING_RATIO * 2)) / LANE_COUNT;
  state.roadTop = height * ROAD_TOP_RATIO;
  state.roadHeight = height * (1 - ROAD_TOP_RATIO);
  state.playerX = laneCenterX(state.targetLane, state);
}
