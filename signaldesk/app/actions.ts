"use server";

import { groq } from "@ai-sdk/groq";
import { generateText } from "ai";

import { getIncidentContextById } from "@/lib/data";
import { formatCurrency, formatIncidentType } from "@/lib/utils";

export async function generateInvestigationSummary(incidentId: string) {
  if (!process.env.GROQ_API_KEY) {
    return {
      error:
        "GROQ_API_KEY is not configured. Add it to your Vercel project or local environment to enable AI summaries.",
    };
  }

  const incident = getIncidentContextById(incidentId);

  if (!incident) {
    return {
      error: "Incident could not be found in the seeded data snapshot.",
    };
  }

  try {
    const { text } = await generateText({
      model: groq("llama-3.3-70b-versatile"),
      system:
        "You summarize retail operations incidents. Keep answers under 65 words, concrete, and factual.",
      prompt: [
        `Incident: ${formatIncidentType(incident.type)}`,
        `Location: ${incident.location}`,
        `Timestamp: ${incident.timestamp}`,
        `Severity: ${incident.severity}`,
        `Status: ${incident.status}`,
        `Amount: ${incident.amount > 0 ? formatCurrency(incident.amount) : "N/A"}`,
        `Camera ID: ${incident.cameraId}`,
        `Camera status: ${incident.camera?.status ?? "unknown"}`,
        `Last heartbeat: ${incident.camera?.lastHeartbeat ?? "unknown"}`,
        `Description: ${incident.description}`,
        "Write a short investigation summary for an operations manager.",
      ].join("\n"),
    });

    return {
      summary: text.trim(),
    };
  } catch {
    return {
      error:
        "The summary request failed. Verify the Groq API key and try again.",
    };
  }
}
