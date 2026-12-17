const { cmd } = require("../command");
const yts = require("yt-search");
const { ytmp3 } = require("@vreden/youtube_scraper");

// YouTube link ekakin videoId eka gannawa
function getVideoId(text) {
  const m = text.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

function toSeconds(timestamp) {
  const p = timestamp.split(":").map(Number);
  return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
}

cmd(
  {
    pattern: "song",
    react: "🎵",
    desc: "Download Song",
    category: "download",
    filename: __filename,
  },
  async (robin, mek, m, { from, q, reply }) => {
    try {
      if (!q) return reply("*නමක් හරි ලින්ක් එකක් හරි දෙන්න* 🌚❤️");

      // Search (link ekak nam videoId eken)
      const id = getVideoId(q);
      let data;
      if (id) {
        data = await yts({ videoId: id });
      } else {
        const search = await yts(q);
        data = search.videos[0];
      }
      if (!data) return reply("❌ Song eka hambune na.");

      const url = data.url;

      // Duration check (limit: 30 minutes) - download karanna kalin
      if (toSeconds(data.timestamp) > 1800) {
        return reply("⏱️ Audio limit is 30 minutes");
      }

      const desc = `
*❤️ROBIN SONG DOWNLOADER❤️*

👻 *title* : ${data.title}
👻 *time* : ${data.timestamp}
👻 *ago* : ${data.ago}
👻 *views* : ${data.views}
👻 *url* : ${data.url}

𝐌𝐚𝐝𝐞 𝐛𝐲 𝐒_𝐈_𝐇_𝐈_𝐋_𝐄_𝐋
`;

      await robin.sendMessage(
        from,
        { image: { url: data.thumbnail }, caption: desc },
        { quoted: mek }
      );

      // Download audio
      const songData = await ytmp3(url, "128");
      if (!songData || !songData.status || !songData.download?.url) {
        return reply("❌ Download link eka ganna bari una. Passe try karanna.");
      }
      const dlUrl = songData.download.url;

      // Audio message
      await robin.sendMessage(
        from,
        { audio: { url: dlUrl }, mimetype: "audio/mpeg" },
        { quoted: mek }
      );

      // Document widiyata
      await robin.sendMessage(
        from,
        {
          document: { url: dlUrl },
          mimetype: "audio/mpeg",
          fileName: `${data.title}.mp3`,
          caption: "𝐌𝐚𝐝𝐞 𝐛𝐲 𝐒_𝐈_𝐇_𝐈_𝐋_𝐄_𝐋",
        },
        { quoted: mek }
      );

      return reply("*Thanks for using my bot* 🌚❤️");
    } catch (e) {
      console.log(e);
      reply(`❌ Error: ${e.message}`);
    }
  }
);
