import makeWASocket, { useMultiFileAuthState, DisconnectReason, downloadContentFromMessage } from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';

const num = "94717823266";

// ===== BOT IMAGE - 1 PARAK WITHARAI LOAD WENNE =====
let botImage = null;
try {
  botImage = fs.readFileSync('./bot.jpg');
  console.log("bot.jpg loaded ✅");
} catch {
  console.log("bot.jpg na! GitHub eke bot.jpg thiyenawada balanna");
}

const MENU_TEXT = `╭─── *AKUMA-AURA-IMALKA* ───
│
│ 👤 *OWNER MENU*
│ .menu - Menu eka
│ .ping - Speed Check
│ .alive - Bot Alive da?
│
│ 🤖 *AI & FUN*
│ .ai <prashnaya> - AI Chat
│ .song <nama> - Song Download
│
│ 🎨 *MEDIA*
│ .sticker - Photo eka sticker karanna
│
│ Owner: Imalka
╰──────────────────`;

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: ['AKUMA-AURA', 'Chrome', '1.0'],
    syncFullHistory: false,
    markOnlineOnConnect: false,
    generateHighQualityLinkPreview: false,
    getMessage: async () => undefined,
    defaultQueryTimeoutMs: 10000,
    keepAliveIntervalMs: 5000,
    retryRequestDelayMs: 200,
    maxMsgRetryCount: 2
  });

  sock.ev.on('creds.update', saveCreds);

  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(num);
        console.log("\n==============================");
        console.log("PAIRING CODE: " + code);
        console.log("WhatsApp > Linked Devices > Link with phone number");
        console.log("==============================\n");
      } catch (e) {
        console.log("Pairing Error: " + e);
      }
    }, 2000);
  }

  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect } = u;
    if (connection === 'open') console.log("AKUMA-AURA-IMALKA CONNECTED ✅ FAST MODE");
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) start();
      else console.log("Logged Out! session folder eka delete karala aye run karanna");
    }
  });

  // ===== HAMA MESSAGE EKAKATAMA REPLY YANA SYSTEM =====
  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const msg of messages) {
      handleMsg(msg).catch(() => {});
    }
  });

  async function handleMsg(msg) {
    if (!msg.message) return;
    if (msg.key.id.startsWith('BAE5')) return;

    const from = msg.key.remoteJid;
    const body = msg.message.conversation 
      || msg.message.extendedTextMessage?.text 
      || msg.message.imageMessage?.caption 
      || msg.message.videoMessage?.caption 
      || "";

    if (!body.startsWith('.')) return;

    const space = body.indexOf(' ');
    const cmd = (space === -1 ? body.slice(1) : body.slice(1, space)).toLowerCase();
    const text = space === -1 ? '' : body.slice(space + 1).trim();

    const reply = (t) => sock.sendMessage(from, { text: t });

    // ===== COMMANDS - HAMA EKAKATAMA REPLY =====
    if (cmd === 'menu' || cmd === 'help' || cmd === 'list') {
      if (botImage) return sock.sendMessage(from, { image: botImage, caption: MENU_TEXT });
      return reply(MENU_TEXT);
    }

    if (cmd === 'ping' || cmd === 'speed') {
      const s = Date.now();
      return reply(`Pong! 🏓\nSpeed: ${Date.now() - s}ms\nBot ON ✅ FAST MODE`);
    }

    if (cmd === 'alive') {
      if (botImage) return sock.sendMessage(from, { image: botImage, caption: `*AKUMA-AURA-IMALKA ALIVE ✅*\n\nBot wada karanawa! Super Fast Mode ON ⚡\nOwner: Imalka` });
      return reply(`*AKUMA-AURA-IMALKA ALIVE ✅*\n\nBot wada karanawa! Super Fast Mode ON ⚡`);
    }

    if (cmd === 'ai') {
      if (!text) return reply('Example: .ai Sri Lanka kiyanne monawada?');
      return reply(`🤖 *AKUMA AI*\n\nOya ahuwe: "${text}"\n\nAI API eka thama connect karala na. API key ekak dunnoth mama full AI hadala dennam.`);
    }

    if (cmd === 'song') {
      if (!text) return reply('Example: .song Hanthanata');
      return reply(`🎵 *Song Search*\n\n"${text}" hoyanawa...\n\nSong API eka thama connect karala na. API ekak dunnoth download wena widiyata hadala dennam.`);
    }

    if (cmd === 'sticker' || cmd === 's') {
      const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
      const imageMsg = msg.message.imageMessage || quoted?.imageMessage;
      if (!imageMsg) return reply('Photo ekak ewala caption eke .sticker kiyala gahanna! 📸\nNathnam photo ekakata reply karala .sticker gahanna.');
      try {
        const stream = await downloadContentFromMessage(imageMsg, 'image');
        let buffer = Buffer.from([]);
        for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
        return sock.sendMessage(from, { sticker: buffer });
      } catch {
        return reply('Sticker hadanna ba una! Aye try karanna.');
      }
    }
  }
}

start();
