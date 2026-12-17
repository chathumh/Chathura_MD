
const { cmd } = require("../command");
const yts = require("yt-search");
const yt = require("@vreden/youtube_scraper");

cmd(
  {
    pattern: "song",
    desc: "Download YouTube Song",
    category: "download",
    filename: __filename,
  },
  async (robin, mek, m, { from, q, reply }) => {
    try {
      if (!q) {
        return reply("*නමක් හරි YouTube link එකක් හරි දෙන්න* 🌚❤️");
      }

      await reply("🔎 *Song එක Search කරනවා...*");

      const search = await yts(q);
      const data = search.videos?.[0];

      if (!data || !data.url) {
        return reply("❌ Song එක හොයාගන්න බැරි වුණා.");
      }

      // Check duration (30 minutes maximum)
      const parts = data.timestamp.split(":").map(Number);
      const seconds = parts.reduce(
        (total, value) => total * 60 + value,
        0
      );

      if (seconds > 1800) {
        return reply("⏱️ Audio limit is 30 minutes.");
      }

      const desc = `
❤️ *CHATHURA SONG DOWNLOADER* ❤️

👻 *Title:* ${data.title}
👻 *Duration:* ${data.timestamp}
👻 *Views:* ${data.views}
👻 *Uploaded:* ${data.ago}
👻 *Channel:* ${data.author?.name || "Unknown"}
👻 *Link:* ${data.url}

🎵 *Downloading MP3...*

Made by Chathura Madhubhashitha
`;

      await robin.sendMessage(
        from,
        {
          image: { url: data.thumbnail },
          caption: desc,
        },
        { quoted: mek }
      );

      const result = await yt.ytmp3(data.url, 128);

      const audioUrl =
        result?.download?.url ||
        result?.downloadUrl ||
        result?.url;

      if (!audioUrl) {
        console.log("MP3 API response:", result);
        throw new Error("MP3 download URL not found.");
      }

      await robin.sendMessage(
        from,
        {
          audio: { url: audioUrl },
          mimetype: "audio/mpeg",
          fileName: `${data.title}.mp3`,
        },
        { quoted: mek }
      );

      return reply("*Thanks for using Chathura-MD* 🌚❤️");

    } catch (error) {
      console.error("SONG DOWNLOAD ERROR:", error);
      return reply(`❌ Download Error: ${error.message}`);
    }
  }
);
