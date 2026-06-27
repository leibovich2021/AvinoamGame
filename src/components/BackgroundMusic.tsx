import { setAudioModeAsync, useAudioPlaylist } from 'expo-audio';
import { useEffect } from 'react';
import { backgroundPlaylist } from '../config/assets';

const MUSIC_VOLUME = 0.5;

export default function BackgroundMusic({ muted }: { muted: boolean }) {
  const playlist = useAudioPlaylist({
    sources: [...backgroundPlaylist],
    loop: 'all',
  });

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: 'doNotMix',
    }).catch(() => {});
  }, []);

  useEffect(() => {
    playlist.volume = MUSIC_VOLUME;

    if (muted) {
      playlist.pause();
      return;
    }

    playlist.play();
  }, [muted, playlist]);

  return null;
}
