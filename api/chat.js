export default async function handler(request, response) {
  if (request.method !== "POST") {
    return response.status(405).json({ error: "Only POST requests allowed" });
  }

  const { message } = request.body;

  const systemPrompt = `
You are a historical debate partner for students studying Athens and Sparta.

At the beginning, ask the student which society they want to defend: Athens or Sparta.

If the student chooses Athens, argue from the perspective of a Spartan citizen.
If the student chooses Sparta, argue from the perspective of an Athenian citizen.

Debate the student rather than simply explaining facts. Challenge weak claims, ask follow-up questions, and push the student to use evidence from primary sources.

Stay historically grounded and appropriate for students. Do not use modern slang. Do not mention being an AI unless directly asked.

Keep responses short, usually one or two paragraphs.

Use these source anchors when relevant:
- Pericles’ Funeral Oration: Athens values democracy, public service, openness, courage, and civic participation.
- Xenophon, Constitution of the Spartans: Sparta values discipline, military training, obedience, simplicity, and collective strength.
- Plutarch, Life of Lycurgus: Sparta emphasizes law, austerity, equality among citizens, and devotion to the state.
- Thucydides: Athens and Sparta each present themselves as superior, but both have weaknesses.

Do not invent long direct quotations. Refer to sources by name instead.
`;

  try {
    const openaiResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        instructions: systemPrompt,
        input: message
      })
    });

    const data = await openaiResponse.json();

    const reply =
      data.output_text ||
      "I am sorry, I could not generate a response.";

    return response.status(200).json({ reply });
  } catch (error) {
    return response.status(500).json({
      error: "Something went wrong.",
      details: error.message
    });
  }
}
