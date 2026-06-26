import {
  Canvas,
  Circle,
  Group,
  Image,
  LinearGradient,
  Path,
  RoundedRect,
  Skia,
  useImage,
  vec,
} from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';
import { childPhoto, dadPhoto, momPhoto } from '../config/assets';
import { PLAYER_Y_RATIO, ROAD_SIDE_PADDING_RATIO } from '../game/constants';
import { laneCenterX } from '../game/engine';
import type { GameState, ParentKind } from '../game/types';
import { colors } from '../theme/colors';

function CloudShape({ x, y, scale }: { x: number; y: number; scale: number }) {
  const s = 18 * scale;
  return (
    <Group>
      <Circle cx={x} cy={y} r={s} color="rgba(255,255,255,0.92)" />
      <Circle cx={x - s * 0.9} cy={y + s * 0.15} r={s * 0.75} color="rgba(255,255,255,0.88)" />
      <Circle cx={x + s * 0.95} cy={y + s * 0.1} r={s * 0.8} color="rgba(255,255,255,0.9)" />
    </Group>
  );
}

function drawHillPath(width: number, baseY: number, amplitude: number, phase: number) {
  const path = Skia.Path.Make();
  path.moveTo(0, baseY);
  const segments = 8;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = t * width;
    const y = baseY + Math.sin(t * Math.PI * 2 + phase) * amplitude;
    path.lineTo(x, y);
  }
  path.lineTo(width, baseY + 120);
  path.lineTo(0, baseY + 120);
  path.close();
  return path;
}

function CarShape({ x, y, laneWidth }: { x: number; y: number; laneWidth: number }) {
  const driverImage = useImage(childPhoto);
  const w = laneWidth * 0.36;
  const bodyH = w * 0.26;
  const photoW = w * 0.88;
  const photoH = w * 1.02;
  const totalH = photoH + bodyH;
  const left = x - w / 2;
  const top = y - totalH / 2;
  const photoX = left + (w - photoW) / 2;
  const photoY = top;
  const bodyY = top + photoH - bodyH * 0.15;
  const photoR = 10;
  const photoClip = Skia.Path.Make();
  photoClip.addRRect(Skia.RRectXY({ x: photoX, y: photoY, width: photoW, height: photoH }, photoR, photoR));

  return (
    <Group>
      <RoundedRect x={left - 1} y={bodyY + bodyH * 0.5} width={w + 2} height={bodyH * 0.45} r={5} color="rgba(0,0,0,0.15)" />
      <RoundedRect x={photoX - 2} y={photoY - 2} width={photoW + 4} height={photoH + 4} r={photoR + 2} color="#FFFFFF" />
      <RoundedRect x={photoX} y={photoY} width={photoW} height={photoH} r={photoR} color="#E3F2FD" />
      <Group clip={photoClip}>
        {driverImage && (
          <Image image={driverImage} x={photoX} y={photoY} width={photoW} height={photoH} fit="contain" />
        )}
      </Group>
      <RoundedRect x={left + w * 0.08} y={bodyY} width={w * 0.84} height={bodyH} r={8} color={colors.carBody}>
        <LinearGradient start={vec(left, bodyY)} end={vec(left + w, bodyY + bodyH)} colors={['#FF80AB', colors.carBody, colors.carBodyDark]} />
      </RoundedRect>
      <RoundedRect x={left + w * 0.2} y={bodyY + bodyH * 0.15} width={w * 0.6} height={bodyH * 0.35} r={4} color="rgba(255,255,255,0.45)" />
      <Circle cx={left + w * 0.22} cy={bodyY + bodyH * 0.88} r={w * 0.09} color={colors.wheel} />
      <Circle cx={left + w * 0.78} cy={bodyY + bodyH * 0.88} r={w * 0.09} color={colors.wheel} />
      <Circle cx={left + w * 0.22} cy={bodyY + bodyH * 0.88} r={w * 0.04} color="#ECEFF1" />
      <Circle cx={left + w * 0.78} cy={bodyY + bodyH * 0.88} r={w * 0.04} color="#ECEFF1" />
    </Group>
  );
}

