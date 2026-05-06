import type { MouseClickFx, RecorderSettings } from '../types';

interface DrawArgs {
  ctx: CanvasRenderingContext2D;
  canvas: HTMLCanvasElement;
  screenVideo: HTMLVideoElement;
  webcamVideo?: HTMLVideoElement;
  settings: RecorderSettings;
  webcamRect: { x: number; y: number; size: number };
  mouse: { x: number; y: number; active: boolean };
  clicks: MouseClickFx[];
}

export const drawFrame = ({ ctx, canvas, screenVideo, webcamVideo, settings, webcamRect, mouse, clicks }: DrawArgs) => {
  const { width, height } = canvas;
  const pad = settings.canvasPadding;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = settings.backgroundColor;
  ctx.fillRect(0, 0, width, height);

  const targetX = pad;
  const targetY = pad;
  const targetW = width - pad * 2;
  const targetH = height - pad * 2;

  if (settings.frameEnabled) {
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(targetX - 8, targetY - 8, targetW + 16, targetH + 16);
  }

  if (settings.zoomOnMouse && mouse.active) {
    const z = settings.zoomLevel;
    const srcW = screenVideo.videoWidth / z;
    const srcH = screenVideo.videoHeight / z;
    const sx = Math.max(0, Math.min(screenVideo.videoWidth - srcW, mouse.x * (screenVideo.videoWidth / targetW) - srcW / 2));
    const sy = Math.max(0, Math.min(screenVideo.videoHeight - srcH, mouse.y * (screenVideo.videoHeight / targetH) - srcH / 2));
    ctx.drawImage(screenVideo, sx, sy, srcW, srcH, targetX, targetY, targetW, targetH);
  } else {
    ctx.drawImage(screenVideo, targetX, targetY, targetW, targetH);
  }

  if (settings.clickHighlight) {
    clicks.forEach((click) => {
      const age = performance.now() - click.startedAt;
      if (age > 600) return;
      const progress = age / 600;
      const radius = 12 + progress * 30;
      ctx.strokeStyle = `rgba(56,189,248,${1 - progress})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(targetX + click.x, targetY + click.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  if (settings.webcamEnabled && webcamVideo) {
    const { x, y, size } = webcamRect;
    ctx.save();
    if (settings.webcamShape === 'circle') {
      ctx.beginPath();
      ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
      ctx.clip();
    } else {
      const r = 24;
      ctx.beginPath();
      ctx.roundRect(x, y, size, size * 0.75, r);
      ctx.clip();
    }
    ctx.drawImage(webcamVideo, x, y, size, settings.webcamShape === 'circle' ? size : size * 0.75);
    ctx.restore();
  }
};
