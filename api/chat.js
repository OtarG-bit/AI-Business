export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const { message } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "Please enter your business idea"
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "OpenAI API key is missing"
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-6.1-sol",
          instructions: `You are BusinessPilot AI, an expert business consultant.
          Help entrepreneurs build profitable businesses in Georgia.
          Analyze business ideas, startup costs, revenue, profit,
          competition, risks and marketing.
          Use USD for financial estimates.
          Give practical, realistic and detailed advice.
          Respond in the same language as the user.`,
          input: message
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "OpenAI request failed"
      });
    }

    const reply =
  data.output_text ||
  (data.output || [])
    .flatMap(item => item.content || [])
    .filter(part => part.type === "output_text")
    .map(part => part.text)
    .join("\n") ||
  "";

if (!reply) {
  return res.status(502).json({
    error: "OpenAI returned no text"
  });
}

return res.status(200).json({
  reply: reply
});

  } catch (error) {
    return res.status(500).json({
      error: error.message || "Server error"
    });
  }
}

