const fs = require("fs");
if (fs.existsSync("config.env"))
  require("dotenv").config({ path: "./config.env" });

function convertToBool(text, fault = "true") {
  return text === fault ? true : false;
}
module.exports = {
  SESSION_ID: process.env.SESSION_ID || "FUFyhB6B#Thjkn9GI11qfDd6OGxbkGG8-wzxfQUhdz6vsK8WPHiU",
  OWNER_NUM: process.env.OWNER_NUM || "94701681980",
  PREFIX: process.env.PREFIX || '.',
  AUTO_VOICE: process.env.AUTO_VOICE || "true",
  AUTO_STICKER: process.env.AUTO_STICKER || "true",
  AUTO_REPLY: process.env.AUTO_REPLY || "true",
};
