export async function onRequestPost({ request, env }) {
  try {
    if (!env.OPENROUTER_API_KEY) {
      return Response.json(
        { error: "La clé OpenRouter n'est pas configurée." },
        { status: 500 }
      );
    }

    const { message } = await request.json();

    if (!message || typeof message !== "string") {
      return Response.json(
        { error: "Message invalide." },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [
            {
              role: "system",
              content: "Tu es MonAI, un assistant intelligent qui répond en français."
            },
            {
              role: "user",
              content: message
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: "Erreur OpenRouter." },
        { status: 502 }
      );
    }

    return Response.json({
      reply: data.choices?.[0]?.message?.content || "Aucune réponse."
    });

  } catch (error) {
    return Response.json(
      { error: "Erreur du serveur." },
      { status: 500 }
    );
  }
}
