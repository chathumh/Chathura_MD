const { cmd } = require("../command");
const Tiktok = require("@tobyg74/tiktok-api-dl");

const TiktokDownloader = Tiktok.default || Tiktok;

// Matches tiktok.com, www., m., vt., vm. and short /t/ links
const TT_URL_REGEX =
  /https?:\/\/(?:www\.|m\.|vt\.|vm\.)?tiktok\.com\/[^\s]+/i;

function getUrl(text) {
  const match = text.match(TT_URL_REGEX);
  return match ? match[0] : null;
}

function formatDuration(ms) {
  if (!ms) return "Unknown";
  const total = Math.round(ms / 1000);
  const min = Math.floor(total / 60);
  const sec = total % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
}

function errorText(e) {
  const msg = (e && e.message) || String(e || "");
  if (/invalid|not found|url|link/i.test(msg)) {
    return "*➽ 𝓘𝓷𝓿𝓪𝓵𝓲𝓭 𝓣𝓘𝓚𝓣𝓞𝓚 𝓛𝓲𝓷𝓴 ! 𝓟𝓵𝓮𝓪𝓼𝓮 𝓒𝓱𝓮𝓬𝓴 𝓐𝓷𝓭 𝓣𝓻𝔂 𝓐𝓰𝓪𝓲𝓷 ¹³* 🌚";
  }
  return `*Error:* ${msg}`;
}

cmd(
  {
    pattern: "tt",
    alias: ["tiktok", "ttdl", "ttvideo", "tiktokdl"],
    desc: "Download TikTok Video (No Watermark)",
    category: "download",
    filename: __filename,
  },
  async (robin, mek, m, { from, q, reply }) => {
    try {
      if (!q) return reply("*➽ 𝓟𝓵𝓮𝓪𝓼𝓮 𝓟𝓻𝓸𝓿𝓲𝓭𝓮 𝓪 𝓣𝓘𝓚𝓣𝓞𝓚 𝓛𝓲𝓷𝓴 ! ¹³* 🌚❤️");

      const url = getUrl(q);
      if (!url) return reply("*➽ 𝓘𝓷𝓿𝓪𝓵𝓲𝓭 𝓣𝓘𝓚𝓣𝓞𝓚 𝓛𝓲𝓷𝓴 ! 𝓟𝓵𝓮𝓪𝓼𝓮 𝓒𝓱𝓮𝓬𝓴 𝓐𝓷𝓭 𝓣𝓻𝔂 𝓐𝓰𝓪𝓲𝓷 ¹³* 🌚");

      reply("*පොඩ්ඩක් ඉවසලා ඉන්න ලමයෝ...* 🌚❤️");

      const res = await TiktokDownloader.Downloader(url, { version: "v1" });
      if (!res || res.status !== "success" || !res.result) {
        return reply("*➽ 𝓕𝓪𝓲𝓵𝓮𝓭 𝓽𝓸 𝓓𝓸𝔀𝓷𝓵𝓸𝓪𝓭 𝓥𝓲𝓭𝓮𝓸. 𝓟𝓵𝓮𝓪𝓼𝓮 𝓣𝓻𝔂 𝓐𝓰𝓪𝓲𝓷 𝓛𝓪𝓽𝓮𝓻 ¹³* 🌚");
      }

      const r = res.result;
      const video = r.video || {};
      // playAddr has no watermark
      const videoUrl = (video.playAddr && video.playAddr[0]) || (video.downloadAddr && video.downloadAddr[0]);
      if (!videoUrl) {
        return reply("*➽ 𝓥𝓲𝓭𝓮𝓸 𝓲𝓼 𝓹𝓻𝓲𝓿𝓪𝓽𝓮, 𝓻𝓮𝓶𝓸𝓿𝓮𝓭 𝓸𝓻 𝓷𝓸𝓽 𝓪𝓿𝓪𝓲𝓵𝓪𝓫𝓵𝓮 ¹³* 🌚");
      }

      const cover = (video.cover && video.cover[0]) || (video.originCover && video.originCover[0]);
      const author = (r.author && (r.author.nickname || r.author.uniqueId)) || "Unknown";
      const title = r.desc || "TikTok Video";
      const duration = formatDuration(video.duration);
      const views = r.statistics && r.statistics.playCount != null ? r.statistics.playCount : "Unknown";

      const desc = `
*➽ 𝓣𝓘𝓚𝓣𝓞𝓚 𝓥𝓘𝓓𝓔𝓞 𝓓𝓞𝓦𝓝𝓛𝓞𝓐𝓓𝓔𝓡 ¹³*

👻 *Title*: ${title}
👻 *Author*: ${author}
👻 *Duration*: ${duration}
👻 *Views*: ${views}
👻 *Quality*: ${video.ratio || "Original"}

𝓜𝓪𝓭𝓮 𝓑𝔂 :- ᑕᕼᗩTᕼᑌᖇᗩ ᗰᗩᗪᕼᑌᗷᕼᗩᔕᕼITᕼᗩ
        `;

      if (cover) {
        await robin.sendMessage(
          from,
          { image: { url: cover }, caption: desc },
          { quoted: mek }
        );
      } else {
        await reply(desc);
      }

      await robin.sendMessage(
        from,
        {
          video: { url: videoUrl },
          mimetype: "video/mp4",
          fileName: `tiktok-${r.id || Date.now()}.mp4`,
          caption: `----------TIKTOK VIDEO (${video.ratio || "Original"})----------`,
        },
        { quoted: mek }
      );

      return reply("*➽ 𝓣𝓱𝓪𝓷𝓴𝓼 𝓕𝓸𝓻 𝓤𝓼𝓲𝓷𝓰 𝓒𝓱𝓪𝓽𝓱𝓾𝓻𝓪-𝓜𝓓 ¹³* 🌚❤️");
    } catch (e) {
      console.error(e);
      reply(errorText(e));
    }
  }
);
