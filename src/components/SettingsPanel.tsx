import type { RecorderSettings } from '../types';

interface Props { settings: RecorderSettings; onChange: (next: RecorderSettings) => void; }
export default function SettingsPanel({ settings, onChange }: Props) {
  const set = <K extends keyof RecorderSettings>(k: K, v: RecorderSettings[K]) => onChange({ ...settings, [k]: v });
  return <aside className="panel">{[
    ['Webcam','webcamEnabled'],['Microphone','micEnabled'],['System audio','systemAudioEnabled'],['Click highlight','clickHighlight'],['Zoom on mouse','zoomOnMouse'],['Frame','frameEnabled']
  ].map(([label,key])=> (
    <div key={key} className="row">
      <span>{label}</span>
      <label className="toggle-switch">
        <input type="checkbox" checked={settings[key as keyof RecorderSettings] as boolean} onChange={e=>set(key as keyof RecorderSettings,e.target.checked as never)} />
        <span className="slider"></span>
      </label>
    </div>
  ))}
  <div className="row"><span>Zoom</span><input type="range" min={1} max={2} step={0.1} value={settings.zoomLevel} onChange={e=>set('zoomLevel',Number(e.target.value))}/></div>
  <div className="row"><span>Webcam size</span><input type="range" min={120} max={320} value={settings.webcamSize} onChange={e=>set('webcamSize',Number(e.target.value))}/></div>
  <div className="row"><span>Padding</span><input type="range" min={0} max={80} value={settings.canvasPadding} onChange={e=>set('canvasPadding',Number(e.target.value))}/></div>
  <div className="row"><span>Background</span><input type="color" value={settings.backgroundColor} onChange={e=>set('backgroundColor',e.target.value)}/></div>
  <div className="row"><span>Shape</span><select value={settings.webcamShape} onChange={e=>set('webcamShape',e.target.value as 'circle'|'rounded')}><option value="circle">Circle</option><option value="rounded">Rounded</option></select></div>
  <div className="row"><span>Quality</span><select value={settings.quality} onChange={e=>set('quality',e.target.value as 'low'|'medium'|'high')}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
  </aside>;
}
