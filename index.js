import makeWASocket, { useMultiFileAuthState, DisconnectReason, downloadContentFromMessage } from '@whiskeysockets/baileys';
import pino from 'pino';

const num = "94717823266"; // Oyaage Number eka 94 ekka

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: ['AKUMA-AURA', 'Chrome', '1.0']
  });

  sock.ev.on('creds.update', saveCreds);

  // Pairing Code - Palaweni parata witharai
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
    }, 3000);
  }

  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect } = u;
    if (connection === 'open') console.log("AKUMA-AURA-IMALKA CONNECTED ✅");
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log("Connection Closed, Reconnecting...", shouldReconnect);
      if (shouldReconnect) start();
      else console.log("Logged Out! session folder eka delete karala aye run karanna");
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const msg = messages[0];
      if (!msg.message) return;
      if (msg.key.id.startsWith('BAE5')) return; // Bot ge thaniyama msg walata reply karanne na

      const from = msg.key.remoteJid;
      const isGroup = from.endsWith('@g.us');
      
      // Message eka ganna - hamoma type walin
      const body = msg.message.conversation 
        || msg.message.extendedTextMessage?.text 
        || msg.message.imageMessage?.caption 
        || msg.message.videoMessage?.caption 
        || "";

      const reply = (text) => sock.sendMessage(from, { text: text }, { quoted: msg });

      // ========== COMMANDS ==========
      if (!body.startsWith('.')) return;

      const args = body.slice(1).trim().split(' ');
      const cmd = args[0].toLowerCase();
      const text = args.slice(1).join(' ');

      console.log(`Command: ${cmd} | From: ${from} | Group: ${isGroup}`);

      if (cmd === 'menu' || cmd === 'help' || cmd === 'list') {
        await reply(
`╭─── *AKUMA-AURA-IMALKA* ───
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
╰──────────────────`
        );
      }

      else if (cmd === 'ping' || cmd === 'speed') {
        const startTime = Date.now();
        await reply(`Pong! 🏓\nSpeed: ${Date.now() - startTime}ms\nBot ON ✅`);
      }

      else if (cmd === 'alive') {
        await reply(`*AKUMA-AURA-IMALKA ALIVE ✅*\n\nBot wada karanawa! Oyaata + Anith ayatath okkoma wada karanawa.`);
      }

      else if (cmd === 'ai') {
        if (!text) return reply('Example: .ai Sri Lanka kiyanne monawada?');
        await reply(`🤖 *AKUMA AI*\n\nOya ahuwe: "${text}"\n\nAI API eka thama connect karala na. API key ekak dunnoth mama full AI hadala dennam.`);
      }

      else if (cmd === 'song') {
        if (!text) return reply('Example: .song Hanthanata');
        await reply(`🎵 *Song Search*\n\n"${text}" hoyanawa...\n\nSong API eka thama connect karala na. API ekak dunnoth download wena widiyata hadala dennam.`);
      }

      else if (cmd === 'sticker' || cmd === 's') {
        const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
        const imageMsg = msg.message.imageMessage || quoted?.imageMessage;

        if (!imageMsg) return reply('Photo ekak ewala caption eke .sticker kiyala gahanna! 📸\nNathnam photo ekakata reply karala .sticker gahanna.');

        await reply('Sticker hadanawa... ⏳');
        try {
          const stream = await downloadContentFromMessage(imageMsg, 'image');
          let buffer = Buffer.from([]);
          for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk]);
          }
          await sock.sendMessage(from, { sticker: buffer }, { quoted: msg });
        } catch (e) {
          await reply('Sticker hadanna ba una! Aye try karanna. Error: ' + e.message);
        }
      }

    } catch (e) {
      console.log("Message Error:", e);
    }
  });
}

start();
