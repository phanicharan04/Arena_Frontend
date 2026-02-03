export interface RequestPayload {
    topic: string;
    frameworks: string[];
}

// Adjust URL if needed
const API_URL = "http://localhost:8000";

export async function runDebate(payload: RequestPayload) {
    const response = await fetch(`${API_URL}/debate`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        throw new Error("Failed to fetch debate results");
    }

    return response.json();
}
