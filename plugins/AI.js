
const { cmd } = require("../command");
const axios = require("axios");

// ChatGPT
async function askOpenAI(prompt) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY environment variable is missing.");
  }

  const response = await axios.post(
    "https://api.openai.com/v1/responses",
    {
      model: "gpt-6.3-astra",
      input: prompt
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      timeout: 60000
    }
  );

  const output = response.data.output || [];

  const answer = output
    .filter(item => item.type === "message")
    .flatMap(item => item.content || [])
    .filter(item => item.type === "output_text")
    .map(item => item.text)
    .join("\n");

  if (!answer) throw new Error("ChatGPT returned an empty response.");

  return answer;
}

// Gemini
async function askGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }

  const response = await axios.post(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ]
    },
    {
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json"
      },
      timeout: 60000
    }
  );

  const answer = response.data.candidates?.[0]?.content?.parts
    ?.map(part => part.text || "")
    .join("\n");

  if (!answer) throw new Error("Gemini returned an empty response.");

  return answer;
}

// Common command handler
async function handleAI(robin, mek, from, q, reply, provider) {
  try {
    if (!q) {
      return reply("❌ ප්‍රශ්නයක් ඇතුළත් කරන්න.\nඋදා: .ai Hello");
    }

    await reply("🤖 AI පිළිතුර සකස් කරමින් පවතී...");

    const answer = provider === "gemini"
      ? await askGemini(q)
      : await askOpenAI(q);

    const message = `🤖 *CHATHURA ADVANCED AI*\n\n${answer}\n\n━━━━━━━━━━━━━━\n⚡ Chathura Advanced`;

    await robin.sendMessage(from, { text: message }, { quoted: mek });

  } catch (error) {
    console.error("AI Plugin Error:", error.response?.data || error.message);

    const apiMessage =
      error.response?.data?.error?.message ||
      error.message ||
      "Unknown error";

    await reply(`❌ AI Error: ${apiMessage}`);
  }
}

// ChatGPT command
cmd({
  pattern: "ai",
  alias: ["gpt", "chatgpt"],
  desc: "Chat with ChatGPT AI",
  category: "ai",
  filename: __filename
}, async (robin, mek, m, { from, q, reply }) => {
  await handleAI(robin, mek, from, q, reply, "openai");
});

// Gemini command
cmd({
  pattern: "gemini",
  alias: ["googleai"],
  desc: "Chat with Gemini AI",
  category: "ai",
  filename: __filename
}, async (robin, mek, m, { from, q, reply }) => {
  await handleAI(robin, mek, from, q, reply, "gemini");
});
