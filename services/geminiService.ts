
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, MockFileReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeMalwareReport = async (report: MockFileReport | string): Promise<AnalysisResult> => {
  const reportContent = typeof report === 'string' ? report : JSON.stringify(report, null, 2);
  
  const prompt = `Perform a deep tactical analysis on the following security artifact. 
  Focus on "Detection Engineering" and "Tactical Triage".
  
  REQUIRED OUTPUTS:
  1. A risk breakdown across 4 vectors: Persistence, Stealth, Impact, and Network Activity (Scale 0-10).
  2. A valid, educational YARA rule.
  
  CRITICAL SCALE REQUIREMENT:
  - riskScore: MUST be a float between 0.0 and 10.0.
  - confidenceScore: MUST be a float between 0.0 and 1.0 (e.g., 0.85 for 85%). Do NOT return values above 1.0.

  ARTIFACT DATA:
  ${reportContent}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: "You are the SentinelAI Detection Engineer. Provide a riskScore (0.0-10.0) and a confidenceScore (0.0-1.0). If the confidence is 95%, return 0.95. Use standard YARA syntax in your 'yaraRule' field.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          fileName: { type: Type.STRING },
          malwareType: { type: Type.STRING },
          confidenceScore: { type: Type.NUMBER, description: "A value between 0.0 and 1.0" },
          riskScore: { type: Type.NUMBER },
          riskLabel: { type: Type.STRING },
          summary: { type: Type.STRING },
          staticFeatures: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                value: { type: Type.STRING },
                significance: { type: Type.STRING }
              }
            }
          },
          behaviors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                description: { type: Type.STRING },
                threatLevel: { type: Type.STRING }
              }
            }
          },
          mitreMappings: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                tactic: { type: Type.STRING },
                technique: { type: Type.STRING },
                description: { type: Type.STRING }
              }
            }
          },
          killChain: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                stage: { type: Type.STRING },
                action: { type: Type.STRING },
                objective: { type: Type.STRING }
              }
            }
          },
          riskBreakdown: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                score: { type: Type.NUMBER }
              }
            }
          },
          yaraRule: { type: Type.STRING },
          mitigationSuggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          analystNotes: { type: Type.STRING }
        },
        required: ["fileName", "malwareType", "riskScore", "confidenceScore", "riskLabel", "yaraRule"]
      }
    }
  });

  try {
    const data = JSON.parse(response.text || '{}');
    
    // Safety check: If model returns 0-100 instead of 0-1, normalize it
    if (data.confidenceScore > 1) {
      data.confidenceScore = data.confidenceScore / 100;
    }
    
    return data as AnalysisResult;
  } catch (error) {
    console.error("Failed to parse AI response:", error);
    throw new Error("Analysis node failed to generate a valid tactical report.");
  }
};

export const chatWithAnalyst = async (userMessage: string, context: AnalysisResult): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analysis Context: ${context.fileName}, ${context.malwareType}, Risk: ${context.riskScore}/10. 
              User asks: ${userMessage}`,
    config: {
      systemInstruction: "You are the SentinelAI Malware Analyst. Focus on defense-in-depth.",
    }
  });

  return response.text || "Communication channel interrupted.";
};
