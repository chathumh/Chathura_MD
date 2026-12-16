const { cmd, commands } = require("../command");
const yts = require("yt-search");
const ytdl = require("@distube/ytdl-core");
const fs = require("fs");
const path = require("path");

cmd(
  {
    pattern: "song",
    desc: "Download Song",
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
    let filePath;
    try {
      if (!q) return reply("*නමක් හරි ලින්ක් එකක් හරි දෙන්න* 🌚❤️");

      // Search (link එකක් නම් කෙලින්ම video එක ගන්නවා)
      let data;
      if (ytdl.validateURL(q)) {
        data = await yts({ videoId: ytdl.getURLVideoID(q) });
      } else {
        const search = await yts(q);
        data = search?.videos?.[0];
      }

      if (!data) return reply("❌ කිසිම result එකක් හම්බුණේ නෑ.");

      const url = data.url;

      // Duration check (download කරන්න කලින්) - limit: 30 minutes
      const durationParts = (data.timestamp || "0:00").split(":").map(Number);
      const totalSeconds =
        durationParts.length === 3
          ? durationParts[0] * 3600 + durationParts[1] * 60 + durationParts[2]
          : durationParts[0] * 60 + durationParts[1];

      if (totalSeconds > 1800) {
        return reply("⏱️ audio limit is 30 minitues");
      }

      // Song metadata description
      const desc = `
*➽ 𝓒𝓱𝓪𝓽𝓱𝓾𝓻𝓪 𝓢𝓸𝓷𝓰 𝓓𝓸𝔀𝓷𝓵𝓸𝓪𝓭𝓮𝓻 ¹³*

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

      // Download audio to a temp file
      filePath = path.join(__dirname, `${Date.now()}.mp3`);

      await new Promise((resolve, reject) => {
        const stream = ytdl(url, {
          filter: "audioonly",
          quality: "highestaudio",
        });
        const writer = fs.createWriteStream(filePath);
        stream.on("error", reject);
        writer.on("error", reject);
        writer.on("finish", resolve);
        stream.pipe(writer);
      });

      // Send audio
      await robin.sendMessage(
        from,
        { audio: { url: filePath }, mimetype: "audio/mpeg" },
        { quoted: mek }
      );

      // Send as document
      await robin.sendMessage(
        from,
        {
          document: { url: filePath },
          mimetype: "audio/mpeg",
          fileName: `${data.title}.mp3`,
          caption: "𝓜𝓪𝓭𝓮 𝓑𝔂 :- ᑕᕼᗩTᕼᑌᖇᗩ ᗰᗩᗪᕼᑌᗷᕼᗩᔕᕼITᕼᗩ",
        },
        { quoted: mek }
      );

      return reply("*➽ 𝓣𝓱𝓪𝓷𝓴𝓼 𝓕𝓸𝓻 𝓤𝓼𝓲𝓷𝓰 𝓒𝓱𝓪𝓽𝓱𝓾𝓻𝓪-𝓜𝓓 ¹³* 🌚❤️");
    } catch (e) {
      console.log(e);
      reply(`❌ Error: ${e.message}`);
    } finally {
      // Temp file එක හැමවිටම delete කරනවා
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }
);
