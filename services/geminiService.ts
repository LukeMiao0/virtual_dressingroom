import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const dataUrlToBlob = (dataUrl: string): { data: string, mimeType: string } => {
    const parts = dataUrl.split(',');
    const mimeType = parts[0].match(/:(.*?);/)?.[1] || 'application/octet-stream';
    const data = parts[1];
    return { data, mimeType };
}

export const generateClothingSwapImage = async (
  personImage: string,
  clothingImage: string
): Promise<string[]> => {
  const model = 'gemini-2.5-flash-image-preview';

  const personImageBlob = dataUrlToBlob(personImage);
  const clothingImageBlob = dataUrlToBlob(clothingImage);
  
  // Helper function to generate a single view
  const generateImageView = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: personImageBlob.data,
              mimeType: personImageBlob.mimeType,
            },
          },
          {
            inlineData: {
              data: clothingImageBlob.data,
              mimeType: clothingImageBlob.mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    if (response.candidates && response.candidates.length > 0) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64ImageBytes: string = part.inlineData.data;
          const mimeType = part.inlineData.mimeType;
          return `data:${mimeType};base64,${base64ImageBytes}`;
        }
      }
    }
    throw new Error('未能從 API 回應中找到生成的圖片');
  };

  // Specific prompt for the front view
  const frontPrompt = '任務：虛擬試衣。將第二張圖片（服裝）的正面樣式，穿在第一張圖片（人物）上，生成一張新的【正面圖】。請務必保持人物的臉部、髮型和背景不變，只替換服裝。';
  
  // Specific prompt for the back view
  const backPrompt = '任務：虛擬試衣。想像第二張圖片（服裝）的背面樣式，並將其穿在第一張圖片（人物）上，生成一張新的【背面圖】。人物需要轉身，展示服裝的背面效果。請保持人物的髮型和背景與原圖一致。';

  // Run both requests in parallel for efficiency
  const [frontImage, backImage] = await Promise.all([
    generateImageView(frontPrompt),
    generateImageView(backPrompt)
  ]);
  
  if (!frontImage || !backImage) {
      throw new Error('生成正面或背面圖片時失敗');
  }

  return [frontImage, backImage];
};