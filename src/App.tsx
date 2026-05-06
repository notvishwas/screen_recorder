import { useMemo, useRef, useState } from 'react';
import PreviewCanvas from './components/PreviewCanvas';
import RecorderControls from './components/RecorderControls';
import SettingsPanel from './components/SettingsPanel';
import { useMediaStreams } from './hooks/useMediaStreams';
import { useScreenRecorder } from './hooks/useScreenRecorder';
import { isSupported, stopStream } from './utils/media';
import type { MouseClickFx, RecorderSettings } from './types';

const defaultSettings: RecorderSettings = { webcamEnabled:false,micEnabled:true,systemAudioEnabled:true,clickHighlight:true,zoomOnMouse:false,zoomLevel:1.2,backgroundColor:'#0b1220',webcamSize:180,webcamShape:'circle',canvasPadding:24,quality:'high',frameEnabled:true };

export default function App(){
  const [settings,setSettings]=useState(defaultSettings);
  const media=useMediaStreams();
  const recorder=useScreenRecorder(settings);
  const [screenVideo,setScreenVideo]=useState<HTMLVideoElement|null>(null);
  const [webcamVideo,setWebcamVideo]=useState<HTMLVideoElement|null>(null);
  const [webcamRect,setWebcamRect]=useState({x:1030,y:520,size:settings.webcamSize});
  const [mouse,setMouse]=useState({x:0,y:0,active:false});
  const [clicks,setClicks]=useState<MouseClickFx[]>([]);
  const [dragging,setDragging]=useState(false);
  const canvasRef=useRef<HTMLCanvasElement>(null);

  const previewUrl = useMemo(()=>recorder.blob?URL.createObjectURL(recorder.blob):'', [recorder.blob]);

  const start = async()=>{
    if (!isSupported()) return recorder.setError('Browser does not support required APIs.');
    try {
      const display = await media.getScreenStream(settings.systemAudioEnabled);
      const displayVideo = document.createElement('video'); displayVideo.srcObject = display; displayVideo.muted=true; await displayVideo.play();
      setScreenVideo(displayVideo);

      let webcam: MediaStream | undefined;
      if (settings.webcamEnabled || settings.micEnabled) webcam = await media.getWebcamStream(settings.micEnabled);
      let webcamVid: HTMLVideoElement | null = null;
      if (settings.webcamEnabled && webcam) { webcamVid = document.createElement('video'); webcamVid.srcObject=webcam; webcamVid.muted=true; await webcamVid.play(); setWebcamVideo(webcamVid); }

      const canvasStream = canvasRef.current!.captureStream(30);
      if (settings.micEnabled && webcam) webcam.getAudioTracks().forEach(t=>canvasStream.addTrack(t));
      if (settings.systemAudioEnabled) display.getAudioTracks().forEach(t=>canvasStream.addTrack(t));
      recorder.start(canvasStream);
      display.getVideoTracks()[0].addEventListener('ended', ()=>recorder.stop());
    } catch {}
  };

  const stop = ()=>{ recorder.stop(); media.cleanup(); stopStream(screenVideo?.srcObject as MediaStream | null); stopStream(webcamVideo?.srcObject as MediaStream | null); };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>)=>{
    const rect=e.currentTarget.getBoundingClientRect();
    const x=((e.clientX-rect.left)/rect.width)*1280; const y=((e.clientY-rect.top)/rect.height)*720;
    setMouse({x,y,active:true});
    if(dragging) setWebcamRect(w=>({...w,x:Math.max(0,Math.min(1280-w.size,x-w.size/2)),y:Math.max(0,Math.min(720-w.size,y-w.size/2))}));
  };

  return <div className="app"><h1>Screen Recorder Studio</h1>
    <div className="layout">
      <SettingsPanel settings={settings} onChange={(next)=>{setSettings(next);setWebcamRect(v=>({...v,size:next.webcamSize}));}} />
      <main className="main">
        <div className="status-bar">
          <div className={`status-dot ${recorder.status === 'recording' ? 'recording' : ''}`}></div>
          {recorder.status === 'idle' ? 'Ready to record' : `${recorder.status.charAt(0).toUpperCase() + recorder.status.slice(1)} • ${recorder.duration}s`}
        </div>
        <div className="canvas-wrap" onPointerDown={()=>setDragging(true)} onPointerUp={()=>setDragging(false)}>
          <PreviewCanvas screenVideo={screenVideo} webcamVideo={webcamVideo} settings={settings} webcamRect={webcamRect} mouse={mouse} clicks={clicks} canvasRef={canvasRef} />
          <canvas className="capture-layer" onPointerMove={onPointerMove} onPointerLeave={()=>setMouse((m)=>({...m,active:false}))} onClick={()=>setClicks(c=>[...c,{x:mouse.x,y:mouse.y,startedAt:performance.now()}].slice(-20))} width={1280} height={720} />
        </div>
        <RecorderControls status={recorder.status} onStart={start} onPause={recorder.pause} onResume={recorder.resume} onStop={stop} />
        {(media.error || recorder.error || recorder.systemAudioWarning) && <p className="error">{media.error || recorder.error || recorder.systemAudioWarning}</p>}
        {previewUrl && <section className="recorded-section"><video src={previewUrl} controls className="recorded" /><p style={{color: 'var(--text-muted)'}}>Size: {(recorder.blob!.size/1024/1024).toFixed(2)} MB</p><a href={previewUrl} download="recording.webm" className="download-btn">Download WebM</a></section>}
      </main>
    </div>
  </div>;
}
