export const isSupported = () =>
  !!(navigator.mediaDevices?.getDisplayMedia && window.MediaRecorder);

export const mimeCandidates = [
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm'
];

export const getSupportedMimeType = () =>
  mimeCandidates.find((type) => MediaRecorder.isTypeSupported(type)) ?? 'video/webm';

export const bitrateForQuality = (quality: 'low' | 'medium' | 'high') => {
  if (quality === 'low') return 2_000_000;
  if (quality === 'high') return 8_000_000;
  return 4_000_000;
};

export const stopStream = (stream?: MediaStream | null) => {
  stream?.getTracks().forEach((t) => t.stop());
};
