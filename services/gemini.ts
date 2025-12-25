
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

export const generateLessonImage = async (prompt: string): Promise<string | null> => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `A clear educational illustration for children: ${prompt}. White background, professional style. IMPORTANT: Do not include any text, letters, or words in the image.` }]
      },
      config: {
        imageConfig: { aspectRatio: "1:1" }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    return null;
  }
};

export const generateAudio = async (text: string): Promise<string | null> => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say clearly in Telugu: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch (error) {
    return null;
  }
};

export interface VerificationResult {
  isCorrect: boolean;
  isTeluguScript: boolean;
}

export const verifyInput = async (input: string, expectedTelugu: string): Promise<VerificationResult> => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        Analyze the user input "${input}" against the target Telugu word "${expectedTelugu}".
        Check:
        1. Is it the correct Telugu script?
        2. Is it a correct Roman transliteration (ITRANS or Harvard-Kyoto style)?
        
        Respond in JSON:
        {
          "isCorrect": boolean,
          "isTeluguScript": boolean
        }
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isCorrect: { type: Type.BOOLEAN },
            isTeluguScript: { type: Type.BOOLEAN }
          },
          required: ["isCorrect", "isTeluguScript"]
        }
      }
    });
    
    return JSON.parse(response.text || '{"isCorrect":false,"isTeluguScript":false}');
  } catch (error) {
    return { isCorrect: false, isTeluguScript: false };
  }
};

export const verifySpeech = async (audioBase64: string, expectedText: string): Promise<boolean> => {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: audioBase64, mimeType: 'audio/webm' } },
          { text: `Did the speaker say "${expectedText}" in Telugu? Respond only with true or false.` }
        ]
      }
    });
    return response.text?.toLowerCase().includes('true') ?? false;
  } catch (error) {
    return false;
  }
};
