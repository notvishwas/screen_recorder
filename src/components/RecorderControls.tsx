import type { RecorderStatus } from '../types';

export default function RecorderControls({ status, onStart, onPause, onResume, onStop }: { status: RecorderStatus; onStart:()=>void; onPause:()=>void; onResume:()=>void; onStop:()=>void; }) {
  return <div className="controls">
    {status === 'idle' || status === 'stopped' ? <button onClick={onStart}>Start</button> : null}
    {status === 'recording' ? <button onClick={onPause}>Pause</button> : null}
    {status === 'paused' ? <button onClick={onResume}>Resume</button> : null}
    {(status === 'recording' || status === 'paused') ? <button className="danger" onClick={onStop}>Stop</button> : null}
  </div>;
}
