
import { GoogleGenAI, Type } from "@google/genai";
import { Exam, Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const QUESTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          text: { type: Type.STRING, description: "Content of the question, use LaTeX $...$ for math" },
          type: { type: Type.STRING, enum: ['multiple_choice', 'essay'] },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          answer: { type: Type.STRING },
          explanation: { type: Type.STRING },
          difficulty: { type: Type.STRING, enum: ['easy', 'medium', 'hard'] },
          topic: { type: Type.STRING }
        },
        required: ["text", "type", "answer", "difficulty"]
      }
    },
    metadata: {
      type: Type.OBJECT,
      properties: {
        totalPoints: { type: Type.NUMBER },
        durationMinutes: { type: Type.NUMBER }
      }
    }
  },
  required: ["title", "questions"]
};

export const analyzeOriginalContent = async (content: string | { mimeType: string, data: string }): Promise<Exam> => {
  const model = 'gemini-3-pro-preview';
  
  let parts: any[] = [];
  if (typeof content === 'string') {
    parts.push({ text: `Phân tích đề thi sau và chuyển đổi sang cấu trúc JSON. Hãy trích xuất từng câu hỏi, đáp án và lời giải. Sử dụng LaTeX cho các công thức toán học: \n\n ${content}` });
  } else {
    parts.push({ inlineData: content });
    parts.push({ text: "Hãy đọc nội dung đề thi từ ảnh/file này và chuyển đổi sang cấu trúc JSON. Trích xuất câu hỏi, đáp án, lời giải. Dùng LaTeX cho toán học." });
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: QUESTION_SCHEMA,
      systemInstruction: "Bạn là một chuyên gia khảo thí. Bạn có nhiệm vụ phân tích đề thi và số hóa chúng chính xác. Luôn sử dụng ký pháp LaTeX $...$ cho mọi biểu thức toán học."
    }
  });

  return JSON.parse(response.text || '{}') as Exam;
};

export const generateSimilarExams = async (originalExam: Exam, count: number): Promise<Exam[]> => {
  const model = 'gemini-3-pro-preview';
  const prompt = `Dựa trên đề thi gốc sau, hãy tạo ra ${count} đề thi mới tương tự. 
  Yêu cầu:
  1. Giữ nguyên cấu trúc, số lượng câu hỏi và độ khó.
  2. Thay đổi số liệu, bối cảnh nhưng giữ nguyên dạng bài tập và phương pháp giải.
  3. Đảm bảo các đề không bị trùng lặp nội dung với nhau và với đề gốc.
  4. Sử dụng LaTeX cho công thức toán.
  
  Đề gốc: ${JSON.stringify(originalExam)}`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: QUESTION_SCHEMA
      },
      systemInstruction: "Bạn là chuyên gia ra đề thi chuyên nghiệp. Bạn có khả năng tạo ra các câu hỏi biến thể (cloned questions) có cùng mức độ nhận thức (Biết, Hiểu, Vận dụng, Vận dụng cao)."
    }
  });

  return JSON.parse(response.text || '[]') as Exam[];
};
