const {cmd , commands} = require('../command')
const config = require('../config');

cmd({
    pattern: "alive",
    alias: ["bot","robo"],
    desc: "Check bot online or no.",
    category: "main",
    filename: __filename
},
async(robin, mek, m,{from, quoted, body, isCmd, command, args, q, isGroup, sender, senderNumber, botNumber2, botNumber, pushname, isMe, isOwner, groupMetadata, groupName, participants, groupAdmins, isBotAdmins, isAdmins, reply}) => {
try{
     await robin.sendPresenceUpdate('recording', from);
     await robin.sendMessage(from, { audio: { url: "https://github.com/chathumh/BOT_HELPER/raw/refs/heads/main/audio/yoursperfectguy-sci-fi-congratulations-message-notification-sound-sfx-334728.mp3" }, mimetype: 'audio/mpeg', ptt: true }, { quoted: mek });
     await robin.sendMessage(from,{sticker: { url : "https://github.com/chathumh/BOT_HELPER/blob/main/sticker/sticker_3.png?raw=true" },package: 'CHATHURA_MADHUBHASHITHA'},{ quoted: mek })
return await robin.sendMessage(from,{image: {url: config.ALIVE_IMG},caption: config.ALIVE_MSG},{quoted: mek})
    
}catch(e){
console.log(e)
reply(`${e}`)
}
})

