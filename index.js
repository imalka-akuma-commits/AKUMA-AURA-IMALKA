const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys')
const pino = require('pino')
const qrcode = require('qrcode-terminal')

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth')
    const { version } = await fetchLatestBaileysVersion()

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        auth: state,
        printQRInTerminal: true,
        browser: ['Akuma Aura', 'Chrome', '1.0.0']
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update
        if (qr) {
            console.log('QR CODE EKA SCAN KARANNA:')
            qrcode.generate(qr, { small: true })
        }
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
            console.log('Connection closed, reconnecting...', shouldReconnect)
            if (shouldReconnect) startBot()
        } else if (connection === 'open') {
            console.log('AKUMA AURA BOT ONLINE!')
        }
    })

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0]
        if (!msg.message || msg.key.fromMe) return
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || ''
        const from = msg.key.remoteJid

        if (text === '!ping') {
            await sock.sendMessage(from, { text: 'Pong! Akuma Aura Online! 😈' })
        }
        if (text === '!hello') {
            await sock.sendMessage(from, { text: 'Hello! Mama Akuma Aura! Kohomada? 😈' })
        }
        if (text === '!help') {
            await sock.sendMessage(from, { text: '😈 *AKUMA AURA BOT*\n\n!ping - Online da balanna\n!hello - Hi kiyanna\n!help - Me list eka' })
        }
    })
}

startBot()
