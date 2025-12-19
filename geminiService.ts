
import { GoogleGenAI, Type } from "@google/genai";
import { RockAnalysis, RockType } from "./types";

export class GeminiService {
  private static getAI() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API_KEY no configurada en las variables de entorno de Vercel.");
    }
    return new GoogleGenAI({ apiKey });
  }

  static async analyzeRock(base64Image: string): Promise<RockAnalysis> {
    const ai = this.getAI();
    // Limpiar el prefijo data:image/... si existe
    const cleanBase64 = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: "image/jpeg",
            },
          },
          {
            text: "Actúa como un experto geólogo de la UNDAC. Analiza la roca en la imagen. Clasifícala estrictamente como Ígnea, Sedimentaria o Metamórfica. Devuelve un objeto JSON con: name (nombre común), type (tipo), characteristics (array de 5 strings), composition (resumen corto), texture (un string), geologicalContext (explicación de formación). RESPONDE SOLO EN ESPAÑOL.",
          },
        ],
      }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            type: { type: Type.STRING, enum: Object.values(RockType) },
            characteristics: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            composition: { type: Type.STRING },
            texture: { type: Type.STRING },
            geologicalContext: { type: Type.STRING },
          },
          required: ["name", "type", "characteristics", "composition", "texture", "geologicalContext"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("El modelo no devolvió ninguna respuesta.");
    }

    try {
      // Intentar limpiar el texto por si el modelo devuelve markdown
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      const jsonString = jsonMatch ? jsonMatch[0] : text;
      return JSON.parse(jsonString) as RockAnalysis;
    } catch (e) {
      console.error("Error parseando JSON:", text);
      throw new Error("La respuesta del geólogo virtual no tiene el formato correcto.");
    }
  }

  static async animateRock(base64Image: string, prompt: string, onProgress: (msg: string) => void): Promise<string> {
    const ai = this.getAI();
    const cleanBase64 = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;

    onProgress("Iniciando motor Veo...");
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: `${prompt}. Cinematic landscape, high geological detail.`,
      image: {
        imageBytes: cleanBase64,
        mimeType: 'image/jpeg',
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 8000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
      onProgress("Procesando minerales en 3D...");
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("No se pudo generar el video.");

    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const videoBlob = await videoResponse.blob();
    return URL.createObjectURL(videoBlob);
  }
}
