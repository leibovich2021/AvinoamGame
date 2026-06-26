import { Audio, type AVPlaybackStatus } from 'expo-av';
import { useCallback, useEffect, useRef, useState } from 'react';
import { backgroundPlaylist } from '../config/assets';

const MUSIC_VOLUME = 0.45;

export function useBackgroundMusic(shouldPlay: boolean) {
  const soundRef = useRef<Audio.Sound | null>(null);
  const trackIndexRef = useRef(0);
  const shouldPlayRef = useRef(shouldPlay);
  const mutedRef = useRef(false);
  const loadingRef = useRef(false);
  const [muted, setMuted] = useState(false);
  const [ready, setReady] = useState(false);

  shouldPlayRef.current = shouldPlay;
  mutedRef.current = muted;

  const playCurrentTrack = useCallback(async (index: number) => {
    if (loadingRef.current) return;
    loadingRef.current = true;

    try {
      await soundRef.current?.unloadAsync().catch(() => {});

      const { sound } = await Audio.Sound.createAsync(backgroundPlaylist[index], {
        isLooping: false,
        volume: MUSIC_VOLUME,
        shouldPlay: false,
      });

      sound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
        if (!status.isLoaded || !status.didJustFinish) return;
        if (!shouldPlayRef.current || mutedRef.current) return;

        trackIndexRef.current = (index + 1) % backgroundPlaylist.length;
        playCurrentTrack(trackIndexRef.current);
      });

      soundRef.current = sound;
      trackIndexRef.current = index;

      if (shouldPlayRef.current && !mutedRef.current) {
        await sound.playAsync();
      }
    } catch {
      // המשחק ממשיך בלי מוזיקה
    } finally {
      loadingRef.current = false;
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
        });
        if (!mounted) return;
        setReady(true);
        await playCurrentTrack(0);
      } catch {
        // ignore
      }
    })();

    return () => {
      mounted = false;
      soundRef.current?.unloadAsync().catch(() => {});
      soundRef.current = null;
    };
  }, [playCurrentTrack]);

  useEffect(() => {
    const sound = soundRef.current;
    if (!sound || !ready) return;

    (async () => {
      try {
        if (shouldPlay && !muted) {
          const status = (await sound.getStatusAsync()) as AVPlaybackStatus;
          if (status.isLoaded && !status.isPlaying) {
            await sound.playAsync();
          }
        } else {
          await sound.pauseAsync();
        }
      } catch {
        // ignore
      }
    })();
  }, [shouldPlay, muted, ready]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      mutedRef.current = next;
      const sound = soundRef.current;
      if (!sound) return next;

      (async () => {
        try {
          if (next) {
            await sound.pauseAsync();
          } else if (shouldPlayRef.current) {
            await sound.playAsync();
          }
        } catch {
          // ignore
        }
      })();

      return next;
    });
  }, []);

  return { muted, toggleMute };
}
