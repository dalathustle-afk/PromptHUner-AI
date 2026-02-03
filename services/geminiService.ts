import { GoogleGenAI, Type } from "@google/genai";
import { PromptItem, PromptCategory } from "../types";

// Helper to get AI instance (always fresh to handle key updates)
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * RESEARCH MODE
 * Searches the web for trending prompts and categorizes them.
 */
export const researchPrompts = async (): Promise<Omit<PromptItem, 'id' | 'dateAdded' | 'isFavorite'>[]> => {
  const ai = getAI();
  
  // Using gemini-3-flash-preview for fast reasoning + search
  const model = 'gemini-3-flash-preview'; 

  const prompt = `
    Tìm kiếm 5-8 prompt AI đang thịnh hành và hữu ích đang được thảo luận trên các diễn đàn (Reddit, Twitter/X, Discord), blog hoặc trang web chia sẻ prompt trong 24 giờ qua.
    Tập trung tìm các prompt chất lượng cao, phức tạp.
    
    Đối với mỗi prompt tìm được, hãy phân loại nó vào chính xác một trong các nhóm sau:
    - Viết Sáng Tạo
    - Lập Trình & Kỹ Thuật
    - Kinh Doanh & Marketing
    - Nghệ Thuật & Thiết Kế
    - Sản Xuất Video
    - Giáo Dục & Học Tập
    - Năng Suất
    - Khác

    Trả về kết quả dưới dạng mảng JSON (JSON array) trong đó mỗi đối tượng có:
    - title: Tiêu đề mô tả ngắn gọn về prompt bằng Tiếng Việt.
    - content: Dịch toàn bộ nội dung của prompt sang Tiếng Việt một cách tự nhiên, trôi chảy, dễ hiểu cho người Việt. Giữ nguyên các thuật ngữ chuyên ngành tiếng Anh nếu không có từ tiếng Việt tương đương sát nghĩa.
    - category: Một trong các danh mục được liệt kê ở trên.
    - tags: Mảng chứa 2-3 từ khóa (keyword) bằng Tiếng Việt.
    - source: Tên trang web hoặc nền tảng nơi tìm thấy (ví dụ: "Reddit", "Twitter").
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              category: { type: Type.STRING },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } },
              source: { type: Type.STRING },
            },
            required: ['title', 'content', 'category'],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];
    
    const data = JSON.parse(text);
    return data;
  } catch (error) {
    console.error("Research failed:", error);
    throw error;
  }
};

/**
 * OPTIMIZE PROMPT
 * Improves a prompt based on user instructions.
 */
export const optimizePrompt = async (originalPrompt: string, instructions: string): Promise<string> => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview';

  const prompt = `
    Bạn là một chuyên gia Prompt Engineer (Kỹ sư Prompt) người Việt.
    Prompt gốc: "${originalPrompt}"
    
    Hướng dẫn cải thiện từ người dùng: "${instructions}"
    
    Hãy viết lại prompt này bằng Tiếng Việt để hiệu quả hơn, chính xác hơn và sát sườn với yêu cầu.
    Nếu prompt gốc là tiếng Anh, hãy dịch và tối ưu nó sang tiếng Việt.
    Chỉ trả về duy nhất nội dung prompt đã viết lại, không bao gồm lời giải thích.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });

  return response.text || "";
};

/**
 * GENERATE IMAGE
 * Uses gemini-2.5-flash-image
 */
export const generateImage = async (prompt: string, aspectRatio: string = "1:1"): Promise<string> => {
  const ai = getAI();
  // Using the nano banana model
  const model = 'gemini-2.5-flash-image';

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        // Nano banana models do not support responseMimeType or specific imageConfig via config object usually,
        // but SDK might allow aspectRatio via tools or just text.
        // However, standard instruction says: use generateContent for nano banana.
      },
    });

    // Extract image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }
    throw new Error("Không thể tạo ảnh (No image generated).");
  } catch (e) {
    console.error("Image gen error:", e);
    throw e;
  }
};

/**
 * GENERATE VIDEO
 * Uses Veo (veo-3.1-fast-generate-preview)
 */
export const generateVideo = async (prompt: string): Promise<string> => {
  // Check/Request API Key for Veo
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
       await window.aistudio.openSelectKey();
    }
  }

  // Re-init AI with potentially new key context
  const ai = getAI();
  const model = 'veo-3.1-fast-generate-preview';

  try {
    let operation = await ai.models.generateVideos({
      model,
      prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    // Poll for completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
      operation = await ai.operations.getVideosOperation({ operation });
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) throw new Error("Video generation failed: No URI returned.");

    // Fetch the actual video blob
    const res = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
    const blob = await res.blob();
    return URL.createObjectURL(blob);

  } catch (error) {
    console.error("Video gen error:", error);
    throw error;
  }
};