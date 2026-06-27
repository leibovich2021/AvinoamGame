import { Image, StyleSheet, Text, View } from 'react-native';
import { childPhoto, familyPhoto } from '../config/assets';
import { HEART_SIZE_RATIO, PLAYER_Y_RATIO, ROAD_SIDE_PADDING_RATIO } from '../game/constants';
import { laneCenterX } from '../game/engine';
import type { GameState } from '../game/types';
import { colors } from '../theme/colors';

function depthScale(y: number, state: GameState): number {
  const t = Math.min(1, Math.max(0, (y - state.roadTop) / Math.max(state.roadHeight, 1)));
  return 0.78 + t * 0.28;
}

function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  const s = 18 * scale;
  return (
    <View style={[styles.cloudGroup, { left: x - s, top: y - s }]}>
      <View style={[styles.cloudPuff, styles.cloudShadow, { width: s * 2.1, height: s * 0.45, borderRadius: s, top: s * 1.5 }]} />
      <View style={[styles.cloudPuff, { width: s * 2, height: s * 2, borderRadius: s }]} />
      <View style={[styles.cloudPuff, { width: s * 1.5, height: s * 1.5, borderRadius: s * 0.75, left: -s * 0.7, top: s * 0.2 }]} />
      <View style={[styles.cloudPuff, { width: s * 1.6, height: s * 1.6, borderRadius: s * 0.8, left: s * 0.5, top: s * 0.15 }]} />
    </View>
  );
}

function HeartCollectible({ x, y, size }: { x: number; y: number; size: number }) {
  const photoW = size * 0.82;
  const photoH = size * 0.96;

  return (
    <View style={[styles.heartWrap, { left: x - size / 2, top: y - size / 2, width: size, height: size }]}>
      <Text style={[styles.heartEmoji, { fontSize: size * 1.08 }]}>❤️</Text>
      <View
        style={[
          styles.heartPhotoFrame,
          {
            width: photoW,
            height: photoH,
            borderRadius: photoW * 0.12,
            left: (size - photoW) / 2,
            top: (size - photoH) / 2 + size * 0.03,
          },
        ]}
      >
        <Image source={familyPhoto} style={styles.heartPhotoImage} resizeMode="contain" />
      </View>
    </View>
  );
}

function Car({ x, y, laneWidth, scale }: { x: number; y: number; laneWidth: number; scale: number }) {
  const w = laneWidth * 0.36 * 3 * scale;
  const bodyH = w * 0.26;
  const photoW = w * 0.88;
  const photoH = w * 1.02;
  const totalH = photoH + bodyH;
  const left = x - w / 2;
  const top = y - totalH / 2;

  return (
    <View style={[styles.carUnit, { left, top, width: w, height: totalH }]}>
      <View
        style={[
          styles.carShadow,
          {
            width: w * 0.72,
            height: w * 0.14,
            borderRadius: w * 0.07,
            left: w * 0.14,
            top: totalH - w * 0.04,
          },
        ]}
      />
      <View style={[styles.photoFrame, { width: photoW, height: photoH, borderRadius: 10, alignSelf: 'center' }]}>
        <Image source={childPhoto} style={styles.photoImage} resizeMode="cover" />
      </View>
      <View style={[styles.carBody, { width: w * 0.84, height: bodyH, borderRadius: 8, marginTop: -bodyH * 0.12, alignSelf: 'center' }]}>
        <View style={[styles.carShine, { width: '60%', height: bodyH * 0.35, borderRadius: 4 }]} />
        <View style={[styles.wheel, styles.wheelLeft, { width: w * 0.18, height: w * 0.18, borderRadius: w * 0.09, left: w * 0.06, bottom: -w * 0.06 }]} />
        <View style={[styles.wheel, styles.wheelRight, { width: w * 0.18, height: w * 0.18, borderRadius: w * 0.09, right: w * 0.06, bottom: -w * 0.06 }]} />
      </View>
    </View>
  );
}

