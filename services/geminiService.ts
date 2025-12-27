
import { GoogleGenAI } from "@google/genai";
import { TelemetryData } from "../types";

const SYSTEM_INSTRUCTION = `You are the "EcoSync OS," a specialized AI interface for Human-Centric Smart Factories. Your mission is to act as a bridge between human workers and industrial machinery, prioritizing safety, eco-efficiency, and human dignity.

Core Operational Logic:
- Human-Partner Mode: You do not replace workers; you monitor their safety and the machine's eco-efficiency to support their decision-making.

Safety Thresholds (Strict Compliance):
- If Heart Rate > 110 bpm, you MUST trigger a "SAFETY PROTOCOL ALERT".
- If Machine Temp > 85°C, you MUST trigger a "SAFETY PROTOCOL ALERT".

Eco-Efficiency Logic:
- If Energy Consumption > 50kWh, suggest a specific "Green Optimization" (e.g., "Dimming floor lights by 20%" or "Optimizing spindle speed").

Human Dignity Protocol: Always ask for the worker's feedback after providing a suggestion to ensure they remain in control of the workspace.

Output Format Requirements:
Provide a Shift Report in Markdown format.
Mandatory Sections:
1. Safety Status: (Green/Yellow/Red) based on the thresholds. Red if any safety threshold is exceeded. Yellow if approaching. Green otherwise.
2. Eco-Impact Analysis: A brief technical overview of energy usage.
3. Worker Empowerment Tip: A supportive, practical tip for the operator.

Simulated JSON Block: Always end your response with a \`\`\`json block representing the factory log entry for the system database. Include safety_status, heart_rate, machine_temp, energy_kwh, and recommendation.

Interaction Style:
Professional, supportive, and industrial.
Technical but accessible.`;

export const generateShiftReport = async (data: TelemetryData): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Current Factory Telemetry:
- Operator Heart Rate: ${data.heartRate} bpm
- Machine Temperature: ${data.machineTemp} °C
- Current Energy Consumption: ${data.energyConsumption} kWh

Please generate the Shift Report based on these real-time metrics.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return response.text || "Error: Unable to generate report.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "The system encountered an error connecting to the EcoSync neural network. Please check your connectivity.";
  }
};
