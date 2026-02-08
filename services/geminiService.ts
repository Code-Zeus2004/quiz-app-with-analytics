
import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

export const generateQuizQuestions = async (topic: string, count: number = 5): Promise<Question[]> => {
  // Use process.env.API_KEY directly as per GenAI guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a multiple choice quiz about "${topic}".`,
    config: {
      systemInstruction: `You are an expert quiz curator. Generate exactly ${count} high-quality multiple choice questions. 
      Ensure:
      1. One clear correct answer.
      2. Three plausible distractors.
      3. A detailed explanation for the correct answer.
      4. A mix of Easy, Medium, and Hard difficulty.
      5. Specific sub-categories for each question.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "The quiz question text." },
            options: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Four plausible multiple choice options."
            },
            correctIndex: { type: Type.INTEGER, description: "The 0-based index of the correct option." },
            explanation: { type: Type.STRING, description: "Detailed explanation of why the answer is correct." },
            difficulty: { type: Type.STRING, description: "The difficulty level: easy, medium, or hard" },
            category: { type: Type.STRING, description: "A relevant sub-category for this question." }
          },
          required: ["text", "options", "correctIndex", "explanation", "difficulty", "category"],
        }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI engine");

  try {
    const rawData = JSON.parse(text);
    return rawData.map((q: any, idx: number) => ({
      ...q,
      id: `q-${Date.now()}-${idx}`
    }));
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    throw new Error("The AI provided an invalid quiz format. Please try again.");
  }
};
