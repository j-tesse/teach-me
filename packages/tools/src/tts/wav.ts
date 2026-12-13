/** Minimal PCM/WAV helpers (16-bit little-endian PCM, as returned by Gemini TTS). */

export interface PcmFormat {
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
}

export const GEMINI_PCM: PcmFormat = { sampleRate: 24000, channels: 1, bitsPerSample: 16 };

/** Parses e.g. `audio/L16;codec=pcm;rate=24000` (falls back to Gemini's defaults). */
export function parsePcmMimeType(mimeType: string | undefined): PcmFormat {
  const rate = /rate=(\d+)/i.exec(mimeType ?? '')?.[1];
  const channels = /channels=(\d+)/i.exec(mimeType ?? '')?.[1];
  return {
    ...GEMINI_PCM,
    ...(rate ? { sampleRate: Number(rate) } : {}),
    ...(channels ? { channels: Number(channels) } : {}),
  };
}

/** Wraps raw PCM in a 44-byte RIFF/WAVE header. */
export function pcmToWav(pcm: Uint8Array, format: PcmFormat = GEMINI_PCM): Uint8Array {
  const { sampleRate, channels, bitsPerSample } = format;
  const blockAlign = (channels * bitsPerSample) / 8;
  const out = new Uint8Array(44 + pcm.length);
  const v = new DataView(out.buffer);
  const ascii = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(offset + i, s.charCodeAt(i));
  };
  ascii(0, 'RIFF');
  v.setUint32(4, 36 + pcm.length, true);
  ascii(8, 'WAVE');
  ascii(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, channels, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * blockAlign, true);
  v.setUint16(32, blockAlign, true);
  v.setUint16(34, bitsPerSample, true);
  ascii(36, 'data');
  v.setUint32(40, pcm.length, true);
  out.set(pcm, 44);
  return out;
}

/** Duration in seconds, read from the WAV's `fmt ` and `data` chunks. */
export function wavDuration(wav: Uint8Array): number {
  const v = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  const tag = (offset: number) => String.fromCharCode(...wav.subarray(offset, offset + 4));
  if (wav.length < 12 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE') {
    throw new Error('Not a RIFF/WAVE file');
  }
  let byteRate: number | undefined;
  for (let p = 12; p + 8 <= wav.length;) {
    const id = tag(p);
    const size = v.getUint32(p + 4, true);
    if (id === 'fmt ') byteRate = v.getUint32(p + 16, true);
    if (id === 'data') {
      if (!byteRate) throw new Error('WAV data chunk before fmt chunk');
      return Math.min(size, wav.length - p - 8) / byteRate;
    }
    p += 8 + size + (size % 2);
  }
  throw new Error('WAV has no data chunk');
}
