const { cmd } = require("../command");
const { ytmp3, ytmp4 } = require("ytdl-lite");

// Matches youtube.com, m.youtube.com, music.youtube.com, youtu.be links
const YT_URL_REGEX =
  /https?:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?[^\s]*v=[\w-]+|shorts\/[\w-]+|live\/[\w-]+|embed\/[\w-]+)|youtu\.be\/[\w-]+)[^\s]*/i;

const VIDEO_QUALITIES = ["144", "240", "360", "480", "720", "1080", "1440", "2160", "4320", "sd", "hd", "fhd", "fullhd", "2k", "qhd", "4k", "uhd", "8k", "best", "highest", "lowest", "worst"];
const AUDIO_QUALITIES = ["320", "256", "128", "mp3", "m4a", "best"];

function getUrl(text) {
  const match = text.match(YT_URL_REGEX);
  return match ? match[0] : null;
}

function pickOption(text, url, allowed, fallback) {
  const rest = text.replace(url, " ").toLowerCase();
  for (const word of rest.split(/\s+/)) {
    const clean = word.replace(/(mp3|mp4|kbps)$/, "");
    if (allowed.includes(clean)) return clean;
  }
  return fallback;
}

function errorText(e) {
  const code = e && e.code;
  if (code === "VIDEO_UNAVAILABLE" || code === "NO_FORMATS" || code === "NO_RESULTS") {
    return "*➽ 𝓥𝓲𝓭𝓮𝓸 𝓲𝓼 𝓹𝓻𝓲𝓿𝓪𝓽𝓮, 𝓻𝓮𝓶𝓸𝓿𝓮𝓭 𝓸𝓻 𝓷𝓸𝓽 𝓪𝓿𝓪𝓲𝓵𝓪𝓫𝓵𝓮 ¹³* 🌚";
  }
  if (code === "TIMEOUT" || code === "NETWORK" || code === "HTTP_ERROR") {
    return "*➽ 𝓨𝓞𝓤𝓣𝓤𝓑𝓔 𝓭𝓲𝓭 𝓷𝓸𝓽 𝓻𝓮𝓼𝓹𝓸𝓷𝓭. 𝓟𝓵𝓮𝓪𝓼𝓮 𝓽𝓻𝔂 𝓪𝓰𝓪𝓲𝓷 𝓵𝓪𝓽𝓮𝓻 ¹³* 🌚";
  }
  return `*Error:* ${(e && e.message) || e}`;
}

