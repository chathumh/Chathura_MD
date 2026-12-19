
const { cmd, commands } = require("../command");
const config = require("../config");

const MENU_IMAGE =
  "https://github.com/chathumh/Web_Pair_Original/blob/main/pictures/WhatsApp%20Image%202026-12-06%20at%2010.52.03%20AM.jpeg?raw=true";

const CATEGORY_NAMES = {
  main: "MAIN",
  ai: "ARTIFICIAL INTELLIGENCE",
  download: "DOWNLOAD",
  group: "GROUP MANAGEMENT",
  owner: "OWNER",
  convert: "CONVERT",
  search: "SEARCH",
  tools: "TOOLS",
  fun: "FUN & ENTERTAINMENT",
  game: "GAMES",
  anime: "ANIME",
  sticker: "STICKER",
  misc: "OTHER COMMANDS"
};

cmd(
  {
    pattern: "menu",
    alias: ["getmenu"],
    desc: "Premium bot command menu",
    category: "main",
    filename: __filename,
  },
  async (robin, mek, m, { from, pushname, reply }) => {
    try {
      const prefix = config.PREFIX || ".";
      const grouped = {};
      const seen = new Set();

      // Automatically collect registered commands
      for (const command of commands) {
        if (
          !command.pattern ||
          command.dontAddCommandList ||
          seen.has(command.pattern)
        ) continue;

        seen.add(command.pattern);

        const category = (command.category || "misc").toLowerCase();

        if (!grouped[category]) grouped[category] = [];

        const aliases = Array.isArray(command.alias)
          ? command.alias
          : command.alias
          ? [command.alias]
          : [];

        grouped[category].push({
          pattern: command.pattern,
          aliases,
          desc: command.desc || "No description"
        });
      }

      // Build premium menu
      let menuText = `
╭━━━━━━━━━━━━━━━━━━━━╮
┃  ✦  C H A T H U R A  ✦
┃    A D V A N C E D
┃      U L T I M A T E
╰━━━━━━━━━━━━━━━━━━━━╯

  👋 Hello, *${pushname || "User"}*!

  ✨ Welcome to Chathura Advanced
  🚀 Your Powerful WhatsApp Assistant

╭━━━━━━━━━━━━━━━━━━━━╮
┃  👑 BOT INFORMATION
╰━━━━━━━━━━━━━━━━━━━━╯
┃ ▫️ Prefix : ${prefix}
┃ ▫️ Commands : ${commands.filter(c => c.pattern && !c.dontAddCommandList).length}
┃ ▫️ Platform : WhatsApp
┃ ▫️ Status : Online 🟢
╰━━━━━━━━━━━━━━━━━━━━╯
`;

      // Sort and display categories
      const categories = Object.keys(grouped).sort();

      for (const category of categories) {
        const title =
          CATEGORY_NAMES[category] ||
          category.replace(/_/g, " ").toUpperCase();

        menuText += `
╭━━━━━━━━━━━━━━━━━━━━╮
┃  ✦ ${title}
╰━━━━━━━━━━━━━━━━━━━━╯
`;

        for (const item of grouped[category]) {
          menuText += `┃ ✧ ${prefix}${item.pattern}\n`;

          if (item.aliases.length) {
            menuText += `┃   ↳ Alias: ${item.aliases.join(", ")}\n`;
          }

          menuText += `┃   ↳ ${item.desc}\n`;
        }

        menuText += `╰━━━━━━━━━━━━━━━━━━━━╯\n`;
      }

      menuText += `
╭━━━━━━━━━━━━━━━━━━━━╮
┃  💎 PREMIUM EXPERIENCE
╰━━━━━━━━━━━━━━━━━━━━╯
┃ ⚡ Fast & Powerful
┃ 🤖 Smart AI Assistant
┃ 🎬 Media Downloader
┃ 🎨 Creative Tools
┃ 🎮 Fun & Games
╰━━━━━━━━━━━━━━━━━━━━╯

   🥶 *POWERED BY CHATHURA-MD* 🥶

   ✦ Thank you for using our bot!
   ✦ Enjoy the Ultimate Experience.

> CHATHURA ADVANCED | PREMIUM MENU
`;

      await robin.sendMessage(
        from,
        {
          image: { url: MENU_IMAGE },
          caption: menuText,
        },
        { quoted: mek }
      );

    } catch (error) {
      console.error("Premium Menu Error:", error);
      reply(`❌ Menu Error: ${error.message}`);
    }
  }
);
