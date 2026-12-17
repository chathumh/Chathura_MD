
const { cmd } = require("../command");
const yts = require("yt-search");
const yt = require("@vreden/youtube_scraper");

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
        return reply("*Provide a name or YouTube link.* 🎥❤️");
      }

      await reply("🔎 *Searching YouTube Video...*");

      const search = await yts(q);
      const data = search.videos?.[0];

      if (!data || !data.url) {
        return reply("❌ Video not found.");
      }

      const desc = `
🎥 *CHATHURA VIDEO DOWNLOADER* 🎥

👻 *Title:* ${data.title}
👻 *Duration:* ${data.timestamp}
👻 *Views:* ${data.views}
👻 *Uploaded:* ${data.ago}
👻 *Channel:* ${data.author?.name || "Unknown"}
👻 *Link:* ${data.url}

⏳ *Downloading MP4...*

Made by CHATHURA
`;

      await robin.sendMessage(
        from,
        {
          image: { url: data.thumbnail },
          caption: desc,
        },
        { quoted: mek }
      );

      // Download MP4 - 480p
      const result = await yt.ytmp4(data.url, 480);

      const videoUrl =
        result?.download?.url ||
        result?.downloadUrl ||
        result?.url;

      if (!videoUrl) {
        console.log("MP4 API response:", result);
        throw new Error("MP4 download URL not found.");
      }

      await robin.sendMessage(
        from,
        {
          video: { url: videoUrl },
          mimetype: "video/mp4",
          fileName: `${data.title}.mp4`,
          caption: `🎥 *${data.title}*\n\nMade by CHATHURA ❤️`,
        },
        { quoted: mek }
      );

      return reply("*Thanks for using Chathura-MD!* 🎥❤️");

    } catch (error) {
      console.error("VIDEO DOWNLOAD ERROR:", error);
      return reply(`❌ Download Error: ${error.message}`);
    }
  }
);