cmd(
  {
    pattern: "yt",
    alias: ["ytvideo", "ytmp4", "ytv"],
    desc: "Download YouTube Video",
    category: "download",
    filename: __filename,
  },
  async (robin, mek, m, { from, q, reply }) => {
    try {
      if (!q) return reply("*➽ 𝓟𝓵𝓮𝓪𝓼𝓮 𝓟𝓻𝓸𝓿𝓲𝓭𝓮 𝓪 𝓨𝓞𝓤𝓣𝓤𝓑𝓔 𝓛𝓲𝓷𝓴 ! ¹³* 🌚❤️");

      const url = getUrl(q);
      if (!url) return reply("*➽ 𝓘𝓷𝓿𝓪𝓵𝓲𝓭 𝓨𝓞𝓤𝓣𝓤𝓑𝓔 𝓛𝓲𝓷𝓴 ! 𝓟𝓵𝓮𝓪𝓼𝓮 𝓒𝓱𝓮𝓬𝓴 𝓐𝓷𝓭 𝓣𝓻𝔂 𝓐𝓰𝓪𝓲𝓷 ¹³* 🌚");

      // Example: ".yt 480 <link>" or ".yt <link> 480" (default: 720)
      const quality = pickOption(q, url, VIDEO_QUALITIES, "720");

      reply("*පොඩ්ඩක් ඉවසලා ඉන්න ලමයෝ...* 🌚❤️");

      const result = await ytmp4(url, quality);
      if (!result || !result.url) {
        return reply("*➽ 𝓕𝓪𝓲𝓵𝓮𝓭 𝓽𝓸 𝓓𝓸𝔀𝓷𝓵𝓸𝓪𝓭 𝓥𝓲𝓭𝓮𝓸. 𝓟𝓵𝓮𝓪𝓼𝓮 𝓣𝓻𝔂 𝓐𝓰𝓪𝓲𝓷 𝓛𝓪𝓽𝓮𝓻 ¹³* 🌚");
      }

      const desc = `
*➽ 𝓨𝓞𝓤𝓣𝓤𝓑𝓔 𝓥𝓘𝓓𝓔𝓞 𝓓𝓞𝓦𝓝𝓛𝓞𝓐𝓓𝓔𝓡 ¹³*

👻 *Title*: ${result.title || "Unknown"}
👻 *Channel*: ${result.author || "Unknown"}
👻 *Duration*: ${result.duration || "Unknown"}
👻 *Quality*: ${result.quality || quality}

𝓜𝓪𝓭𝓮 𝓑𝔂 :- ᑕᕼᗩTᕼᑌᖇᗩ ᗰᗩᗪᕼᑌᗷᕼᗩᔕᕼITᕼᗩ
        `;

      await robin.sendMessage(
        from,
        { image: { url: result.thumbnail }, caption: desc },
        { quoted: mek }
      );

      await robin.sendMessage(
        from,
        {
          video: { url: result.url },
          mimetype: "video/mp4",
          fileName: `${result.title || "video"}.mp4`,
          caption: `----------VIDEO (${result.quality || quality})----------`,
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

cmd(
  {
    pattern: "song",
    alias: ["ytmp3", "ytsong", "ytaudio"],
    desc: "Download YouTube Music (MP3)",
    category: "download",
    filename: __filename,
  },
  async (robin, mek, m, { from, q, reply }) => {
    try {
      if (!q) return reply("*➽ 𝓟𝓵𝓮𝓪𝓼𝓮 𝓟𝓻𝓸𝓿𝓲𝓭𝓮 𝓪 𝓨𝓞𝓤𝓣𝓤𝓑𝓔 𝓛𝓲𝓷𝓴 ! ¹³* 🌚❤️");

      const url = getUrl(q);
      if (!url) return reply("*➽ 𝓘𝓷𝓿𝓪𝓵𝓲𝓭 𝓨𝓞𝓤𝓣𝓤𝓑𝓔 𝓛𝓲𝓷𝓴 ! 𝓟𝓵𝓮𝓪𝓼𝓮 𝓒𝓱𝓮𝓬𝓴 𝓐𝓷𝓭 𝓣𝓻𝔂 𝓐𝓰𝓪𝓲𝓷 ¹³* 🌚");

      // Example: ".song 128 <link>" or ".song <link> m4a" (default: 320 kbps MP3)
      const quality = pickOption(q, url, AUDIO_QUALITIES, "320");

      reply("*පොඩ්ඩක් ඉවසලා ඉන්න ලමයෝ...* 🌚❤️");

      const result = await ytmp3(url, quality);
      if (!result || !result.url) {
        return reply("*➽ 𝓕𝓪𝓲𝓵𝓮𝓭 𝓽𝓸 𝓓𝓸𝔀𝓷𝓵𝓸𝓪𝓭 𝓐𝓾𝓭𝓲𝓸. 𝓟𝓵𝓮𝓪𝓼𝓮 𝓣𝓻𝔂 𝓐𝓰𝓪𝓲𝓷 𝓛𝓪𝓽𝓮𝓻 ¹³* 🌚");
      }

      const isM4a = quality === "m4a";
      const ext = isM4a ? "m4a" : "mp3";

      const desc = `
*➽ 𝓨𝓞𝓤𝓣𝓤𝓑𝓔 𝓜𝓤𝓢𝓘𝓒 𝓓𝓞𝓦𝓝𝓛𝓞𝓐𝓓𝓔𝓡 ¹³*

👻 *Title*: ${result.title || "Unknown"}
👻 *Channel*: ${result.author || "Unknown"}
👻 *Duration*: ${result.duration || "Unknown"}
👻 *Quality*: ${result.quality || quality}

𝓜𝓪𝓭𝓮 𝓑𝔂 :- ᑕᕼᗩTᕼᑌᖇᗩ ᗰᗩᗪᕼᑌᗷᕼᗩᔕᕼITᕼᗩ
        `;

      await robin.sendMessage(
        from,
        { image: { url: result.thumbnail }, caption: desc },
        { quoted: mek }
      );

      await robin.sendMessage(
        from,
        {
          audio: { url: result.url },
          mimetype: isM4a ? "audio/mp4" : "audio/mpeg",
          fileName: `${result.title || "audio"}.${ext}`,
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
