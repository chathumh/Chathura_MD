const fs = require("fs");
if (fs.existsSync("config.env"))
  require("dotenv").config({ path: "./config.env" });

function convertToBool(text, fault = "true") {
  return text === fault ? true : false;
}
module.exports = {
  SESSION_ID: process.env.SESSION_ID || "8Vt1RIoB#Z6_FZxrxSl-YDcu3JaOcxWsI3q8nh2g4Qwlgk0nwZBo",
  MONGODB: process.env.MONGODB || "mongodb://mongo:GAdnzuUWsfTSFKsizsBReJIQiZaHwhRN@iriguchi.proxy.rlwy.net:26867",
  OWNER_NUM: process.env.OWNER_NUM || "94701681980",
};
