const { cmd, commands } = require("../command");
const yts = require("yt-search");
const { ytmp4 } = require("@vreden/youtube_scraper");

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
      const data = search?.videos?.[0];
      if (!data) return reply("❌ කිසිම result එකක් හම්බුණේ නෑ.");

      const url = data.url;

      // Duration check (download කරන්න කලින්) - limit: 30 minutes
      const durationParts = (data.timestamp || "0:00").split(":").map(Number);
      const totalSeconds =
        durationParts.length === 3
          ? durationParts[0] * 3600 + durationParts[1] * 60 + durationParts[2]
          : durationParts[0] * 60 + durationParts[1];

      if (totalSeconds > 1800) {
        return reply("⏱️ video limit is 30 minitues");
      }

      // Video metadata description
      const desc = `
*➽ 𝓒𝓱𝓪𝓽𝓱𝓾𝓻𝓪 𝓨𝓣 𝓥𝓲𝓭𝓮𝓸 𝓓𝓸𝔀𝓷𝓵𝓸𝓪𝓭𝓮𝓻 ¹³*

👻 *title* : ${data.title}
👻 *description* : ${data.description || "N/A"}
👻 *time* : ${data.timestamp}
👻 *ago* : ${data.ago}
👻 *views* : ${data.views}
👻 *url* : ${data.url}

𝓜𝓪𝓭𝓮 𝓑𝔂 :- ᑕᕼᗩTᕼᑌᖇᗩ ᗰᗩᗪᕼᑌᗷᕼᗩᔕᕼITᕼᗩ
`;

      await robin.sendMessage(
        from,
        { image: { url: data.thumbnail }, caption: desc },
        { quoted: mek }
      );

      // Download the video
      const videoData = await ytmp4(url, "360");
      console.log(videoData); // debug

      const downloadUrl = videoData?.download?.url;
      if (!downloadUrl) {
        return reply("❌ Download link එක ගන්න බැරි වුණා. පස්සේ ආයෙ try කරන්න.");
      }

      // Send video
      await robin.sendMessage(
        from,
        {
          video: { url: downloadUrl },
          mimetype: "video/mp4",
          caption: data.title,
        },
        { quoted: mek }
      );

      // Send as document
      await robin.sendMessage(
        from,
        {
          document: { url: downloadUrl },
          mimetype: "video/mp4",
          fileName: `${data.title}.mp4`,
          caption: "𝓜𝓪𝓭𝓮 𝓑𝔂 :- ᑕᕼᗩTᕼᑌᖇᗩ ᗰᗩᗪᕼᑌᗷᕼᗩᔕᕼITᕼᗩ",
        },
        { quoted: mek }
      );

      return reply("*➽ 𝓣𝓱𝓪𝓷𝓴𝓼 𝓕𝓸𝓻 𝓤𝓼𝓲𝓷𝓰 𝓒𝓱𝓪𝓽𝓱𝓾𝓻𝓪-𝓜𝓓 ¹³* 🌚❤️");
    } catch (e) {
      console.log(e);
      reply(`❌ Error: ${e.message}`);
    }
  }
);
