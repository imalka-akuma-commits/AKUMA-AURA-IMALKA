import makeWASocket, { useMultiFileAuthState, DisconnectReason, Browsers } from "@whiskeysockets/baileys"
import pino from "pino"

const PAIRING_NUMBER = process.env.PAIRING_NUMBER || ""

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('./session')
  const sock = makeWASocket({
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: Browsers.ubuntu("Chrome"),
    markOnlineOnConnect: false,
    syncFullHistory: false
  })
  sock.ev.on('creds.update', saveCreds)

  if (!sock.authState.creds.registered && PAIRING_NUMBER) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(PAIRING_NUMBER)
        console.log(`\n🔑 PAIRING CODE: ${code}\nWhatsApp > Linked Devices > Link with phone number`)
      } catch (e) { console.log('Pairing Error:', e.message) }
    }, 3000)
  }

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      if (shouldReconnect) setTimeout(startBot, 3000)
    } else if (connection === 'open') {
      console.log('AKUMA-AURA Bot Online ✅')
    }
  })

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return
    const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || "").trim().toLowerCase()
    const from = msg.key.remoteJid
    if (text === '.ping') await sock.sendMessage(from, { text: 'Pong! 🏓\nAKUMA-AURA වැඩයි ✅' })
    if (text === '.hi') await sock.sendMessage(from, { text: 'Hi! 👋 මම AKUMA-AURA 🤖' })
    if (text === '.menu') await sock.sendMessage(from, { text: '🤖 *AKUMA-AURA MENU*\n\n.ping\n.hi\n.menu\n.owner' })
    if (text === '.owner') await sock.sendMessage(from, { text: '👑 Owner: IMALKA AKUMA' })
  })
}
startBot()