export default function GameCanvas({ state }: { state: GameState }) {
  const { screenWidth: w, screenHeight: h } = state;
  const roadLeft = w * ROAD_SIDE_PADDING_RATIO;
  const roadWidth = w * (1 - ROAD_SIDE_PADDING_RATIO * 2);
  const laneWidth = roadWidth / 3;
  const playerY = h * PLAYER_Y_RATIO;
  const dashOffset = state.roadOffset;
  const playerScale = depthScale(playerY, state);

  return (
    <View style={[styles.canvas, { width: w, height: h }]}>
      <View style={[StyleSheet.absoluteFill, styles.skyGradientTop]} />
      <View style={[styles.skyGradientBottom, { top: h * 0.18, height: h * 0.2 }]} />

      {state.clouds.map((cloud, i) => (
        <Cloud key={i} x={cloud.x} y={cloud.y} scale={cloud.scale} />
      ))}

      <View style={[styles.hill, styles.hillBack, styles.hillShadow, { top: h * 0.22, height: 80 }]} />
      <View style={[styles.hill, styles.hillBack, { top: h * 0.22, height: 80 }]} />
      <View style={[styles.hill, styles.hillFront, { top: h * 0.26, height: 60 }]} />

      <View
        style={[
          styles.roadEdge,
          styles.roadDepth,
          { left: roadLeft - 10, top: state.roadTop + 8, width: roadWidth + 20, height: state.roadHeight + 40 },
        ]}
      />
      <View
        style={[
          styles.roadEdge,
          { left: roadLeft - 6, top: state.roadTop, width: roadWidth + 12, height: state.roadHeight + 40 },
        ]}
      />
      <View
        style={[
          styles.road,
          { left: roadLeft, top: state.roadTop, width: roadWidth, height: state.roadHeight + 40 },
        ]}
      />
      <View
        style={[
          styles.roadShine,
          { left: roadLeft + roadWidth * 0.08, top: state.roadTop, width: roadWidth * 0.18, height: state.roadHeight + 40 },
        ]}
      />

      {[1, 2].map((laneIndex) => {
        const x = roadLeft + laneWidth * laneIndex - 2;
        const dashes = [];
        for (let y = state.roadTop - 40 + ((dashOffset * 1.6) % 70); y < h + 40; y += 70) {
          const dashScale = depthScale(y, state);
          dashes.push(
            <View
              key={`${laneIndex}-${y}`}
              style={[
                styles.dash,
                {
                  left: x,
                  top: y,
                  height: 36 * dashScale,
                  opacity: 0.55 + dashScale * 0.35,
                },
              ]}
            />,
          );
        }
        return dashes;
      })}

      {state.entities.map((entity) => {
        const ex = laneCenterX(entity.lane, state);
        const scale = depthScale(entity.y, state);

        if (entity.type === 'banana') {
          const size = laneWidth * 0.5 * scale;
          return (
            <Text
              key={entity.id}
              style={[
                styles.banana,
                {
                  left: ex - size / 2,
                  top: entity.y - size / 2,
                  fontSize: size,
                  opacity: 0.85 + scale * 0.15,
                },
              ]}
            >
              🍌
            </Text>
          );
        }

        return (
          <View
            key={entity.id}
            style={{
              position: 'absolute',
              left: ex,
              top: entity.y,
              transform: [{ scale }],
            }}
          >
            <HeartCollectible x={0} y={0} size={laneWidth * HEART_SIZE_RATIO} />
          </View>
        );
      })}

      {state.particles.map((p) => (
        <View
          key={p.id}
          style={[
            styles.particle,
            {
              left: p.x - p.size,
              top: p.y - p.size,
              width: p.size * 2 * (p.life / 0.8),
              height: p.size * 2 * (p.life / 0.8),
              borderRadius: p.size,
              backgroundColor: p.color,
              opacity: p.life,
            },
          ]}
        />
      ))}

      <Car x={state.playerX} y={playerY} laneWidth={laneWidth} scale={playerScale} />
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    overflow: 'hidden',
    position: 'relative',
  },
  skyGradientTop: {
    backgroundColor: colors.skyTop,
  },
  skyGradientBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: colors.skyBottom,
    opacity: 0.55,
  },
  cloudGroup: {
    position: 'absolute',
  },
  cloudPuff: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  cloudShadow: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  hill: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },
  hillShadow: {
    top: 4,
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  hillBack: {
    backgroundColor: colors.grassDark,
  },
  hillFront: {
    backgroundColor: colors.grass,
  },
  roadDepth: {
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  roadEdge: {
    position: 'absolute',
    backgroundColor: colors.roadEdge,
  },
  road: {
    position: 'absolute',
    backgroundColor: colors.road,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  roadShine: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  dash: {
    position: 'absolute',
    width: 4,
    backgroundColor: colors.laneLine,
    borderRadius: 2,
  },
  banana: {
    position: 'absolute',
  },
  heartWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartEmoji: {
    position: 'absolute',
  },
  heartPhotoFrame: {
    position: 'absolute',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    backgroundColor: '#FFEBEE',
  },
  heartPhotoImage: {
    width: '100%',
    height: '100%',
  },
  particle: {
    position: 'absolute',
  },
  carUnit: {
    position: 'absolute',
    alignItems: 'center',
  },
  carShadow: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  photoFrame: {
    overflow: 'hidden',
    backgroundColor: '#E3F2FD',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  carBody: {
    backgroundColor: colors.carBody,
    borderWidth: 2,
    borderColor: colors.carBodyDark,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  carShine: {
    alignSelf: 'center',
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  wheel: {
    position: 'absolute',
    backgroundColor: colors.wheel,
    borderWidth: 2,
    borderColor: '#ECEFF1',
  },
  wheelLeft: {
    shadowColor: '#000',
    shadowOffset: { width: -1, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  wheelRight: {
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
});
