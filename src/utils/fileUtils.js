const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/webm',
  'audio/mp4',
  'audio/aac',
  'audio/x-m4a',
];

function readAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      if (commaIndex === -1) {
        reject(new Error('Could not read file contents.'));
        return;
      }
      resolve({
        dataUrl: result,
        base64: result.slice(commaIndex + 1),
      });
    };
    reader.onerror = () => reject(new Error('Failed to read the selected file.'));
    reader.readAsDataURL(file);
  });
}

export async function processImageUpload(file) {
  if (!file) {
    throw new Error('No image file selected.');
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Please upload a PNG, JPG, or WEBP screenshot/photo.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image is too large. Please choose an image under 8 MB.');
  }
  const { dataUrl, base64 } = await readAsBase64(file);
  return {
    name: file.name,
    size: file.size,
    mimeType: file.type === 'image/jpg' ? 'image/jpeg' : file.type,
    data: base64,
    previewUrl: dataUrl,
  };
}

export async function processAudioUpload(file) {
  if (!file) {
    throw new Error('No audio file selected.');
  }
  const lowerName = (file.name || '').toLowerCase();
  const hasSupportedExt = /\.(mp3|wav|ogg|webm|m4a|aac)$/i.test(lowerName);
  if (!ALLOWED_AUDIO_TYPES.includes(file.type) && !hasSupportedExt) {
    throw new Error('Please upload an MP3, WAV, M4A, OGG, or WEBM audio recording.');
  }
  if (file.size > MAX_AUDIO_BYTES) {
    throw new Error('Audio file is too large. Please choose a recording under 10 MB.');
  }
  const { dataUrl, base64 } = await readAsBase64(file);
  const resolvedMime =
    file.type && file.type.startsWith('audio/')
      ? file.type === 'audio/mp3'
        ? 'audio/mpeg'
        : file.type
      : 'audio/mpeg';

  return {
    name: file.name,
    size: file.size,
    mimeType: resolvedMime,
    data: base64,
    previewUrl: dataUrl,
  };
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
