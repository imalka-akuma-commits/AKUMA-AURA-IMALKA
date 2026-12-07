const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: ['AKUMA-AURA-IMALKA', 'Chrome', '1.0']
  });

  // ඔයාගේ WhatsApp Number එක මෙතන දාන්න - 94 එක්ක, + නැතුව
  // උදා: 94712345678
  if (!sock.authState.creds.registered) {
    const num = "94717823266";
    setTimeout(async () => {
      let code = await sock.requestPairingCode(num);
      console.log("PAIRING CODE:", code);
    }, 3000);
  }

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (u) => {
    if (u.connection === 'open') console.log("AKUMA-AURA-IMALKA CONNECTED ✅");
    if (u.connection === 'close') start();
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const from = msg.key.remoteJid;
    const body = msg.message.conversation || msg.message.extendedTextMessage?.text || "";

    // ===== ADVANCE LIST MENU =====
    if (body.trim() === ".menu" || body.trim() === ".list" || body.trim() === "menu") {
      const menuText = `╭─「 *AKUMA-AURA-IMALKA* 」─
│
│  *GROUP MESSAGE*
│  *Sent by AKUMA-AURA-IMALKA*
│
├─ *MAIN MENU* ─
│
│  ▸  .ai - AI Chat
│  ▸  .song - Song Download
│  ▸  .video - Video Download
│  ▸  .sticker - Make Sticker
│  ▸  .meme - Meme Maker
│  ▸  .img - AI Image
│
├─ *GROUP MENU* ─
│
│  ▸  .kick - Remove User
│  ▸  .add - Add User
│  ▸  .tagall - Tag All
│  ▸  .antilink - Anti Link
│  ▸  .promote - Make Admin
│
├─ *OWNER MENU* ─
│
│  ▸  .alive - Bot Alive
│  ▸  .ping - Speed Test
│  ▸  .owner - Owner Info
│
╰─ *AKUMA-AURA-IMALKA © 2026* ─
│
│  *Reply a command to use*
│  *Ex: .ai , .song*`;

      await sock.sendMessage(from, {
        image: fs.readFileSync('./bot.jpg'),
        caption: menuText,
        contextInfo: {
          isForwarded: true,
          forwardingScore: 999,
          forwardedNewsletterMessageInfo: {
            newsletterJid: '120363000000000000@newsletter',
            newsletterName: 'AKUMA-AURA-IMALKA',
            serverMessageId: 1
          }
        }
      }, { quoted: null });
      return;
    }

    // ===== අනිත් Commands - එකක්වත් වැඩ කරන්නේ නැහැ =====
    if (body.startsWith(".")) {
      await sock.sendMessage(from, {
        text: `*AKUMA-AURA-IMALKA*\n\n> _This command is in Preview Mode._\n> _Please use .menu to view list._`,
        contextInfo: { isForwarded: true, forwardingScore: 999 }
      }, { quoted: null });
      return;
    }
  });
}
start();
