
const { cmd } = require("../command");
const yts = require("yt-search");
const { ytmp4 } = require("ytdl-lite");

cmd(
  {
    pattern: "video",
    desc: "Download YouTube Video",
    category: "download",
    filename: __filename,
  },
  async (robin, mek, m, { from, q, reply }) => {
    try {
      if (!q) {
        return reply("*YouTube video name or link එකක් දෙන්න* 🎥❤️");
      }

      await reply("🔎 *Searching Video...*");

      const search = await yts(q);
      const data = search.videos?.[0];

      if (!data?.url) {
        return reply("❌ Video not found.");
      }

      const desc = `
🎥 *CHATHURA VIDEO DOWNLOADER* 🎥

👻 *Title:* ${data.title}
👻 *Duration:* ${data.timestamp}
👻 *Views:* ${data.views}
👻 *Channel:* ${data.author?.name || "Unknown"}
👻 *Link:* ${data.url}

⏳ *Downloading MP4...*

Made by CHATHURA ❤️
`;

      await robin.sendMessage(
        from,
        {
          image: { url: data.thumbnail },
          caption: desc
        },
        { quoted: mek }
      );

      // Download MP4 480p
      const result = await ytmp4(data.url, "480");

      if (!result?.status || !result?.url) {
        console.log("MP4 RESULT:", result);
        throw new Error("MP4 URL not available.");
      }

      await robin.sendMessage(
        from,
        {
          video: { url: result.url },
          mimetype: "video/mp4",
          fileName: `${data.title}.mp4`,
          caption: `🎥 *${data.title}*\n\nMade by CHATHURA ❤️`
        },
        { quoted: mek }
      );

      return reply("*Thanks for using Chathura-MD!* 🎥❤️");

    } catch (error) {
      console.error("VIDEO ERROR:", error);
      return reply(`❌ Video Error: ${error.message}`);
    }
  }
);
