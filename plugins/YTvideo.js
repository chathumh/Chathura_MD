
const { cmd } = require("../command");
const yts = require("yt-search");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");

cmd(
  {
    pattern: "video",
    desc: "Download YouTube Video 480p",
    category: "download",
    filename: __filename,
  },
  async (robin, mek, m, { from, q, reply }) => {
    let outputFile;

    try {
      if (!q) {
        return reply("*YouTube video name or link එකක් දෙන්න* 🎥❤️");
      }

      await reply("🔎 *Searching YouTube...*");

      const search = await yts(q);
      const data = search.videos?.[0];

      if (!data?.url) {
        return reply("❌ Video not found.");
      }

      const id = crypto.randomBytes(6).toString("hex");
      outputFile = path.join(os.tmpdir(), `${id}.mp4`);

      await robin.sendMessage(
        from,
        {
          image: { url: data.thumbnail },
          caption:
            `🎥 *CHATHURA VIDEO DOWNLOADER*\n\n` +
            `👻 *Title:* ${data.title}\n` +
            `👻 *Duration:* ${data.timestamp}\n` +
            `👻 *Views:* ${data.views}\n` +
            `👻 *Channel:* ${data.author?.name || "Unknown"}\n\n` +
            `⏳ *Downloading 480p...*\n\nMade by CHATHURA ❤️`,
        },
        { quoted: mek }
      );

      const args = [
        "--no-playlist",
        "--no-warnings",
        "--max-filesize", "100M",
        "-f", "bv*[height<=480]+ba/b[height<=480]/b",
        "--merge-output-format", "mp4",
        "--recode-video", "mp4",
        "-o", outputFile,
        data.url,
      ];

      await new Promise((resolve, reject) => {
        const process = spawn("yt-dlp", args);
        let errorOutput = "";

        const timeout = setTimeout(() => {
          process.kill("SIGKILL");
          reject(new Error("Download timed out."));
        }, 300000);

        process.stderr.on("data", (chunk) => {
          errorOutput += chunk.toString();
        });

        process.on("error", (err) => {
          clearTimeout(timeout);
          reject(err);
        });

        process.on("close", (code) => {
          clearTimeout(timeout);

          if (code === 0) {
            resolve();
          } else {
            reject(new Error(errorOutput.slice(-1500) || "yt-dlp failed."));
          }
        });
      });

      if (!fs.existsSync(outputFile)) {
        throw new Error("Video file not created.");
      }

      await robin.sendMessage(
        from,
        {
          video: fs.readFileSync(outputFile),
          mimetype: "video/mp4",
          fileName: `${id}.mp4`,
          caption: `🎥 *${data.title}*\n\n480p MP4\nMade by CHATHURA ❤️`,
        },
        { quoted: mek }
      );

      return reply("*Video Download Completed!* ❤️");

    } catch (error) {
      console.error("YT VIDEO ERROR:", error);
      return reply(`❌ Video Error: ${error.message}`);
    } finally {
      if (outputFile && fs.existsSync(outputFile)) {
        fs.unlinkSync(outputFile);
      }
    }
  }
);
