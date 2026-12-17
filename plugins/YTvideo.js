
const { cmd } = require("../command");
const yts = require("yt-search");
const axios = require("axios");

cmd(
  {
    pattern: "video",
    desc: "Download YouTube Video",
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
      reply,
    }
  ) => {
    try {
      if (!q) {
        return reply("*Provide a YouTube name or link.* 🎥❤️");
      }

      await reply("🔍 *Searching YouTube...*");

      // Search YouTube
      const search = await yts(q);

      if (!search.videos || !search.videos.length) {
        return reply("❌ No video found!");
      }

      const data = search.videos[0];
      const url = data.url;

      // Video information
      const desc = `
🎥 *CHATHURA VIDEO DOWNLOADER* 🎥

👻 *Title:* ${data.title}
👻 *Duration:* ${data.timestamp}
👻 *Views:* ${data.views}
👻 *Uploaded:* ${data.ago}
👻 *Channel:* ${data.author.name}
👻 *Link:* ${data.url}

✨ *Made by CHATHURA*
`;

      // Send thumbnail
      await robin.sendMessage(
        from,
        {
          image: { url: data.thumbnail },
          caption: desc,
        },
        { quoted: mek }
      );

      await reply("⬇️ *Downloading Video... Please wait!*");

      // Download function
      const downloadVideo = async (videoUrl, quality = "480") => {
        const apiUrl =
          `https://p.oceansaver.in/ajax/download.php?format=${quality}` +
          `&url=${encodeURIComponent(videoUrl)}` +
          `&api=dfcb6d76f2f6a9894gjkege8a4ab232222`;

        const response = await axios.get(apiUrl, {
          timeout: 30000,
        });

        if (!response.data || !response.data.success) {
          throw new Error("Video download request failed.");
        }

        const { id, title } = response.data;

        if (!id) {
          throw new Error("Download ID not received.");
        }

        const progressUrl =
          `https://p.oceansaver.in/ajax/progress.php?id=${id}`;

        // Check download progress
        let attempts = 0;
        const maxAttempts = 60;

        while (attempts < maxAttempts) {
          const progress = await axios.get(progressUrl, {
            timeout: 30000,
          });

          if (
            progress.data &&
            progress.data.success &&
            progress.data.progress === 1000 &&
            progress.data.download_url
          ) {
            const videoBuffer = await axios.get(
              progress.data.download_url,
              {
                responseType: "arraybuffer",
                timeout: 120000,
              }
            );

            return {
              buffer: Buffer.from(videoBuffer.data),
              title: title || data.title,
            };
          }

          if (progress.data && progress.data.text === "error") {
            throw new Error("Video processing failed.");
          }

          attempts++;
          await new Promise((resolve) => setTimeout(resolve, 3000));
        }

        throw new Error("Download timed out. Try again.");
      };

      // Video quality
      const quality = "480";

      // Download video
      const video = await downloadVideo(url, quality);

      // Send video
      await robin.sendMessage(
        from,
        {
          video: video.buffer,
          mimetype: "video/mp4",
          fileName: `${video.title}.mp4`,
          caption: `🎥 *${video.title}*\n\n✨ *Made by CHATHURA*`,
        },
        { quoted: mek }
      );

      reply("*Thanks for using Chathura-MD!* 🎥❤️");

    } catch (e) {
      console.error("VIDEO DOWNLOAD ERROR:", e);

      reply(`❌ *Video Download Error:*\n${e.message}`);
    }
  }
);
