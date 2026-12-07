import makeWASocket, { useMultiFileAuthState, DisconnectReason, downloadContentFromMessage } from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';

const num = "94717823266";
const BOT_NAME = "AKUMA";

// ===== BLACK BOX STYLE - HAMA MSG EKAKMA ME WIDIYATA =====
// WhatsApp eke ``` eka kalu box ekak wage penne, athule sudu akuru
function blackBox(text) {
  return "```" + "\n" + text + "\n" + "```" + "\n\n— Sent by " + BOT_NAME + " 🤖";
}

function getBotImage() {
  try {
    return fs.readFileSync('./bot.jpg');
  } catch {
    console.log("bot.jpg na!");
    return null;
  }
}

const MENU_TEXT_RAW = `╭─── AKUMA-AURA-IMALKA ───
│
│ 👤 OWNER MENU
│ .menu - Menu eka
│ .ping - Speed Check
│ .alive - Bot Alive da?
│
│ 🤖 AI & FUN
│ .ai <prashnaya> - AI Chat
│ .song <nama> - Song Download
│
│ 🎨 MEDIA
│ .sticker - Photo eka sticker karanna
│
│ Owner: Imalka
╰──────────────────`;

const MENU_TEXT = blackBox(MENU_TEXT_RAW);

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: [BOT_NAME, 'Chrome', '1.0'],
    syncFullHistory: false,
    markOnlineOnConnect: true,
    generateHighQualityLinkPreview: false,
    getMessage: async () => undefined,
    defaultQueryTimeoutMs: 60000,
    keepAliveIntervalMs: 10000,
    retryRequestDelayMs: 1000,
    maxMsgRetryCount: 5,
    connectTimeoutMs: 60000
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

  sock.ev.on('connection.update', async (u) => {
    const { connection, lastDisconnect } = u;
    if (connection === 'open') {
      console.log("AKUMA-AURA-IMALKA CONNECTED ✅");
      // ===== BOT GE NAME EKA AKUMA KIYALA AUTO SET WENNAWA =====
      try { await sock.updateProfileName(BOT_NAME); } catch {}
    }
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) {
        console.log("Reconnect wenawa... 3s");
        setTimeout(() => start(), 3000);
      }
      else console.log("Logged Out! session folder eka delete karala aye run karanna");
    }
  });

  // ===== QUEUE - SLOW UNATH MISS WENNE NA =====
  let queue = Promise.resolve();
  const addToQueue = (fn) => {
    queue = queue.then(fn).catch((e) => console.log("Queue Error: " + e));
    return queue;
  };

  // ===== ANIWARYEN YAWANA FUNCTION - 5 PARAK RETRY =====
  async function sendSafe(from, content, quotedMsg) {
    for (let i = 1; i <= 5; i++) {
      try {
        // quoted ekka yawana nisa Group + Inbox dekema AKUMA ge reply eka wage penne
        return await sock.sendMessage(from, content, { quoted: quotedMsg });
      } catch (e) {
        console.log(`Send try ${i}/5 fail: ${e.message}`);
        await new Promise(r => setTimeout(r, 2000 * i));
        if (i === 5 && content.image) {
          try {
            return await sock.sendMessage(from, { text: content.caption || MENU_TEXT }, { quoted: quotedMsg });
          } catch {}
        }
      }
    }
  }

  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const msg of messages) {
      addToQueue(() => handleMsg(msg));
    }
  });

  async function handleMsg(msg) {
    if (!msg.message) return;
    if (msg.key.fromMe) return;
    if (msg.key.id.startsWith('BAE5')) return;

    // Group da Inbox da - dekema wada karanawa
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

    // ===== HAMA MSG EKAKMA BLACK BOX + SENT BY AKUMA =====
    const reply = (t) => sendSafe(from, { text: blackBox(t) }, msg);

    if (cmd === 'menu' || cmd === 'help' || cmd === 'list') {
      const img = getBotImage();
      if (img) return await sendSafe(from, { image: img, caption: MENU_TEXT }, msg);
      return await sendSafe(from, { text: MENU_TEXT }, msg);
    }

    if (cmd === 'ping' || cmd === 'speed') {
      const s = Date.now();
      return reply(`Pong! 🏓\nSpeed: ${Date.now() - s}ms\nBot ON ✅ FAST MODE`);
    }

    if (cmd === 'alive') {
      const img = getBotImage();
      const aliveRaw = `AKUMA-AURA-IMALKA ALIVE ✅\n\nBot wada karanawa! Super Fast Mode ON ⚡\nOwner: Imalka`;
      if (img) return await sendSafe(from, { image: img, caption: blackBox(aliveRaw) }, msg);
      return reply(aliveRaw);
    }

    if (cmd === 'ai') {
      if (!text) return reply('Example: .ai Sri Lanka kiyanne monawada?');
      return reply(`AKUMA AI\n\nOya ahuwe: "${text}"\n\nAI API eka thama connect karala na.`);
    }

    if (cmd === 'song') {
      if (!text) return reply('Example: .song Hanthanata');
      return reply(`Song Search\n\n"${text}" hoyanawa...\n\nSong API eka thama connect karala na.`);
    }

    if (cmd === 'sticker' || cmd === 's') {
      const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
      const imageMsg = msg.message.imageMessage || quoted?.imageMessage;
      if (!imageMsg) return reply('Photo ekak ewala caption eke .sticker kiyala gahanna! 📸\nNathnam photo ekakata reply karala .sticker gahanna.');
      try {
        const stream = await downloadContentFromMessage(imageMsg, 'image');
        let buffer = Buffer.from([]);
        for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
        return await sendSafe(from, { sticker: buffer }, msg);
      } catch {
        return reply('Sticker hadanna ba una! Aye try karanna.');
      }
    }
  }
}

start();
