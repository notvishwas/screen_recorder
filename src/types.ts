export type RecorderStatus = 'idle' | 'recording' | 'paused' | 'stopped';
export type WebcamShape = 'circle' | 'rounded';
export interface RecorderSettings {
  webcamEnabled: boolean;
  micEnabled: boolean;
  systemAudioEnabled: boolean;
  clickHighlight: boolean;
  zoomOnMouse: boolean;
  zoomLevel: number;
  backgroundColor: string;
  webcamSize: number;
  webcamShape: WebcamShape;
  canvasPadding: number;
  quality: 'low' | 'medium' | 'high';
  frameEnabled: boolean;
}
export interface MouseClickFx { x: number; y: number; startedAt: number; }
