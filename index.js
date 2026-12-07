import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';
import { exec } from 'child_process';
import axios from 'axios';

const num = "94717823266";
const OWNER_NUMBER = "94753496414"; // <-- OYAGE PERSONAL NUMBER EKA DANNA
const BOT_NAME = "AKUMA";
const CHANNEL_LINK = "https://whatsapp.com/channel/0029VbECQwn17En13aKi4K23";
const OWNER_JID = OWNER_NUMBER + "@s.whatsapp.net";

let MODE = "public";
try { MODE = JSON.parse(fs.readFileSync('./mode.json','utf8')).mode || "public"; } catch {}
function setMode(m){ MODE=m; fs.writeFileSync('./mode.json', JSON.stringify({mode:m})); }
const isOwner = (jid) => jid.split('@')[0] === OWNER_NUMBER || jid.split('@')[0] === num;
function blackBox(t){ return "```\n"+t+"\n```\n\n— Sent by "+BOT_NAME+" 🤖"; }

let sock;
async function sendReply(from, text, quoted){
  return await sock.sendMessage(from, { text: blackBox(text) }, { quoted });
}

// ===== MAIN MENU - IMAGE + TAP HERE LIST =====
async function sendMenu(from, quoted, name=""){
  // 1. Kalin Image eka
  try{
    const img = fs.readFileSync('./bot.jpg');
    await sock.sendMessage(from, { image: img, caption: "AKUMA-AURA-IMALKA 🤖" }, { quoted });
  }catch{}

  // 2. Eta passe List eka - Image na, List witharak
  const sections = [{
    title: "SELECT CATEGORY",
    rows: [
      { title: "🎵 DOWNLOAD MENU", description: "Song, Video, TikTok, FB", id: "cat_download" },
      { title: "🎨 LOGO MENU", description: "Logo hadanna", id: "cat_logo" },
      { title: "🤖 BOT MENU", description: "Ping, Alive", id: "cat_bot" },
      { title: "👤 OWNER MENU", description: "Mode, Public, Private", id: "cat_owner" },
    ]
  }];

  await sock.sendMessage(from, {
    viewOnceMessage: {
      message: {
        interactiveMessage: {
          body: { text: `┌「 MENU 」
│ Hi, ${name || "User"} 👋
│
│ Bot: AKUMA-AURA-IMALKA
│ Mode: ${MODE}
│
│ Select a category below 👇
└──────────────` },
          footer: { text: "©Powered By AKUMA" },
          header: { title: "AKUMA MENU", subtitle: "Tap to Select", hasMediaAttachment: false },
          nativeFlowMessage: {
            buttons: [{ name: "single_select", buttonParamsJson: JSON.stringify({ title: "Tap Here! ☰", sections }) }]
          }
        }
      }
    }
  }, { quoted });
}

// ===== SUB MENU =====
async function sendSubMenu(from, cat, quoted){
  let rows = []; let title = "";
  if(cat==="cat_download"){
    title="DOWNLOAD MENU";
    rows=[
      { title: "🎵 Song Download", description: ".song <nama>", id: "cmd_song" },
      { title: "🎬 Video Download", description: ".video <nama>", id: "cmd_video" },
      { title: "📱 TikTok Download", description: ".tiktok <link>", id: "cmd_tiktok" },
      { title: "📘 FB Download", description: ".fb <link>", id: "cmd_fb" },
      { title: "🔙 Back to Main Menu", description: "Main menu", id: "cmd_menu" },
    ];
  }
  if(cat==="cat_logo"){
    title="LOGO MENU";
    rows=[
      { title: "🎨 Logo Style 1", description: ".logo <nama>", id: "cmd_logo" },
      { title: "✨ Logo Style 2", description: ".logo2 <nama>", id: "cmd_logo2" },
      { title: "🔙 Back", description: "Main menu", id: "cmd_menu" },
    ];
  }
  if(cat==="cat_bot"){
    title="BOT MENU";
    rows=[
      { title: "⚡ Ping / Speed", description: "Bot speed", id: "cmd_ping" },
      { title: "✅ Alive Check", description: "Bot alive da?", id: "cmd_alive" },
      { title: "📋 Main Menu", description: "Menu eka", id: "cmd_menu" },
    ];
  }
  if(cat==="cat_owner"){
    title="OWNER MENU";
    rows=[
      { title: "🌐 Public Mode", description: "Kauruth use karanna puluwan", id: "cmd_public" },
      { title: "🔒 Private Mode", description: "Owner witharai", id: "cmd_private" },
      { title: "🔙 Back", description: "Main menu", id: "cmd_menu" },
    ];
  }
  await sock.sendMessage(from, {
    viewOnceMessage: {
      message: {
        interactiveMessage: {
          body: { text: `┌「 ${title} 」\n│ Select karanna 👇\n└──────────────` },
          footer: { text: "AKUMA-AURA-IMALKA" },
          header: { title: title, subtitle: "Tap to Select", hasMediaAttachment: false },
          nativeFlowMessage: {
            buttons: [{ name: "single_select", buttonParamsJson: JSON.stringify({ title: "Tap Here! ☰", sections: [{ title: title, rows }] }) }]
          }
        }
      }
    }
  }, { quoted });
}

