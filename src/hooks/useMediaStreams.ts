import { useRef, useState } from 'react';
import { stopStream } from '../utils/media';

export function useMediaStreams() {
  const [error, setError] = useState<string | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const webcamStreamRef = useRef<MediaStream | null>(null);

  const getScreenStream = async (withSystemAudio: boolean) => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'always' },
        audio: withSystemAudio
      });
      screenStreamRef.current = stream;
      return stream;
    } catch (e) {
      setError('Screen capture permission denied or unavailable.');
      throw e;
    }
  };

  const getWebcamStream = async (mic: boolean) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: mic });
      webcamStreamRef.current = stream;
      return stream;
    } catch (e) {
      setError('Webcam/microphone permission denied or unavailable.');
      throw e;
    }
  };

  const cleanup = () => {
    stopStream(screenStreamRef.current);
    stopStream(webcamStreamRef.current);
    screenStreamRef.current = null;
    webcamStreamRef.current = null;
  };

  return { error, setError, getScreenStream, getWebcamStream, cleanup, screenStreamRef, webcamStreamRef };
}
