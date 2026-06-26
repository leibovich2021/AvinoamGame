export type Lane = 0 | 1 | 2;
export type GamePhase = 'menu' | 'playing' | 'gameover';

export type CollectibleType = 'banana' | 'heart';
export type ParentKind = 'dad' | 'mom';

export interface Entity {
  id: number;
  lane: Lane;
  y: number;
  type: CollectibleType;
  parent?: ParentKind;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export interface Cloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
}

export interface GameState {
  phase: GamePhase;
  playerLane: Lane;
  targetLane: Lane;
  playerX: number;
  entities: Entity[];
  particles: Particle[];
  clouds: Cloud[];
  bananas: number;
  hearts: number;
  highScore: number;
  speed: number;
  roadOffset: number;
  spawnTimer: number;
  entityId: number;
  particleId: number;
  elapsed: number;
  laneWidth: number;
  roadTop: number;
  roadHeight: number;
  screenWidth: number;
  screenHeight: number;
  cheerMessage: string;
  cheerUntil: number;
  lastMilestone: number;
  nextSpawn: CollectibleType;
  nextHeartParent: ParentKind;
}