function runYtDlp(url, isAudio){
  return new Promise((resolve, reject)=>{
    const out = `./dl_${Date.now()}.${isAudio?'mp3':'mp4'}`;
    const cmd = isAudio ? `yt-dlp -x --audio-format mp3 -o "${out}" --no-playlist --max-filesize 45M "${url}"` : `yt-dlp -f "mp4[height<=720]" -o "${out}" --no-playlist --max-filesize 45M "${url}"`;
    exec(cmd, { timeout: 120000 }, (err)=>{ if(err || !fs.existsSync(out)) return reject(err || new Error("Download fail")); resolve(out); });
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
    if(isAudio) await sock.sendMessage(from, { audio: buf, mimetype: 'audio/mpeg', fileName: 'AKUMA-Song.mp3' }, { quoted });
    else await sock.sendMessage(from, { video: buf, caption: blackBox(caption) }, { quoted });
    fs.unlinkSync(file);
  }catch(e){ await sendReply(from, "Download una, eth yawanna ba una! File eka lokui.", quoted); try{fs.unlinkSync(file);}catch{} }
}

let isStarting = false;
let pairRequested = false;
async function start(){
  if(isStarting) return;
  isStarting = true;
  const { state, saveCreds } = await useMultiFileAuthState('session');
  sock = makeWASocket({ logger: pino({ level: 'silent' }), printQRInTerminal: false, auth: state, browser: [BOT_NAME, 'Chrome', '1.0'], syncFullHistory: false, markOnlineOnConnect: true, generateHighQualityLinkPreview: true, getMessage: async () => undefined });
  sock.ev.on('creds.update', saveCreds);
  if(!sock.authState.creds.registered && !pairRequested){
    pairRequested = true;
    setTimeout(async ()=>{ try{ const code = await sock.requestPairingCode(num); console.log("\nPAIRING CODE: "+code+"\n"); }catch(e){ console.log("Pairing Error: "+e); pairRequested=false; } }, 3000);
  }
  sock.ev.on('connection.update', async (u)=>{
    const { connection, lastDisconnect } = u;
    if(connection === 'open'){
      console.log("AKUMA CONNECTED ✅"); isStarting=false; pairRequested=false;
      try{ await sock.updateProfileName(BOT_NAME); }catch{}
      try{
        const txt = `AKUMA-AURA-IMALKA CONNECTED SUCCESSFULLY ✅\n\nBot ON! Ultra Fast Mode ⚡\nMode: ${MODE}\nTime: ${new Date().toLocaleString('en-LK',{timeZone:'Asia/Colombo'})}\n\nChannel: ${CHANNEL_LINK}`;
        await sock.sendMessage(OWNER_JID, { text: blackBox(txt) });
      }catch(e){ console.log("Owner notify fail: "+e.message); }
    }
    if(connection === 'close'){
      isStarting=false;
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if(shouldReconnect){ console.log("Reconnect 3s..."); setTimeout(()=>start(), 3000); }
      else { console.log("Logged Out! session delete karala aye run karanna"); pairRequested=false; }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages })=>{
    for(const msg of messages){ handleMsg(msg).catch(e=>console.log("Handle Error: "+e.message)); }
  });

  async function handleMsg(msg){
    if(!msg.message) return;
    if(msg.key.fromMe) return;
    if(msg.key.id.startsWith('BAE5')) return;
    const from = msg.key.remoteJid;
    const sender = msg.key.participant || from;
    const name = msg.pushName || "";

    // ===== LIST CLICK EKA =====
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
      if(listId.startsWith("cat_")) return sendSubMenu(from, listId, msg);
      if(listId==="cmd_menu") return sendMenu(from, msg, name);
      if(listId==="cmd_song") return sendReply(from, "Song download karanna:\n.song <nama> kiyala gahanna\nEg: .song Hanthanata", msg);
      if(listId==="cmd_video") return sendReply(from, "Video download karanna:\n.video <nama> kiyala gahanna\nEg: .video Hanthanata", msg);
      if(listId==="cmd_tiktok") return sendReply(from, "TikTok download karanna:\n.tiktok <link> kiyala gahanna", msg);
      if(listId==="cmd_fb") return sendReply(from, "FB download karanna:\n.fb <link> kiyala gahanna", msg);
      if(listId==="cmd_logo") return sendReply(from, "Logo hadanna:\n.logo <nama> kiyala gahanna\nEg: .logo AKUMA", msg);
      if(listId==="cmd_logo2") return sendReply(from, "Logo 2 hadanna:\n.logo2 <nama> kiyala gahanna", msg);
      if(listId==="cmd_ping") return sendReply(from, `Pong! 🏓\nBot ON ✅ ULTRA FAST\nMode: ${MODE}`, msg);
      if(listId==="cmd_alive") return sendReply(from, `AKUMA-AURA-IMALKA ALIVE ✅\n\nBot wada karanawa! Ultra Fast Mode ON ⚡\nMode: ${MODE}`, msg);
      if(listId==="cmd_public"){ if(!isOwner(sender)&&!isOwner(from)) return sendReply(from,"Owner witharai!",msg); setMode('public'); return sendReply(from,"Bot PUBLIC ✅",msg); }
      if(listId==="cmd_private"){ if(!isOwner(sender)&&!isOwner(from)) return sendReply(from,"Owner witharai!",msg); setMode('private'); return sendReply(from,"Bot PRIVATE 🔒",msg); }
      return;
    }

    const body = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || msg.message.videoMessage?.caption || "";
    if(!body) return;
    const clean = body.trim();
    if(!clean.startsWith('.')) return;
    const space = clean.indexOf(' ');
    const cmd = (space===-1 ? clean.slice(1) : clean.slice(1, space)).toLowerCase();
    const text = space===-1 ? '' : clean.slice(space+1).trim();
    if(MODE === 'private' && !isOwner(sender) && !isOwner(from)) return;

    if(cmd === 'mode'){
      if(!isOwner(sender) && !isOwner(from)) return sendReply(from, "Mode maranna puluwan Owner ta witharai! 🔒", msg);
      if(text === 'public' || text === 'private'){ setMode(text); return sendReply(from, `Bot Mode: ${text.toUpperCase()} ✅`, msg); }
      return sendReply(from, "Use: .mode public / .mode private\nCurrent: "+MODE.toUpperCase(), msg);
    }
    if(cmd === 'public'){ if(!isOwner(sender)&&!isOwner(from)) return; setMode('public'); return sendReply(from, "Bot PUBLIC ✅", msg); }
    if(cmd === 'private'){ if(!isOwner(sender)&&!isOwner(from)) return; setMode('private'); return sendReply(from, "Bot PRIVATE 🔒", msg); }
    if(cmd === 'menu' || cmd === 'help' || cmd === 'list') return sendMenu(from, msg, name);
    if(cmd === 'ping' || cmd === 'speed') return sendReply(from, `Pong! 🏓\nBot ON ✅ ULTRA FAST\nMode: ${MODE}`, msg);
    if(cmd === 'alive') return sendReply(from, `AKUMA-AURA-IMALKA ALIVE ✅\n\nBot wada karanawa! Ultra Fast Mode ON ⚡\nMode: ${MODE}`, msg);
    if(cmd === 'logo' || cmd === 'logo2'){
      if(!text) return sendReply(from, "Example: .logo AKUMA", msg);
      try{
        const bg = cmd==='logo2' ? '7c3aed' : '000000'; const fg = cmd==='logo2' ? 'ffffff' : 'a855f7';
        const url = `https://dummyimage.com/800x400/${bg}/${fg}&text=${encodeURIComponent(text)}`;
        const { data } = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 });
        const file = `./logo_${Date.now()}.jpg`; fs.writeFileSync(file, Buffer.from(data));
        await sock.sendMessage(from, { image: fs.readFileSync(file), caption: blackBox(`LOGO READY ✅\n\n"${text}"`) }, { quoted: msg });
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
    if(!query) return sendReply(from, type==='song' ? "Example: .song Hanthanata" : "Example: .video Hanthanata", msg);
    await sendReply(from, `${platform||'YouTube'} ${type==='song'?'Song':'Video'} Download karanawa... ⏳\n"${query}"`, msg);
    try{
      let url = query; const isLink = query.startsWith('http');
      if(!isLink){ const found = await searchYT(query); if(!found) return sendReply(from, "Hoyaganna ba una!", msg); url = found; }
      const file = await runYtDlp(url, type==='song');
      await sendFile(from, file, `${type==='song'?'Song':'Video'} Ready ✅\n"${query}"`, msg, type==='song');
    }catch(e){ return sendReply(from, "Download karanna ba una! 😢", msg); }
  }
}
start();
