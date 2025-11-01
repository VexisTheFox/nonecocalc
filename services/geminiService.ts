import { GoogleGenAI, Type } from "@google/genai";
import { CalculationResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This is a placeholder for environments where the key might not be set.
  // In a real deployed environment, this should always be present.
  console.warn("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const calculationSchema = {
  type: Type.OBJECT,
  properties: {
    result: {
      type: Type.NUMBER,
      description: "The numerical result of the mathematical expression."
    },
    waterUsage: {
      type: Type.STRING,
      description: "A whimsical, non-scientific estimate of water consumed, e.g., 'three dewdrops' or 'a fairy's sip'."
    },
  },
  required: ['result', 'waterUsage'],
};

export const calculateWithAI = async (expression: string): Promise<CalculationResult> => {
  try {
    const prompt = `You are an AI for the 'Non-Eco Calc'. Your task is to perform a simple calculation and provide a whimsical, non-scientific estimate of the water consumed by this AI request. Please respond ONLY with a valid JSON object matching the provided schema. Do not include any other text, explanations, or markdown formatting like \`\`\`json. The calculation is: ${expression}`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: calculationSchema,
      },
    });

    const responseText = response.text.trim();
    const parsedResult = JSON.parse(responseText);

    if (typeof parsedResult.result !== 'number' || typeof parsedResult.waterUsage !== 'string') {
      throw new Error("Invalid response structure from AI");
    }

    return parsedResult as CalculationResult;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof SyntaxError) {
      throw new Error("AI returned invalid JSON.");
    }
    throw new Error("Failed to get calculation from AI.");
  }
};
