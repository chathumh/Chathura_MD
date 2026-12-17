const { cmd } = require("../command");
const yts = require("yt-search");
const axios = require("axios");

// API key eka code eke nathuwa env eken gannawa (.env ekata OCEAN_API_KEY danna)
const API_KEY = process.env.OCEAN_API_KEY || "dfcb6d76f2f6a9894gjkege8a4ab232222";
const QUALITY = "480"; // 360 / 480 / 720 (wadi quality = wadi size)
const MAX_TRIES = 36; // 36 x 5s = minutes 3k wait karanawa

function getVideoId(text) {
  const m = text.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

function toSeconds(timestamp) {
  const p = timestamp.split(":").map(Number);
  return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function downloadVideo(url, quality) {
  const apiUrl = `https://p.oceansaver.in/ajax/download.php?format=${quality}&url=${encodeURIComponent(
    url
  )}&api=${API_KEY}`;
  const response = await axios.get(apiUrl);

  if (!response.data || !response.data.success) {
    throw new Error("Failed to fetch video details.");
  }

  const { id, title } = response.data;
  const progressUrl = `https://p.oceansaver.in/ajax/progress.php?id=${id}`;

  for (let i = 0; i < MAX_TRIES; i++) {
    const progress = await axios.get(progressUrl);
    if (progress.data.success && progress.data.progress === 1000) {
      const videoBuffer = await axios.get(progress.data.download_url, {
        responseType: "arraybuffer",
      });
      return { buffer: videoBuffer.data, title };
    }
    await sleep(5000);
  }
  throw new Error("Timeout: video eka hadaganna wenne na.");
}

cmd(
  {
    pattern: "video",
    react: "🎥",
    desc: "Download YouTube Video",
    category: "download",
    filename: __filename,
  },
  async (robin, mek, m, { from, q, reply }) => {
    try {
      if (!q) return reply("*Provide a name or a YouTube link.* 🎥❤️");

      const id = getVideoId(q);
      let data;
      if (id) {
        data = await yts({ videoId: id });
      } else {
        const search = await yts(q);
        data = search.videos[0];
      }
      if (!data) return reply("❌ Video eka hambune na.");

      // Limit: minutes 20
      if (toSeconds(data.timestamp) > 1200) {
        return reply("⏱️ Video limit is 20 minutes");
      }

      const desc = `🎥 *ROBIN MAX VIDEO DOWNLOADER* 🎥

👻 *Title* : ${data.title}
👻 *Duration* : ${data.timestamp}
👻 *Views* : ${data.views}
👻 *Uploaded* : ${data.ago}
👻 *Channel* : ${data.author.name}
👻 *Link* : ${data.url}

𝐌𝐚𝐝𝐞 𝐛𝐲 ROBIN MAX`;

      await robin.sendMessage(
        from,
        { image: { url: data.thumbnail }, caption: desc },
        { quoted: mek }
      );

      const video = await downloadVideo(data.url, QUALITY);

      await robin.sendMessage(
        from,
        {
          video: video.buffer,
          mimetype: "video/mp4",
          caption: `🎥 *${video.title}*\n\n𝐌𝐚𝐝𝐞 𝐛𝐲 ROBIN MAX`,
        },
        { quoted: mek }
      );

      reply("*Thanks for using my bot!* 🎥❤️");
    } catch (e) {
      console.error(e);
      reply(`❌ Error: ${e.message}`);
    }
  }
);
