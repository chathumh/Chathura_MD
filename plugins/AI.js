const { cmd } = require("../command");
const axios = require("axios");

// OpenRouter AI
async function askOpenRouter(prompt) {
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
        throw new Error("OPENROUTER_API_KEY is missing.");
    }

    const model =
        process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";

    const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
            model: model,
            messages: [
                {
                    role: "system",
                    content: "You are Chathura Advanced AI. Give helpful, accurate answers. Reply in the user's language."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            temperature: 0.7
        },
        {
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "https://github.com/",
                "X-Title": "Chathura Advanced AI"
            },
            timeout: 60000
        }
    );

    const answer =
        response.data.choices?.[0]?.message?.content;

    if (!answer) {
        throw new Error("OpenRouter returned an empty response.");
    }

    return answer;
}

// AI Handler
async function handleAI(robin, mek, from, q, reply) {
    try {
        if (!q) {
            return reply(
                "❌ ප්‍රශ්නයක් ඇතුළත් කරන්න.\n\n" +
                "උදා: .ai Hello"
            );
        }

        await reply("🤖 *Chathura Advanced AI is thinking...*");

        const answer = await askOpenRouter(q);

        const message =
            `🤖 *CHATHURA ADVANCED AI*\n\n` +
            `${answer}\n\n` +
            `━━━━━━━━━━━━━━\n` +
            `⚡ Chathura Advanced`;

        await robin.sendMessage(
            from,
            { text: message },
            { quoted: mek }
        );

    } catch (error) {
        console.error(
            "OpenRouter Error:",
            error.response?.data || error.message
        );

        const apiMessage =
            error.response?.data?.error?.message ||
            error.message ||
            "Unknown error";

        await reply(`❌ *AI Error:*\n${apiMessage}`);
    }
}

// AI Command
cmd({
    pattern: "ai",
    alias: ["gpt", "chatgpt", "gemini", "openrouter"],
    desc: "Chat with OpenRouter AI",
    category: "ai",
    filename: __filename
}, async (robin, mek, m, { from, q, reply }) => {
    await handleAI(robin, mek, from, q, reply);
});
