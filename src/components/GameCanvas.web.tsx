import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { childPhoto, dadPhoto, momPhoto } from '../config/assets';
import { PLAYER_Y_RATIO, ROAD_SIDE_PADDING_RATIO } from '../game/constants';
import { laneCenterX } from '../game/engine';
import type { GameState, ParentKind } from '../game/types';
import { colors } from '../theme/colors';

function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  const s = 18 * scale;
  return (
    <View style={[styles.cloudGroup, { left: x - s, top: y - s }]}>
      <View style={[styles.cloudPuff, { width: s * 2, height: s * 2, borderRadius: s }]} />
      <View style={[styles.cloudPuff, { width: s * 1.5, height: s * 1.5, borderRadius: s * 0.75, left: -s * 0.7, top: s * 0.2 }]} />
      <View style={[styles.cloudPuff, { width: s * 1.6, height: s * 1.6, borderRadius: s * 0.8, left: s * 0.5, top: s * 0.15 }]} />
    </View>
  );
}

function HeartCollectible({ x, y, size, parent }: { x: number; y: number; size: number; parent: ParentKind }) {
  const photo = parent === 'dad' ? dadPhoto : momPhoto;
  const photoSize = size * 0.62;
  return (
    <View style={[styles.heartWrap, { left: x - size / 2, top: y - size / 2, width: size, height: size }]}>
      <Text style={[styles.heartEmoji, { fontSize: size }]}>❤️</Text>
      <Image
        source={photo}
        style={[
          styles.heartPhoto,
          {
            width: photoSize,
            height: photoSize,
            borderRadius: photoSize / 2,
            left: (size - photoSize) / 2,
            top: (size - photoSize) / 2,
          },
        ]}
        contentFit="contain"
      />
    </View>
  );
}

function Car({ x, y, laneWidth }: { x: number; y: number; laneWidth: number }) {
  const w = laneWidth * 0.36;
  const bodyH = w * 0.26;
  const photoW = w * 0.88;
  const photoH = w * 1.02;
  const totalH = photoH + bodyH;
  const left = x - w / 2;
  const top = y - totalH / 2;
  const bodyY = top + photoH - bodyH * 0.15;

  return (
    <View style={[styles.carUnit, { left, top, width: w, height: totalH }]}>
      <View style={[styles.photoFrame, { width: photoW, height: photoH, borderRadius: 10, alignSelf: 'center' }]}>
        <Image source={childPhoto} style={styles.photoImage} contentFit="contain" />
      </View>
      <View style={[styles.carBody, { width: w * 0.84, height: bodyH, borderRadius: 8, marginTop: -bodyH * 0.12, alignSelf: 'center' }]}>
        <View style={[styles.carShine, { width: '60%', height: bodyH * 0.35, borderRadius: 4 }]} />
        <View style={[styles.wheel, { width: w * 0.18, height: w * 0.18, borderRadius: w * 0.09, left: w * 0.06, bottom: -w * 0.06 }]} />
        <View style={[styles.wheel, { width: w * 0.18, height: w * 0.18, borderRadius: w * 0.09, right: w * 0.06, bottom: -w * 0.06 }]} />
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

  return (
    <View style={[styles.canvas, { width: w, height: h }]}>
      <LinearGradient colors={[colors.skyTop, colors.skyBottom]} style={StyleSheet.absoluteFill} />

      {state.clouds.map((cloud, i) => (
        <Cloud key={i} x={cloud.x} y={cloud.y} scale={cloud.scale} />
      ))}

      <View style={[styles.hill, styles.hillBack, { top: h * 0.22, height: 80 }]} />
      <View style={[styles.hill, styles.hillFront, { top: h * 0.26, height: 60 }]} />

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

      {[1, 2].map((laneIndex) => {
        const x = roadLeft + laneWidth * laneIndex - 2;
        const dashes = [];
        for (let y = state.roadTop - 40 + ((dashOffset * 1.6) % 70); y < h + 40; y += 70) {
          dashes.push(
            <View key={`${laneIndex}-${y}`} style={[styles.dash, { left: x, top: y, height: 36 }]} />,
          );
        }
        return dashes;
      })}

      {state.entities.map((entity) => {
        const ex = laneCenterX(entity.lane, state);
        if (entity.type === 'banana') {
          const size = laneWidth * 0.5;
          return (
            <Text key={entity.id} style={[styles.banana, { left: ex - size / 2, top: entity.y - size / 2, fontSize: size }]}>
              🍌
            </Text>
          );
        }
        return (
          <HeartCollectible
            key={entity.id}
            x={ex}
            y={entity.y}
            size={laneWidth * 0.58}
            parent={entity.parent ?? 'dad'}
          />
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

      <Car x={state.playerX} y={playerY} laneWidth={laneWidth} />
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    overflow: 'hidden',
    position: 'relative',
  },
  cloudGroup: {
    position: 'absolute',
  },
  cloudPuff: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  hill: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },
  hillBack: {
    backgroundColor: colors.grassDark,
  },
  hillFront: {
    backgroundColor: colors.grass,
  },
  roadEdge: {
    position: 'absolute',
    backgroundColor: colors.roadEdge,
  },
  road: {
    position: 'absolute',
    backgroundColor: colors.road,
  },
  dash: {
    position: 'absolute',
    width: 4,
    backgroundColor: colors.laneLine,
    opacity: 0.85,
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
  heartPhoto: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#FFEBEE',
  },
  particle: {
    position: 'absolute',
  },
  carUnit: {
    position: 'absolute',
    alignItems: 'center',
  },
  photoFrame: {
    overflow: 'hidden',
    backgroundColor: '#E3F2FD',
    borderWidth: 3,
    borderColor: '#FFFFFF',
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
});
