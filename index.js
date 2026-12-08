import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';
import { exec } from 'child_process';
import axios from 'axios';

const num = "94717823266"; // Bot ge number eka
const OWNER_NUMBER = "94753496414"; // OYAGE NUMBER - HARI ✅
const BOT_NAME = "AKUMA";
const CHANNEL_LINK = "https://whatsapp.com/channel/0029VbECQwn17En13aKi4K23";
const OWNER_JID = OWNER_NUMBER + "@s.whatsapp.net";

let MODE = "public";
function setMode(m){ MODE=m; }

function blackBox(t){ return "```\n"+t+"\n```\n\n— Sent by "+BOT_NAME+" 🤖"; }
function getBotImage(){ try{ return fs.readFileSync('./bot.jpg'); }catch{ return null; } }

function channelCard(){
  return {
    showAdAttribution: true,
    title: "AKUMA CHANNEL 📢",
    body: "Follow Karanna - Daily Updates",
    thumbnail: getBotImage() || undefined,
    sourceUrl: CHANNEL_LINK,
    mediaType: 1,
    renderLargerThumbnail: true
  };
}

const MENU_RAW = `╭─── AKUMA-AURA-IMALKA ───
│ 👤 OWNER
│ .mode public / .mode private
│ .public - Public On
│ .private - Private On
│ 🎵 DOWNLOAD
│ .song <nama> - Song Download
│ .video <nama> - YT Video Download
│ .yt <link> - YT Download
│ .tiktok <link> - TikTok Download
│ .fb <link> - FB Video Download
│ 🎨 LOGO
│ .logo <nama> - Logo Hadanna
│ .logo2 <nama> - Logo Style 2
│ 🤖 OTHER
│ .menu - Menu
│ .ping - Speed
│ .alive - Alive da?
│ 📢 Channel: Follow Karanna
│ Mode: PUBLIC - All Numbers Allow ✅
╰──────────────────`;
const getMenu = () => blackBox(MENU_RAW);

let sock;

