import makeWASocket, { useMultiFileAuthState, DisconnectReason, downloadContentFromMessage } from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';
import { exec } from 'child_process';
import axios from 'axios';

const num = "94717823266"; // Bot ge number eka - WENAS KARANNNA EPA
const OWNER_NUMBER = "94753496414"; // <-- METHANA OYAGE PERSONAL NUMBER EKA DANNA
const BOT_NAME = "AKUMA";
const CHANNEL_LINK = "https://whatsapp.com/channel/0029VbECQwn17En13aKi4K23";
const CHANNEL_ID = "0029VbECQwn17En13aKi4K23";
const OWNER_JID = OWNER_NUMBER + "@s.whatsapp.net";

// ===== MODE DEFAULT PUBLIC - ONAMA KENEKTA ALLOW =====
let MODE = "public";
try { MODE = JSON.parse(fs.readFileSync('./mode.json','utf8')).mode || "public"; } catch { MODE = "public"; }
function setMode(m){ MODE=m; fs.writeFileSync('./mode.json', JSON.stringify({mode:m})); }
const isOwner = (jid) => jid.split('@')[0] === OWNER_NUMBER || jid.split('@')[0] === num;

function blackBox(t){ return "```\n"+t+"\n```\n\n— Sent by "+BOT_NAME+" 🤖"; }
function getBotImage(){ try{ return fs.readFileSync('./bot.jpg'); }catch{ return null; } }

// ===== AD CARD - Menu ekata NA, Wena commands walata witharak =====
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
│
│ 👤 OWNER
│ .mode public / .mode private
│ .public - Public On
│ .private - Private On
│
│ 🎵 DOWNLOAD
│ .song <nama> - Song Download
│ .video <nama> - YT Video Download
│ .yt <link> - YT Download
│ .tiktok <link> - TikTok Download
│ .fb <link> - FB Video Download
│
│ 🎨 LOGO
│ .logo <nama> - Logo Hadanna
│ .logo2 <nama> - Logo Style 2
│
│ 🤖 OTHER
│ .menu - Menu
│ .ping - Speed
│ .alive - Alive da?
│
│ 📢 Channel: Follow Karanna
│ Mode: MODE_PLACEHOLDER
╰──────────────────`;
const getMenu = () => blackBox(MENU_RAW.replace("MODE_PLACEHOLDER", MODE.toUpperCase()));

let sock;
async function sendReply(from, text, quoted){
  return await sock.sendMessage(from, { 
    text: blackBox(text), 
    contextInfo: { externalAdReply: channelCard() } 
  }, { quoted });
}

// ===== MENU - Image + Tap Here List =====
async function sendMenu(from, quoted){
  // 1. Kalin Image eka yawanna
  try{
    const img = fs.readFileSync('./bot.jpg');
    await sock.sendMessage(from, { image: img, caption: "AKUMA-AURA-IMALKA 🤖" }, { quoted });
  }catch{}

  // 2. Eta passe List eka - AD NA, Image na, List witharak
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
            body: { text: `┌「 AKUMA MENU 」
