const fs = require("fs");
if (fs.existsSync("config.env"))
  require("dotenv").config({ path: "./config.env" });

function convertToBool(text, fault = "true") {
  return text === fault ? true : false;
}
module.exports = {
  SESSION_ID: process.env.SESSION_ID || "FUFyhB6B#Thjkn9GI11qfDd6OGxbkGG8-wzxfQUhdz6vsK8WPHiU",
  MONGODB: process.env.MONGODB || "mongodb://mongo:GAdnzuUWsfTSFKsizsBReJIQiZaHwhRN@iriguchi.proxy.rlwy.net:26867",
  OWNER_NUM: process.env.OWNER_NUM || "94701681980",
  AUTO_VOICE: process.env.AUTO_VOICE || "true",
  AUTO_STICKER: process.env.AUTO_STICKER || "true",
  AUTO_REPLY: process.env.AUTO_REPLY || "true",
};
