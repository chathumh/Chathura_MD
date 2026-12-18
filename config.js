const fs = require("fs");
if (fs.existsSync("config.env"))
  require("dotenv").config({ path: "./config.env" });

function convertToBool(text, fault = "true") {
  return text === fault ? true : false;
}
module.exports = {
  SESSION_ID: process.env.SESSION_ID || "FUFyhB6B#Thjkn9GI11qfDd6OGxbkGG8-wzxfQUhdz6vsK8WPHiU",
  OWNER_NUM: process.env.OWNER_NUM || "94701681980",
  PREFIX: process.env.PREFIX || ".",
  ALIVE_IMG: process.env.ALIVE_IMG || "https://github.com/chathumh/Web_Pair_Original/blob/main/pictures/WhatsApp%20Image%202026-12-06%20at%2010.52.03%20AM.jpeg?raw=true",
  ALIVE_MSG: process.env.ALIVE_MSG || "Hello , I am alive now!!\n\n🥶𝐌𝐚𝐝𝐞 𝐛𝐲 Chathura-MD🥶",
  MODE: process.env.MODE || "public",
  AUTO_VOICE: process.env.AUTO_VOICE || "true",
  AUTO_STICKER: process.env.AUTO_STICKER || "true",
  AUTO_REPLY: process.env.AUTO_REPLY || "true",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "AQ.Ab8RN6LPWPz8PbDPxzVXw64YwPR89jsmW_3TmXPBN2EsECWJjg",
  MOVIE_API_KEY: process.env.MOVIE_API_KEY || "15db98b0cb62ba38abf756d956abd8cb",
};
