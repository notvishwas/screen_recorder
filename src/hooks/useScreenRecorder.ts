import { useEffect, useRef, useState } from 'react';
import type { RecorderSettings, RecorderStatus } from '../types';
import { bitrateForQuality, getSupportedMimeType, stopStream } from '../utils/media';

export function useScreenRecorder(settings: RecorderSettings) {
  const [status, setStatus] = useState<RecorderStatus>('idle');
  const [duration, setDuration] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [systemAudioWarning, setSystemAudioWarning] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  const start = (stream: MediaStream) => {
    try {
      setBlob(null);
      setDuration(0);
      chunksRef.current = [];
      if (settings.systemAudioEnabled && stream.getAudioTracks().length === 0) {
        setSystemAudioWarning('System/tab audio is not available in this browser/context.');
      } else {
        setSystemAudioWarning(null);
      }
      const recorder = new MediaRecorder(stream, {
        mimeType: getSupportedMimeType(),
        videoBitsPerSecond: bitrateForQuality(settings.quality)
      });
      streamRef.current = stream;
      recorderRef.current = recorder;
      recorder.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      recorder.onstop = () => {
        setBlob(new Blob(chunksRef.current, { type: 'video/webm' }));
        setStatus('stopped');
      };
      recorder.start(200);
      timerRef.current = window.setInterval(() => setDuration((d) => d + 1), 1000);
      setStatus('recording');
    } catch {
      setError('Failed to start recording.');
    }
  };

  const pause = () => {
    recorderRef.current?.pause();
    setStatus('paused');
  };
  const resume = () => {
    recorderRef.current?.resume();
    setStatus('recording');
  };
  const stop = () => {
    recorderRef.current?.stop();
    if (timerRef.current) window.clearInterval(timerRef.current);
    stopStream(streamRef.current);
  };

  useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    stopStream(streamRef.current);
  }, []);

  return { status, duration, blob, error, systemAudioWarning, start, pause, resume, stop, setError };
}
