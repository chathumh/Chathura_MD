const { cmd, commands } = require("../command");
const yts = require("yt-search");
const { ytmp4 } = require("");

cmd(
  {
    pattern: "video",
    desc: "Download video",
    category: "download",
    filename: __filename,
  },
  async (
    robin,
    mek,
    m,
    {
      from,
      quoted,
      body,
      isCmd,
      command,
      args,
      q,
      isGroup,
      sender,
      senderNumber,
      botNumber2,
      botNumber,
      pushname,
      isMe,
      isOwner,
      groupMetadata,
      groupName,
      participants,
      groupAdmins,
      isBotAdmins,
      isAdmins,
      reply,
    }
  ) => {
    try {
      if (!q) return reply("*නමක් හරි ලින්ක් එකක් හරි දෙන්න* 🌚❤️");

      // Search for the video
      const search = await yts(q);
      const data = search.videos[0];
      const url = data.url;

      // video metadata description
      let desc = `
*❤️CHATHURA video DOWNLOADER❤️*

👻 *title* : ${data.title}
👻 *description* : ${data.description}
👻 *time* : ${data.timestamp}
👻 *ago* : ${data.ago}
👻 *views* : ${data.views}
👻 *url* : ${data.url}

𝐌𝐚𝐝𝐞 𝐛𝐲 Chathura_Madhubhashitha
`;

      // Send metadata thumbnail message
      await robin.sendMessage(
        from,
        { image: { url: data.thumbnail }, caption: desc },
        { quoted: mek }
      );

      // Download the video using @vreden/youtube_scraper
      const quality = "360"; // Default quality
      const songData = await ytmp4(url, quality);

      // Validate video duration (limit: 30 minutes)
      let durationParts = data.timestamp.split(":").map(Number);
      let totalSeconds =
        durationParts.length === 3
          ? durationParts[0] * 3600 + durationParts[1] * 60 + durationParts[2]
          : durationParts[0] * 60 + durationParts[1];

      if (totalSeconds > 1800) {
        return reply("⏱️ video limit is 30 minitues");
      }

      // Send video file
      await robin.sendMessage(
        from,
        {
          video: { url: videoData.download.url },
          mimetype: "video/mpeg",
        },
        { quoted: mek }
      );

      // Send as a document (optional)
      await robin.sendMessage(
        from,
        {
          document: { url: videoData.download.url },
          mimetype: "video/mpeg",
          fileName: `${data.title}.mp4`,
          caption: "𝐌𝐚𝐝𝐞 𝐛𝐲 Chthura_Madhubhashitha",
        },
        { quoted: mek }
      );

      return reply("*Thanks for using Chathura-MD* 🌚❤️");
    } catch (e) {
      console.log(e);
      reply(`❌ Error: ${e.message}`);
    }
  }
);
