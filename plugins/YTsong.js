
const { cmd } = require("../command");
const yts = require("yt-search");
const { YtDlp } = require("ytdlp-nodejs");

const ytdlp = new YtDlp();

const MAX_SIZE = 60 * 1024 * 1024; // 60 MB

async function searchVideo(query) {
  if (/^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\//i.test(query)) {
    return query.startsWith("http") ? query : `https://${query}`;
  }

  const result = await yts(query);
  if (!result.videos || !result.videos.length) {
    throw new Error("No YouTube videos found!");
  }

  return result.videos[0].url;
}

async function downloadMedia(url, type) {
  let stream;

  if (type === "mp3") {
    stream = ytdlp
      .stream(url)
      .filter("audioonly")
      .quality(5)
      .type("mp3");
  } else {
    stream = ytdlp
      .stream(url)
      .filter("mergevideo")
      .quality("480p")
      .type("mp4");
  }

  const buffer = await stream.toBuffer();

  if (!buffer || !buffer.length) {
    throw new Error("Download returned an empty file.");
  }

  if (buffer.length > MAX_SIZE) {
    throw new Error("File is too large to send through WhatsApp (60 MB limit).");
  }

  return buffer;
}

// ===============================
// SONG DOWNLOADER - MP3
// ===============================

cmd(
  {
    pattern: "song",
    alias: ["mp3", "ytaudio"],
    desc: "Download YouTube songs",
    category: "download",
    filename: __filename,
  },
  async (robin, mek, m, { from, q, reply }) => {
    try {
      if (!q) {
        return reply("❌ Please provide a song name or YouTube URL.\n\nExample: .song Shape of You");
      }

      await reply("🎵 Searching for your song...");

      const url = await searchVideo(q);
      const info = await ytdlp.getInfoAsync(url);

      if (info.duration > 900) {
        return reply("❌ Song is too long. Maximum duration is 15 minutes.");
      }

      await reply(
        `🎶 *CHATHURA ADVANCED MP3 DOWNLOADER*\n\n` +
        `📌 *Title:* ${info.title}\n` +
        `⏱️ *Duration:* ${info.duration_string || info.duration}\n\n` +
        `⏳ Downloading MP3...`
      );

      const buffer = await downloadMedia(url, "mp3");

      await robin.sendMessage(
        from,
        {
          audio: buffer,
          mimetype: "audio/mpeg",
          fileName: `${info.title}.mp3`,
          ptt: false,
        },
        { quoted: mek }
      );

    } catch (error) {
      console.error("SONG DOWNLOAD ERROR:", error);
      reply(`❌ Song Download Error:\n${error.message}`);
    }
  }
);

// ===============================
// VIDEO DOWNLOADER - MP4 480P
// ===============================

cmd(
  {
    pattern: "video",
    alias: ["mp4", "ytvideo"],
    desc: "Download YouTube videos",
    category: "download",
    filename: __filename,
  },
  async (robin, mek, m, { from, q, reply }) => {
    try {
      if (!q) {
        return reply("❌ Please provide a video name or YouTube URL.\n\nExample: .video Alan Walker Faded");
      }

      await reply("🔎 Searching for your video...");

      const url = await searchVideo(q);
      const info = await ytdlp.getInfoAsync(url);

      if (info.duration > 900) {
        return reply("❌ Video is too long. Maximum duration is 15 minutes.");
      }

      await reply(
        `🎬 *CHATHURA ADVANCED VIDEO DOWNLOADER*\n\n` +
        `📌 *Title:* ${info.title}\n` +
        `⏱️ *Duration:* ${info.duration_string || info.duration}\n` +
        `📺 *Quality:* 480P\n\n` +
        `⏳ Downloading MP4...`
      );

      const buffer = await downloadMedia(url, "mp4");

      await robin.sendMessage(
        from,
        {
          video: buffer,
          mimetype: "video/mp4",
          fileName: `${info.title}.mp4`,
          caption: `🎬 *${info.title}*\n\n📺 Quality: 480P\n\n⚡ Downloaded by Chathura Advanced`,
        },
        { quoted: mek }
      );

    } catch (error) {
      console.error("VIDEO DOWNLOAD ERROR:", error);
      reply(`❌ Video Download Error:\n${error.message}`);
    }
  }
);
