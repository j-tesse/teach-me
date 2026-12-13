import { GoogleGenAI } from '@google/genai';
import { parsePcmMimeType, pcmToWav } from './wav.js';

export interface TtsRequest {
  text: string;
  voice: string;
  style?: string;
}

/** Text-to-speech backend. Kept tiny so tests can substitute a fake. */
export interface TtsClient {
  /** Model id; part of the cache key, so changing it regenerates audio. */
  readonly model: string;
  /** Returns a complete WAV file. */
  synthesize(req: TtsRequest): Promise<Uint8Array>;
}

export const DEFAULT_TTS_MODEL = 'gemini-3.8-flash-tts';

/** Gemini's TTS models take delivery instructions as a prompt prefix. */
export function ttsPrompt({ text, style }: TtsRequest): string {
  const s = style?.trim().replace(/[\s:]+$/, '');
  return s ? `${s}: ${text}` : text;
}

export class GeminiTtsClient implements TtsClient {
  private readonly ai: GoogleGenAI;

  constructor(
    apiKey: string,
    readonly model: string = DEFAULT_TTS_MODEL,
  ) {
    this.ai = new GoogleGenAI({ apiKey });
  }

  async synthesize(req: TtsRequest): Promise<Uint8Array> {
    const res = await this.ai.models.generateContent({
      model: this.model,
      contents: [{ role: 'user', parts: [{ text: ttsPrompt(req) }] }],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: req.voice } } },
      },
    });
    const part = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    const data = part?.inlineData?.data;
    if (!data) {
      const reason = res.candidates?.[0]?.finishReason ?? res.promptFeedback?.blockReason;
      throw new Error(`Gemini TTS returned no audio${reason ? ` (${reason})` : ''}`);
    }
    const bytes = new Uint8Array(Buffer.from(data, 'base64'));
    const mime = part.inlineData?.mimeType;
    // Gemini returns raw 16-bit PCM (audio/L16); wrap it unless it's already WAV.
    return mime?.includes('wav') ? bytes : pcmToWav(bytes, parsePcmMimeType(mime));
  }
}