// ===== HISTORY STYLE =====
function historyWrap(text){
  const now = new Date().toLocaleString('en-LK',{timeZone:'Asia/Colombo', day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit', hour12:true });
  const timeOnly = new Date().toLocaleString('en-LK',{timeZone:'Asia/Colombo', hour:'2-digit', minute:'2-digit', hour12:true });
  return `AKUMA sent message history that starts on ${now}\n━━━━━━━━━━━━━━━━━━\n[${timeOnly}] AKUMA:\n${text}\n━━━━━━━━━━━━━━━━━━\n— History End —`;
}

async function sendReply(from, text, quoted){
  return await sock.sendMessage(from, { 
    text: blackBox(historyWrap(text)), 
    contextInfo: { externalAdReply: channelCard() } 
  }, { quoted });
}

async function sendMenu(from, quoted){
  try{
    const img = fs.readFileSync('./bot.jpg');
    await sock.sendMessage(from, { image: img, caption: "AKUMA-AURA-IMALKA 🤖\n\nAKUMA sent message history that starts on "+new Date().toLocaleString('en-LK',{timeZone:'Asia/Colombo'}) }, { quoted });
  }catch{}
  try{
    const sections = [{
      title: "AKUMA MENU",
      rows: [
        { title: "🎵 Song Download", description: "Song ekak download karanna", id: "cmd_song" },
        { title: "🎬 Video Download", description: "YT Video download", id: "cmd_video" },
        { title: "🎨 Logo Create", description: "Logo ekak hadanna", id: "cmd_logo" },
        { title: "📱 TikTok Download", description: "TikTok video", id: "cmd_tiktok" },
        { title: "📘 FB Download", description: "FB Video download", id: "cmd_fb" },
        { title: "⚡ Alive", description: "Bot alive da?", id: "cmd_alive" }
      ]
    }];
    await sock.sendMessage(from, {
      viewOnceMessage: {
        message: {
          interactiveMessage: {
            body: { text: `AKUMA sent message history that starts on ${new Date().toLocaleString('en-LK',{timeZone:'Asia/Colombo'})}\n━━━━━━━━━━━━\n┌「 AKUMA MENU 」\n│ Hi 👋\n│ Bot: AKUMA-AURA-IMALKA\n│ Mode: PUBLIC - All Allow ✅\n│ Select karanna 👇\n└──────────────` },
            footer: { text: "©Powered By AKUMA - History Message" },
            header: { title: "AKUMA MENU", subtitle: "Tap to Select", hasMediaAttachment: false },
            nativeFlowMessage: {
              buttons: [{ name: "single_select", buttonParamsJson: JSON.stringify({ title: "SELECT MENU 📋", sections }) }]
            }
          }
        }
      }
    }, { quoted });
    return;
  }catch(e){ console.log("Interactive Fail: "+e.message); }
  return sendReply(from, getMenu().replace(/```/g,'') + "\n\n1 - Song\n2 - Video\n3 - Logo\n4 - TikTok\n5 - Alive", quoted);
}

function runYtDlp(url, isAudio){
  return new Promise((resolve, reject)=>{
    const out = `./dl_${Date.now()}.${isAudio?'mp3':'mp4'}`;
    const cmd = isAudio ? `yt-dlp -x --audio-format mp3 -o "${out}" --no-playlist --max-filesize 45M "${url}"` : `yt-dlp -f "mp4[height<=720]" -o "${out}" --no-playlist --max-filesize 45M "${url}"`;
    exec(cmd, { timeout: 120000 }, (err)=>{
      if(err || !fs.existsSync(out)) return reject(err || new Error("Download fail"));
      resolve(out);
    });
  });
}
async function searchYT(query){
  try{
    const { data } = await axios.get(`https://yt.lemnoslife.com/noKey/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=1`, { timeout: 10000 });
    const id = data?.items?.[0]?.id?.videoId;
    return id ? `https://youtu.be/${id}` : null;
  }catch{ return null; }
}
async function sendFile(from, file, caption, quoted, isAudio){
  try{
    const buf = fs.readFileSync(file);
    const cap = historyWrap(caption);
    if(isAudio) await sock.sendMessage(from, { audio: buf, mimetype: 'audio/mpeg', fileName: 'AKUMA-Song.mp3', contextInfo: { externalAdReply: channelCard() } }, { quoted });
    else await sock.sendMessage(from, { video: buf, caption: blackBox(cap), contextInfo: { externalAdReply: channelCard() } }, { quoted });
    fs.unlinkSync(file);
  }catch(e){ await sendReply(from, "Download una, eth yawanna ba una! File eka lokui.", quoted); try{fs.unlinkSync(file);}catch{} }
}

let isStarting = false;
let pairRequested = false;

async function start(){
  if(isStarting) return;
  isStarting = true;
  const { state, saveCreds } = await useMultiFileAuthState('session');
  sock = makeWASocket({
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: [BOT_NAME, 'Chrome', '1.0'],
    syncFullHistory: false,
    markOnlineOnConnect: true,
    generateHighQualityLinkPreview: true,
    getMessage: async () => undefined,
    defaultQueryTimeoutMs: 30000,
    keepAliveIntervalMs: 5000,
    retryRequestDelayMs: 500,
    maxMsgRetryCount: 2,
    connectTimeoutMs: 30000
  });
  sock.ev.on('creds.update', saveCreds);

  if(!sock.authState.creds.registered && !pairRequested){
    pairRequested = true;
    setTimeout(async ()=>{
      try{
        const code = await sock.requestPairingCode(num);
        console.log("\nPAIRING CODE: "+code+"\n");
      }catch(e){ console.log("Pairing Error: "+e); pairRequested = false; }
    }, 3000);
  }

  // ===== FIXED CONNECTION - LOOP EKA NAWATHINNA =====
  sock.ev.on('connection.update', async (u)=>{
    const { connection, lastDisconnect } = u;
    if(connection === 'open'){
      console.log("AKUMA CONNECTED ✅ - HISTORY STYLE ON - ALL NUMBERS ALLOW");
      isStarting = false;
      pairRequested = false;
      console.log("Bot ready! Dan .menu gahala test karanna");

      // Owner notify - 5s passe, fail unath reconnect wenne na
      setTimeout(async ()=>{
        try{ await sock.updateProfileName(BOT_NAME); }catch{}
        try{
          const txt = `AKUMA-AURA-IMALKA CONNECTED SUCCESSFULLY ✅\n\nBot ON! History Style Mode ⚡\nMode: PUBLIC - Owner / Bot / Others All Allow ✅\nTime: ${new Date().toLocaleString('en-LK',{timeZone:'Asia/Colombo'})}\n\nChannel: ${CHANNEL_LINK}`;
          await sock.sendMessage(OWNER_JID, { text: blackBox(historyWrap(txt)), contextInfo: { externalAdReply: channelCard() } });
          console.log("Owner notify sent ✅");
        }catch(e){ console.log("Owner notify skip (normal): "+e.message); }
      }, 5000);
    }
    if(connection === 'close'){
      isStarting = false;
      const code = lastDisconnect?.error?.output?.statusCode;
      console.log("Closed, code: "+code);
      const shouldReconnect = code !== DisconnectReason.loggedOut;
      if(shouldReconnect){ console.log("Reconnect 5s..."); setTimeout(()=>{ if(!isStarting) start(); }, 5000); }
      else { console.log("Logged Out! session delete karala aye run karanna"); pairRequested = false; }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages })=>{
    for(const msg of messages){
      handleMsg(msg).catch(e=>console.log("Handle Error: "+e.message));
    }
  });

  async function handleMsg(msg){
    if(!msg.message) return;
    if(msg.key.fromMe) return;
    if(msg.key.id.startsWith('BAE5')) return;
    const from = msg.key.remoteJid;
    let listId = "";
    if(msg.message.listResponseMessage?.singleSelectReply?.selectedRowId) listId = msg.message.listResponseMessage.singleSelectReply.selectedRowId;
    if(msg.message.interactiveResponseMessage?.body?.paramsJson){
      try{ const p = JSON.parse(msg.message.interactiveResponseMessage.body.paramsJson); listId = p.id || p.selectedId || ""; }catch{}
    }
    if(listId){
      if(listId === "cmd_song") return sendReply(from, "Song download karanna:\n.song <nama> kiyala gahanna\nEg: .song Hanthanata", msg);
      if(listId === "cmd_video") return sendReply(from, "Video download karanna:\n.video <nama> kiyala gahanna\nEg: .video Hanthanata", msg);
      if(listId === "cmd_logo") return sendReply(from, "Logo hadanna:\n.logo <nama> kiyala gahanna\nEg: .logo AKUMA", msg);
      if(listId === "cmd_tiktok") return sendReply(from, "TikTok download karanna:\n.tiktok <link> kiyala gahanna", msg);
      if(listId === "cmd_fb") return sendReply(from, "FB download karanna:\n.fb <link> kiyala gahanna", msg);
      if(listId === "cmd_alive") return sendReply(from, "AKUMA ALIVE ✅\nBot wada karanawa! Ultra Fast ⚡", msg);
      return;
    }
    const body = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || msg.message.videoMessage?.caption || "";
    if(!body) return;
    const clean = body.trim();
    if(clean === '1') return doDownload(from, msg, "song", "Top Sinhala Songs");
    if(clean === '2') return sendReply(from, "Video download karanna: .video <nama> kiyala gahanna\nEg: .video Hanthanata", msg);
    if(clean === '3') return sendReply(from, "Logo hadanna: .logo <nama> kiyala gahanna\nEg: .logo AKUMA", msg);
    if(clean === '4') return sendReply(from, "TikTok download karanna: .tiktok <link> kiyala gahanna", msg);
    if(clean === '5') return sendReply(from, "AKUMA ALIVE ✅\nBot wada karanawa! Ultra Fast ⚡", msg);
    if(!clean.startsWith('.')) return;
    const space = clean.indexOf(' ');
    const cmd = (space===-1 ? clean.slice(1) : clean.slice(1, space)).toLowerCase();
    const text = space===-1 ? '' : clean.slice(space+1).trim();
    if(cmd === 'mode'){
      if(text === 'public' || text === 'private'){ setMode(text); return sendReply(from, `Bot Mode: ${text.toUpperCase()} ✅`, msg); }
      return sendReply(from, "Use: .mode public / .mode private\nCurrent: "+MODE.toUpperCase()+" - All Numbers Allow ✅", msg);
    }
    if(cmd === 'public'){ setMode('public'); return sendReply(from, "Bot PUBLIC ✅\nKauruth use karanna puluwan.", msg); }
    if(cmd === 'private'){ setMode('private'); return sendReply(from, "Bot PRIVATE 🔒 - Eth danth kauruth use karanna puluwan.", msg); }
    if(cmd === 'menu' || cmd === 'help' || cmd === 'list') return sendMenu(from, msg);
    if(cmd === 'ping' || cmd === 'speed'){ const s=Date.now(); return sendReply(from, `Pong! 🏓\nSpeed: ${Date.now()-s}ms\nBot ON ✅ ULTRA FAST\nMode: PUBLIC - All Allow`, msg); }
    if(cmd === 'alive') return sendReply(from, `AKUMA-AURA-IMALKA ALIVE ✅\n\nBot wada karanawa! Ultra Fast Mode ON ⚡\nOwner: Imalka\nMode: PUBLIC - All Numbers Allow ✅`, msg);
    if(cmd === 'logo' || cmd === 'logo2'){
      if(!text) return sendReply(from, "Example: .logo AKUMA", msg);
      try{
        const bg = cmd==='logo2' ? '7c3aed' : '000000';
        const fg = cmd==='logo2' ? 'ffffff' : 'a855f7';
        const url = `https://dummyimage.com/800x400/${bg}/${fg}&text=${encodeURIComponent(text)}`;
        const { data } = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 });
        const file = `./logo_${Date.now()}.jpg`; fs.writeFileSync(file, Buffer.from(data));
        await sock.sendMessage(from, { image: fs.readFileSync(file), caption: blackBox(historyWrap(`LOGO READY ✅\n\n"${text}"`)), contextInfo: { externalAdReply: channelCard() } }, { quoted: msg });
        fs.unlinkSync(file);
      }catch{ return sendReply(from, "Logo hadanna ba una! Aye try karanna.", msg); }
      return;
    }
    if(cmd === 'song') return doDownload(from, msg, "song", text);
    if(cmd === 'video' || cmd === 'yt') return doDownload(from, msg, "video", text);
    if(cmd === 'tiktok') return doDownload(from, msg, "video", text, "TikTok");
    if(cmd === 'fb' || cmd === 'facebook') return doDownload(from, msg, "video", text, "Facebook");
  }

  async function doDownload(from, msg, type, query, platform){
    if(!query) return sendReply(from, type==='song' ? "Example: .song Hanthanata" : "Example: .video Hanthanata / .tiktok <link> / .fb <link>", msg);
    await sendReply(from, `${platform||'YouTube'} ${type==='song'?'Song':'Video'} Download karanawa... ⏳\n"${query}"\nPoddak inna...`, msg);
    try{
      let url = query;
      const isLink = query.startsWith('http');
      if(!isLink){
        const found = await searchYT(query);
        if(!found) return sendReply(from, "Hoyaganna ba una! Wena namak try karanna.", msg);
        url = found;
      }
      const file = await runYtDlp(url, type==='song');
      await sendFile(from, file, `${type==='song'?'Song':'Video'} Ready ✅\n"${query}"`, msg, type==='song');
    }catch(e){ console.log("DL fail: "+e.message); return sendReply(from, "Download karanna ba una! 😢\nLink eka / nama hari da balanna.", msg); }
  }
}
start();
