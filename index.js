const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');

const num = "94717823266"; // <-- මෙතන ඔයාගේ Number එක දාන්න 94 එක්ක

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: ['Chrome', 'Chrome', '1.0']
  });

  sock.ev.on('creds.update', saveCreds);

  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(num);
        console.log("\nPAIRING CODE: " + code + "\n");
        console.log("Ikkmanata WhatsApp eke daanna!");
      } catch (e) {
        console.log("Pairing Code ganna ba, aye try karanna: " + e);
      }
    }, 3000);
  }

  sock.ev.on('connection.update', (u) => {
    if (u.connection === 'open') console.log("AKUMA-AURA-IMALKA CONNECTED ✅");
    if (u.connection === 'close') {
      if (u.lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start();
      else console.log("Logged Out, session delete karala aye run karanna");
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const from = msg.key.remoteJid;
    const body = msg.message.conversation || msg.message.extendedTextMessage?.text || "";
    if (body.trim() === ".menu") {
      await sock.sendMessage(from, { text: `*AKUMA-AURA-IMALKA MENU*\n\n> .ai - AI Chat\n> .song - Song\n> .sticker - Sticker\n> .menu - Menu` });
    }
  });
}
start();