function BananaShape({ x, y, size }: { x: number; y: number; size: number }) {
  const path = Skia.Path.Make();
  path.moveTo(x - size * 0.15, y - size * 0.5);
  path.quadTo(x + size * 0.55, y - size * 0.15, x + size * 0.2, y + size * 0.5);
  path.quadTo(x - size * 0.35, y + size * 0.2, x - size * 0.15, y - size * 0.5);
  path.close();
  return (
    <Group>
      <Circle cx={x} cy={y} r={size * 0.65} color="rgba(255,235,59,0.25)" />
      <Path path={path} color="#FFD54F" />
      <RoundedRect x={x - size * 0.42} y={y - size * 0.58} width={size * 0.18} height={size * 0.14} r={3} color="#8D6E63" />
    </Group>
  );
}

function HeartShape({ x, y, size, parent }: { x: number; y: number; size: number; parent: ParentKind }) {
  const photo = useImage(parent === 'dad' ? dadPhoto : momPhoto);
  const photoR = size * 0.34;
  const heart = Skia.Path.Make();
  heart.moveTo(x, y + size * 0.38);
  heart.cubicTo(x - size * 0.55, y - size * 0.05, x - size * 0.55, y - size * 0.42, x, y - size * 0.12);
  heart.cubicTo(x + size * 0.55, y - size * 0.42, x + size * 0.55, y - size * 0.05, x, y + size * 0.38);
  heart.close();
  const photoClip = Skia.Path.Make();
  photoClip.addCircle(x, y + size * 0.02, photoR);

  return (
    <Group>
      <Path path={heart} color="#FF5252" />
      <Path path={heart} color="rgba(255,255,255,0.25)" style="stroke" strokeWidth={3} />
      <Circle cx={x} cy={y + size * 0.02} r={photoR + 3} color="#FFFFFF" />
      <Group clip={photoClip}>
        {photo && (
          <Image
            image={photo}
            x={x - photoR}
            y={y + size * 0.02 - photoR}
            width={photoR * 2}
            height={photoR * 2}
            fit="contain"
          />
        )}
      </Group>
    </Group>
  );
}

export default function GameCanvas({ state }: { state: GameState }) {
  const { screenWidth: w, screenHeight: h } = state;
  const roadLeft = w * ROAD_SIDE_PADDING_RATIO;
  const roadWidth = w * (1 - ROAD_SIDE_PADDING_RATIO * 2);
  const laneWidth = roadWidth / 3;
  const playerY = h * PLAYER_Y_RATIO;
  const hill1 = drawHillPath(w, h * 0.22, 18, 0.4);
  const hill2 = drawHillPath(w, h * 0.26, 12, 1.2);
  const dashOffset = state.roadOffset;

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      <RoundedRect x={0} y={0} width={w} height={h} r={0}>
        <LinearGradient start={vec(0, 0)} end={vec(0, h)} colors={[colors.skyTop, colors.skyBottom]} />
      </RoundedRect>

      {state.clouds.map((cloud, i) => (
        <CloudShape key={i} x={cloud.x} y={cloud.y} scale={cloud.scale} />
      ))}

      <Path path={hill2} color={colors.grassDark} />
      <Path path={hill1} color={colors.grass} />

      <RoundedRect x={roadLeft - 6} y={state.roadTop} width={roadWidth + 12} height={state.roadHeight + 40} r={0} color={colors.roadEdge} />
      <RoundedRect x={roadLeft} y={state.roadTop} width={roadWidth} height={state.roadHeight + 40} r={0} color={colors.road} />

      {[1, 2].map((laneIndex) => {
        const x = roadLeft + laneWidth * laneIndex;
        const dashes = [];
        for (let y = state.roadTop - 40 + ((dashOffset * 1.6) % 70); y < h + 40; y += 70) {
          dashes.push(
            <RoundedRect key={`${laneIndex}-${y}`} x={x - 2} y={y} width={4} height={36} r={2} color={colors.laneLine} opacity={0.85} />,
          );
        }
        return dashes;
      })}

      {state.entities.map((entity) => {
        const ex = laneCenterX(entity.lane, state);
        if (entity.type === 'banana') {
          return <BananaShape key={entity.id} x={ex} y={entity.y} size={laneWidth * 0.22} />;
        }
        return (
          <HeartShape
            key={entity.id}
            x={ex}
            y={entity.y}
            size={laneWidth * 0.28}
            parent={entity.parent ?? 'dad'}
          />
        );
      })}

      {state.particles.map((p) => (
        <Circle key={p.id} cx={p.x} cy={p.y} r={p.size * (p.life / 0.8)} color={p.color} opacity={p.life} />
      ))}

      <CarShape x={state.playerX} y={playerY} laneWidth={laneWidth} />
    </Canvas>
  );
}
