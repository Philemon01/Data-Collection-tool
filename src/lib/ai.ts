import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ExtractedData {
  sector: 'Health' | 'Education' | 'Unsorted';
  data: any;
  confidence: number;
}

export async function processDocument(base64Image: string): Promise<ExtractedData> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    You are a professional Data Routing AI for a Smart Gateway.
    Analyze the provided image (which may be a document, scan, or handwritten note) and perform the following:
    
    1. Identify if it belongs to the 'Health' sector (e.g., patient records, prescriptions, clinical notes) or 'Education' sector (e.g., grades, enrollment, student IDs).
    2. Extract all readable information into a structured JSON format.
    3. If 'Health', use a simplified FHIR-like structure.
    4. If 'Education', use a structured Student Record format.
    5. Provide a confidence score (0.0 to 1.0) for the extraction.
    6. Return ONLY a JSON object with keys: "sector", "extractedData", and "confidence".
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image.split(",")[1] || base64Image,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sector: { type: Type.STRING },
            extractedData: { type: Type.OBJECT },
            confidence: { type: Type.NUMBER },
          },
          required: ["sector", "extractedData", "confidence"],
        },
      },
    });

    const result = JSON.parse(response.text);
    return {
      sector: result.sector as any,
      data: result.extractedData,
      confidence: result.confidence,
    };
  } catch (error) {
    console.error("AI Document Processing Error:", error);
    return {
      sector: 'Unsorted',
      data: { error: "Failed to process document" },
      confidence: 0,
    };
  }
}
