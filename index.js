const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({ logger: pino({ level: 'silent' }), printQRInTerminal: false, auth: state, browser: ['AKUMA-AURA-IMALKA','Chrome','1.0'] });
  if (!sock.authState.creds.registered) {
    const num = "947XXXXXXXX"; // ඔයාගේ Number එක දාන්න
    setTimeout(async () => {
      let code = await sock.requestPairingCode(num);
      console.log("PAIRING CODE:", code);
    }, 3000);
  }
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (u) => { if (u.connection === 'open') console.log("AKUMA-AURA-IMALKA CONNECTED ✅"); if (u.connection === 'close') start(); });
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const from = msg.key.remoteJid;
    const body = msg.message.conversation || msg.message.extendedTextMessage?.text || "";
    if (body.trim() === ".menu") {
      const menuText = `╭─「 *AKUMA-AURA-IMALKA* 」─\n│\n│  *GROUP MESSAGE*\n│  *Sent by AKUMA-AURA-IMALKA*\n│\n├─ *MAIN MENU* ─\n│\n│  ▸  .ai - AI Chat\n│  ▸  .song - Song Download\n│  ▸  .video - Video Download\n│  ▸  .sticker - Make Sticker\n│  ▸  .meme - Meme Maker\n│  ▸  .img - AI Image\n│\n├─ *GROUP MENU* ─\n│\n│  ▸  .kick - Remove User\n│  ▸  .add - Add User\n│  ▸  .tagall - Tag All\n│  ▸  .antilink - Anti Link\n│\n╰─ *AKUMA-AURA-IMALKA © 2026* ─`;
      await sock.sendMessage(from, { image: fs.readFileSync('./bot.jpg'), caption: menuText, contextInfo: { isForwarded: true, forwardingScore: 999, forwardedNewsletterMessageInfo: { newsletterJid: '120363000000000000@newsletter', newsletterName: 'AKUMA-AURA-IMALKA', serverMessageId: 1 } } }, { quoted: null });
      return;
    }
    if (body.startsWith(".")) {
      await sock.sendMessage(from, { text: `*AKUMA-AURA-IMALKA*\n\n> _This command is in Preview Mode._\n> _Please use .menu_` }, { quoted: null });
      return;
    }
  });
}
start();
