
import { GoogleGenAI, Type } from "@google/genai";
import { DataRow, AnalysisResult, ChatMessage } from "../types";

// Initialize the Google GenAI client using the recommended configuration
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeData(data: DataRow[]): Promise<AnalysisResult> {
  // Use gemini-3-pro-preview for complex data analysis and reasoning tasks
  const model = 'gemini-3-pro-preview';
  
  // Basic cleaning and sampling for the AI to handle token limits effectively
  const sampleData = data.filter(d => Object.values(d).some(v => v !== "" && v !== 0)).slice(0, 40);
  const dataString = JSON.stringify(sampleData);

  const prompt = `
    Você é um analista de dados educacionais. Analise os dados desta planilha de acompanhamento de formações e relatórios escolares.
    
    Dados (Amostra):
    ${dataString}

    Instruções:
    1. Forneça um resumo executivo do progresso das formações.
    2. Identifique tendências (quais escolas estão mais ativas, meses com mais carga horária).
    3. Sugira visualizações de dados úteis para um coordenador.
    
    Responda estritamente em JSON com a estrutura definida.
  `;

  // Calling generateContent with the model name and prompt directly
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          resumo: { type: Type.STRING },
          insights: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          indicadores: {
            type: Type.OBJECT,
            properties: {
              totalUnidades: { type: Type.NUMBER },
              cargaHorariaTotal: { type: Type.NUMBER },
              mesesAtivos: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          sugestoesGraficos: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING },
                title: { type: Type.STRING },
                xAxis: { type: Type.STRING },
                yAxis: { type: Type.STRING },
                dataKeys: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                }
              },
              required: ['type', 'title', 'xAxis', 'yAxis', 'dataKeys']
            }
          }
        },
        required: ['resumo', 'insights', 'indicadores', 'sugestoesGraficos']
      }
    }
  });

  // Accessing text as a property, as required by the latest SDK
  return JSON.parse(response.text || '{}');
}

export async function askAboutData(data: DataRow[], question: string, history: ChatMessage[]): Promise<string> {
  // Use gemini-3-flash-preview for general text questions and fast responses
  const model = 'gemini-3-flash-preview';
  const cleanData = data.filter(d => Object.values(d).some(v => v !== "" && v !== 0)).slice(0, 50);

  const prompt = `
    Você é o Assistente EduMind, um especialista em gestão escolar. 
    Contexto dos dados: ${JSON.stringify(cleanData)}.
    Pergunta do Coordenador: ${question}
    
    Responda de forma profissional e objetiva em português brasileiro.
  `;

  // Standard content generation call
  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });

  // Returning the extracted text from the model response
  return response.text || "Desculpe, não consegui processar sua dúvida agora.";
}
