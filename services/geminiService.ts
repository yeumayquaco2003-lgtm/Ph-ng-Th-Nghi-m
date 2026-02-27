
import { GoogleGenAI, Modality, GenerateContentResponse, ThinkingLevel } from "@google/genai";

export class GeminiService {
  private audioContext: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;

  private getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  private async callWithRetry<T>(fn: () => Promise<T>, retries = 6, delay = 1500): Promise<T> {
    try {
      return await fn();
    } catch (error: any) {
      const errorStr = JSON.stringify(error).toLowerCase();
      
      // Handle "Requested entity was not found" by prompting for key reset if needed
      // (This is handled in the UI layer usually, but we should be aware)
      
      const isQuotaError = errorStr.includes('429') || 
                          errorStr.includes('resource_exhausted') || 
                          errorStr.includes('quota_exceeded') ||
                          errorStr.includes('limit');
      
      if (isQuotaError && retries > 0) {
        const backoff = delay * (1.5 + Math.random());
        console.warn(`[Gemini] Quota hit. Retrying in ${backoff.toFixed(0)}ms... (${retries} retries left)`);
        await new Promise(resolve => setTimeout(resolve, backoff));
        return this.callWithRetry(fn, retries - 1, delay * 2);
      }
      throw error;
    }
  }

  async explainReaction(reactants: string[], products: string[], observation: string, stoichiometry?: any): Promise<string> {
    const prompt = `Bạn là Thầy Quốc Anh. Trả lời SIÊU TỐC, NGẮN GỌN.
        Học sinh vừa trộn: ${reactants.join(' + ')}.
        Hiện tượng: ${observation}.
        Yêu cầu: Giải thích hiện tượng trong 1-2 câu cực kỳ súc tích. Không chào hỏi.`;

    try {
      const ai = this.getAI();
      const response = await this.callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { 
          temperature: 0.1,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
        }
      }));
      return response.text || "Thầy đã ghi nhận hiện tượng.";
    } catch (e: any) {
      return "Hiện tượng thật thú vị! Em hãy quan sát kỹ nhé.";
    }
  }

  async *streamExplainReaction(reactants: string[], products: string[], observation: string): AsyncGenerator<string> {
    const prompt = `Bạn là Thầy Quốc Anh. Trả lời CHỚP NHOÁNG, MAX 20 TỪ.
        Học sinh trộn: ${reactants.join(' + ')}. Hiện tượng: ${observation}.
        Mô tả hiện tượng chính.`;

    try {
      const ai = this.getAI();
      const result = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { 
          temperature: 0.1,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
        }
      });

      for await (const chunk of result) {
        if (chunk.text) yield chunk.text;
      }
    } catch (e) {
      yield "Hiện tượng thật thú vị!";
    }
  }

  async *streamHint(currentSetup: string): AsyncGenerator<string> {
    const prompt = `Bạn là Thầy Quốc Anh. Phân tích NHANH cơ chế cho: ${currentSetup}. 
    Trả lời súc tích, tối đa 2 đoạn ngắn.`;

    try {
      const ai = this.getAI();
      const result = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { 
          temperature: 0.2,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
        }
      });

      for await (const chunk of result) {
        if (chunk.text) yield chunk.text;
      }
    } catch (e) {
      yield "Hệ phản ứng này rất thú vị!";
    }
  }

  async generateDiagram(reactionDescription: string): Promise<string | null> {
    const prompt = `Tạo một sơ đồ minh họa (diagram) hoặc hình ảnh mô phỏng cơ chế phản ứng hóa học cho: ${reactionDescription}. 
    YÊU CẦU:
    1. Sử dụng TIẾNG VIỆT cho tất cả các nhãn (labels) và chú thích trong hình.
    2. Hình ảnh cần rõ ràng, mang tính giáo dục, hiển thị các phân tử hoặc sự thay đổi trạng thái. 
    3. Phong cách: Minh họa khoa học, hiện đại, dễ hiểu cho học sinh KHTN 8, 9.`;

    try {
      const ai = this.getAI();
      const response = await this.callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
          }
        }
      }));

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    } catch (e) {
      console.error("Error generating diagram:", e);
    }
    return null;
  }

  async stopSpeech(): Promise<void> {
    if (this.currentSource) {
      try {
        this.currentSource.stop();
        this.currentSource.disconnect();
      } catch (e) {
        // Ignored
      }
      this.currentSource = null;
    }
  }

  async generateSpeech(text: string, onEnded?: () => void): Promise<void> {
    try {
      await this.stopSpeech();
      const audioBuffer = await this.fetchAudioBuffer(text);
      if (audioBuffer) {
        this.playAudioBuffer(audioBuffer, onEnded);
      }
    } catch (error: any) {
      console.error("Lỗi TTS:", error);
      if (onEnded) onEnded();
    }
  }

  async fetchAudioBuffer(text: string): Promise<AudioBuffer | null> {
    try {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      const ai = this.getAI();
      const response = await this.callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Thầy Quốc Anh giảng bài (thân thiện, rõ ràng): ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Puck' },
            },
          },
        },
      }));

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio && this.audioContext) {
        return await this.decodeAudioData(this.decodeBase64(base64Audio), this.audioContext);
      }
    } catch (e) {
      console.error("Error fetching audio buffer:", e);
    }
    return null;
  }

  playAudioBuffer(buffer: AudioBuffer, onEnded?: () => void): void {
    if (!this.audioContext) return;
    
    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audioContext.destination);
    
    source.onended = () => {
      this.currentSource = null;
      if (onEnded) onEnded();
    };

    this.currentSource = source;
    source.start();
  }

  private decodeBase64(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  private async decodeAudioData(data: Uint8Array, ctx: AudioContext): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const numChannels = 1;
    const sampleRate = 24000;
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

  async analyzeDetailedReaction(currentSetup: string): Promise<string> {
    const prompt = `Bạn là Thầy Quốc Anh. Hãy phân tích CHUYÊN SÂU cơ chế hóa học, các liên kết bị bẻ gãy, ứng dụng thực tế và lưu ý an toàn cho hệ: ${currentSetup}. 
    KHÔNG DÙNG LATEX. Trả lời chi tiết bằng tiếng Việt trong 3 đoạn văn ngắn. Tập trung vào bản chất hóa học.`;

    try {
      const ai = this.getAI();
      const response = await this.callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { 
          temperature: 0.4,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
        }
      }));
      return response.text || "Thầy đang phân tích các liên kết trong bình...";
    } catch (e: any) {
      return "Hệ phản ứng này có cơ chế khá phức tạp, em hãy thử tìm hiểu về năng lượng hoạt hóa và liên kết hóa học nhé!";
    }
  }

  async getHint(currentSetup: string): Promise<string> {
    return this.analyzeDetailedReaction(currentSetup);
  }

  async *askQuestion(question: string, context?: string): AsyncGenerator<string> {
    const prompt = `Bạn là Thầy Quốc Anh. Trả lời SIÊU TỐC, SÚC TÍCH.
    Bối cảnh: ${context || 'Trống'}.
    Câu hỏi: ${question}
    Yêu cầu: Trả lời ngắn gọn, tối đa 2-3 câu. Không dùng LaTeX.`;

    try {
      const ai = this.getAI();
      const result = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { 
          temperature: 0.2,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }
        }
      });

      for await (const chunk of result) {
        if (chunk.text) yield chunk.text;
      }
    } catch (e) {
      console.error("Ask Question Error:", e);
      yield "Thầy chưa nghe rõ, em có thể nhắc lại được không?";
    }
  }
}

export const geminiService = new GeminiService();
