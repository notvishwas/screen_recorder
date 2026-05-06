import type { RecorderStatus } from '../types';

export default function RecorderControls({ status, onStart, onPause, onResume, onStop }: { status: RecorderStatus; onStart:()=>void; onPause:()=>void; onResume:()=>void; onStop:()=>void; }) {
  return <div className="controls">
    {status === 'idle' || status === 'stopped' ? <button className="btn primary" onClick={onStart}>● Start Recording</button> : null}
    {status === 'recording' ? <button className="btn" onClick={onPause}>⏸ Pause</button> : null}
    {status === 'paused' ? <button className="btn primary" onClick={onResume}>▶ Resume</button> : null}
    {(status === 'recording' || status === 'paused') ? <button className="btn danger" onClick={onStop}>■ Stop</button> : null}
  </div>;
}
