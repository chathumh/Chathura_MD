const { cmd, commands } = require("../command");
const { defult: getFbVideoInfo } = import("fb-downloader-scrapper");

cmd(
  {
    pattern: "fb",
    alias: ["facebook"],
    desc: "Download Facebook Video",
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
      if (!q) return reply("*➽ 𝓟𝓵𝓮𝓪𝓼𝓮 𝓟𝓻𝓸𝓿𝓲𝓭𝓮 𝓪 𝓥𝓪𝓵𝓲𝓭 𝓕𝓪𝓬𝓮𝓫𝓸𝓸𝓴 𝓤𝓡𝓛 ! ¹³* 🌚❤️");

      // Validate the Facebook URL format
      const fbRegex = /(https?:\/\/)?(www\.)?(facebook|fb)\.com\/.+/;
      if (!fbRegex.test(q))
        return reply("*➽ 𝓘𝓷𝓿𝓪𝓵𝓲𝓯 𝓕𝓪𝓬𝓮𝓫𝓸𝓸𝓴 𝓤𝓡𝓛 ! 𝓟𝓵𝓮𝓪𝓼𝓮 𝓒𝓱𝓮𝓬𝓴 𝓐𝓷𝓭 𝓽𝓻𝔂 𝓐𝓰𝓪𝓲𝓷 ¹³* 🌚");

      // Fetch video details
      reply("*පොඩ්ඩක් ඉවසලා ඉන්න ලමයෝ...* 🌚❤️");

      const result = await getFbVideoInfo(q);

      if (!result || (!result.sd && !result.hd)) {
        return reply("*➽ 𝓕𝓪𝓲𝓵𝓮𝓭 𝓽𝓸 𝓓𝓸𝔀𝓷𝓵𝓸𝓪𝓭 𝓥𝓲𝓭𝓮𝓸. 𝓟𝓵𝓮𝓪𝓼𝓮 𝓽𝓻𝔂 𝓐𝓰𝓪𝓲𝓷 𝓛𝓪𝓽𝓮𝓻 ¹³* 🌚");
      }

      const { title, sd, hd } = result;

      // Prepare and send the message with video details
      let desc = `
*➽ 𝓒𝓱𝓪𝓽𝓱𝓾𝓻𝓪 𝓕𝓑 𝓥𝓲𝓭𝓮𝓸 𝓓𝓸𝔀𝓷𝓵𝓸𝓪𝓭𝓮𝓻 ¹³*

👻 *Title*: ${title || "Unknown"}
👻 *Quality*: ${hd ? "HD Available" : "SD Only"}

𝓜𝓪𝓭𝓮 𝓑𝔂 :- ᑕᕼᗩTᕼᑌᖇᗩ ᗰᗩᗪᕼᑌᗷᕼᗩᔕᕼITᕼᗩ
        `;
      await robin.sendMessage(
        from,
        {
          image: {
            url: "https://github.com/chathumh/Web_Pair_Original/blob/main/pictures/chathura-fb-downloader.png?raw=true",
          },
          caption: desc,
        },
        { quoted: mek }
      );
      // Send the video if available
      if (hd) {
        await robin.sendMessage(
          from,
          { video: { url: hd }, caption: "----------HD VIDEO----------" },
          { quoted: mek }
        );
        await robin.sendMessage(
          from,
          { video: { url: sd }, caption: "----------SD VIDEO----------" },
          { quoted: mek }
        );
      } else if (sd) {
        await robin.sendMessage(
          from,
          { video: { url: sd }, caption: "----------SD VIDEO----------" },
          { quoted: mek }
        );
      } else {
        return reply("*➽ 𝓝𝓸 𝓓𝓸𝔀𝓷𝓵𝓸𝓪𝓭𝓪𝓫𝓵𝓮 𝓥𝓲𝓭𝓮𝓸 𝓕𝓸𝓾𝓷𝓭 ! ¹³* 🌚");
      }

      return reply("*➽ 𝓣𝓱𝓪𝓷𝓴𝓼 𝓕𝓸𝓻 𝓤𝓼𝓲𝓷𝓰 𝓒𝓱𝓪𝓽𝓱𝓾𝓻𝓪-𝓜𝓓 ¹³* 🌚❤️");
    } catch (e) {
      console.error(e);
      reply(`*Error:* ${e.message || e}`);
    }
  }
);
