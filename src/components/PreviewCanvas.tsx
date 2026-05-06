import { useEffect, useRef } from 'react';
import { drawFrame } from '../utils/canvasRenderer';
import type { MouseClickFx, RecorderSettings } from '../types';

export default function PreviewCanvas(props:{screenVideo:HTMLVideoElement|null; webcamVideo:HTMLVideoElement|null; settings:RecorderSettings; webcamRect:{x:number;y:number;size:number}; mouse:{x:number;y:number;active:boolean}; clicks:MouseClickFx[]; canvasRef:React.RefObject<HTMLCanvasElement>;}){
  const raf = useRef<number>();
  useEffect(()=>{
    const tick = ()=>{
      const c = props.canvasRef.current;
      if (c && props.screenVideo) {
        const ctx = c.getContext('2d');
        if (ctx) drawFrame({ctx,canvas:c,screenVideo:props.screenVideo,webcamVideo:props.webcamVideo??undefined,settings:props.settings,webcamRect:props.webcamRect,mouse:props.mouse,clicks:props.clicks});
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return ()=>raf.current && cancelAnimationFrame(raf.current);
  },[props]);
  return <canvas ref={props.canvasRef} width={1280} height={720} className="preview"/>;
}