│ Hi 👋
│ Bot: AKUMA-AURA-IMALKA
│ Mode: ${MODE.toUpperCase()} - Onama kenekta Open ✅
│
│ Select karanna 👇
└──────────────` },
            footer: { text: "©Powered By AKUMA" },
            header: { title: "AKUMA MENU", subtitle: "Tap to Select", hasMediaAttachment: false },
            nativeFlowMessage: {
              buttons: [{ name: "single_select", buttonParamsJson: JSON.stringify({ title: "SELECT MENU 📋", sections }) }]
            }
          }
        }
      }
    }, { quoted });
    return;
  }catch(e){
    console.log("Interactive Fail: "+e.message);
  }

  // 3. Interactive fail unoth - Number Menu eka
  const listText = getMenu() + "\n\n👇 SELECT KARALA YAWANNA:\n1️⃣ Song Download\n2️⃣ Video Download\n3️⃣ Logo Create\n4️⃣ TikTok Download\n5️⃣ Alive Check\n\nNumber eka witharak type karanna. Eg: 1";
  return sendReply(from, listText.replace(/```/g,''), quoted);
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
    if(isAudio) await sock.sendMessage(from, { audio: buf, mimetype: 'audio/mpeg', fileName: 'AKUMA-Song.mp3', contextInfo: { externalAdReply: channelCard() } }, { quoted });
    else await sock.sendMessage(from, { video: buf, caption: blackBox(caption), contextInfo: { externalAdReply: channelCard() } }, { quoted });
    fs.unlinkSync(file);
  }catch(e){ await sendReply(from, "Download una, eth yawanna ba una! File eka lokui. Aye podi ekak try karanna.", quoted); try{fs.unlinkSync(file);}catch{} }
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

  sock.ev.on('connection.update', async (u)=>{
    const { connection, lastDisconnect } = u;
    if(connection === 'open'){
      console.log("AKUMA CONNECTED ✅");
      isStarting = false;
      pairRequested = false;
      try{ await sock.updateProfileName(BOT_NAME); }catch{}
      try{
        const txt = `AKUMA-AURA-IMALKA CONNECTED SUCCESSFULLY ✅\n\nBot ON! Ultra Fast Mode ⚡\nMode: ${MODE}\nTime: ${new Date().toLocaleString('en-LK',{timeZone:'Asia/Colombo'})}\n\nChannel: ${CHANNEL_LINK}`;
        await sock.sendMessage(OWNER_JID, { text: blackBox(txt), contextInfo: { externalAdReply: channelCard() } });
      }catch(e){ console.log("Owner notify fail: "+e.message); }
    }
    if(connection === 'close'){
      isStarting = false;
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if(shouldReconnect){ console.log("Reconnect 3s..."); setTimeout(()=>start(), 3000); }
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
    const sender = msg.key.participant || from;

    // ===== LIST CLICK EKA - Interactive + Old List =====
    let listId = "";
    if(msg.message.listResponseMessage?.singleSelectReply?.selectedRowId){
      listId = msg.message.listResponseMessage.singleSelectReply.selectedRowId;
    }
    if(msg.message.interactiveResponseMessage?.body?.paramsJson){
      try{
        const p = JSON.parse(msg.message.interactiveResponseMessage.body.paramsJson);
        listId = p.id || p.selectedId || "";
      }catch{}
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
    // ===== NUMBER MENU - Fallback =====
    if(clean === '1') return doDownload(from, msg, "song", "Top Sinhala Songs");
    if(clean === '2') return sendReply(from, "Video download karanna: .video <nama> kiyala gahanna\nEg: .video Hanthanata", msg);
    if(clean === '3') return sendReply(from, "Logo hadanna: .logo <nama> kiyala gahanna\nEg: .logo AKUMA", msg);
    if(clean === '4') return sendReply(from, "TikTok download karanna: .tiktok <link> kiyala gahanna", msg);
    if(clean === '5') return sendReply(from, "AKUMA ALIVE ✅\nBot wada karanawa! Ultra Fast ⚡", msg);

    if(!clean.startsWith('.')) return;
    const space = clean.indexOf(' ');
    const cmd = (space===-1 ? clean.slice(1) : clean.slice(1, space)).toLowerCase();
    const text = space===-1 ? '' : clean.slice(space+1).trim();

    // ===== PRIVATE NAM WITHARAI BLOCK - PUBLIC NAM ONAMA KENEKTA ALLOW =====
    if(MODE === 'private' && !isOwner(sender) && !isOwner(from)) return;

    if(cmd === 'mode'){
      if(!isOwner(sender) && !isOwner(from)) return sendReply(from, "Mode maranna puluwan Owner ta witharai! 🔒", msg);
      if(text === 'public' || text === 'private'){ setMode(text); return sendReply(from, `Bot Mode: ${text.toUpperCase()} ✅\nDan ${text==='public'?'kauruth':'Owner witharai'} commands use karanna puluwan.`, msg); }
      return sendReply(from, "Use: .mode public / .mode private\nCurrent: "+MODE.toUpperCase(), msg);
    }
    if(cmd === 'public'){ if(!isOwner(sender)&&!isOwner(from)) return sendReply(from, "Owner witharai!", msg); setMode('public'); return sendReply(from, "Bot PUBLIC ✅\nKauruth use karanna puluwan.", msg); }
    if(cmd === 'private'){ if(!isOwner(sender)&&!isOwner(from)) return sendReply(from, "Owner witharai!", msg); setMode('private'); return sendReply(from, "Bot PRIVATE 🔒\nDan Owner witharai use karanna puluwan.", msg); }

    if(cmd === 'menu' || cmd === 'help' || cmd === 'list') return sendMenu(from, msg);
    if(cmd === 'ping' || cmd === 'speed'){ const s=Date.now(); return sendReply(from, `Pong! 🏓\nSpeed: ${Date.now()-s}ms\nBot ON ✅ ULTRA FAST\nMode: ${MODE}`, msg); }
    if(cmd === 'alive') return sendReply(from, `AKUMA-AURA-IMALKA ALIVE ✅\n\nBot wada karanawa! Ultra Fast Mode ON ⚡\nOwner: Imalka\nMode: ${MODE}`, msg);

    if(cmd === 'logo' || cmd === 'logo2'){
      if(!text) return sendReply(from, "Example: .logo AKUMA", msg);
      try{
        const bg = cmd==='logo2' ? '7c3aed' : '000000';
        const fg = cmd==='logo2' ? 'ffffff' : 'a855f7';
        const url = `https://dummyimage.com/800x400/${bg}/${fg}&text=${encodeURIComponent(text)}`;
        const { data } = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 });
        const file = `./logo_${Date.now()}.jpg`; fs.writeFileSync(file, Buffer.from(data));
        await sock.sendMessage(from, { image: fs.readFileSync(file), caption: blackBox(`LOGO READY ✅\n\n"${text}"\n\n— Sent by AKUMA`), contextInfo: { externalAdReply: channelCard() } }, { quoted: msg });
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
    }catch(e){ console.log("DL fail: "+e.message); return sendReply(from, "Download karanna ba una! 😢\nLink eka / nama hari da balanna. File eka loku wadi nam 45MB walata wada download karanne na.", msg); }
  }
}
start();
