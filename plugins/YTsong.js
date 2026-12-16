try {
  if (!q) return reply("*නමක් හරි ලින්ක් එකක් හරි දෙන්න* 🌚❤️");

  const search = await yts(q);
  const data = search?.videos?.[0];
  if (!data) return reply("❌ කිසිම result එකක් හම්බුණේ නෑ.");

  const url = data.url;

  // Duration check (download කරන්න කලින්)
  const durationParts = (data.timestamp || "0:00").split(":").map(Number);
  const totalSeconds =
    durationParts.length === 3
      ? durationParts[0] * 3600 + durationParts[1] * 60 + durationParts[2]
      : durationParts[0] * 60 + durationParts[1];

  if (totalSeconds > 1800) {
    return reply("⏱️ audio limit is 30 minitues");
  }

  let desc = `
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

  const songData = await ytmp3(url, "128");
  console.log(songData); // debug: මොකක්ද එන්නේ කියලා බලන්න

  const downloadUrl = songData?.download?.url;
  if (!downloadUrl) {
    return reply("❌ Download link එක ගන්න බැරි වුණා. පස්සේ ආයෙ try කරන්න.");
  }

  await robin.sendMessage(
    from,
    { audio: { url: downloadUrl }, mimetype: "audio/mpeg" },
    { quoted: mek }
  );

  await robin.sendMessage(
    from,
    {
      document: { url: downloadUrl },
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
}
