import makeWASocket, { useMultiFileAuthState, DisconnectReason } from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';
import { exec } from 'child_process';
import axios from 'axios';

const BOT_NUMBER = "94717823266";
const BOT_JID = BOT_NUMBER + "@s.whatsapp.net";
const OWNER_NUMBER = "94753496414";
const BOT_NAME = "AKUMA";
const CHANNEL_LINK = "https://whatsapp.com/channel/0029VbECQwn17En13aKi4K23";
const OWNER_JID = OWNER_NUMBER + "@s.whatsapp.net";
let MODE = "public";
let sock;
let BOT_IMG = null;
try { BOT_IMG = fs.readFileSync('./bot.jpg'); } catch {}

function channelCard() {
  return { showAdAttribution: true, title: "AKUMA CHANNEL", body: "Follow Karanna - Daily Updates", thumbnail: BOT_IMG || undefined, sourceUrl: CHANNEL_LINK, mediaType: 1, renderLargerThumbnail: true };
}
function ctx() { return { externalAdReply: channelCard() }; }
async function sendReply(from, text, quoted) {
  return await sock.sendMessage(from, { text: text, contextInfo: ctx() }, { quoted });
}

const MENU_TXT = "╭─── AKUMA ───╮\n│\n│ 👤 OWNER\n│ .mode public / private\n│ .public .private .owner\n│ .ping .alive .time .date\n│\n│ 🎵 DOWNLOAD\n│ .song <nama>\n│ .video <nama>\n│ .yt <link>\n│ .tiktok <link>\n│ .fb <link>\n│ .ig <link>\n│\n│ 🎨 TOOLS\n│ .logo <nama> .logo2 <nama>\n│ .sticker - photo ekata reply\n│ .toimg - sticker ekata reply\n│ .ss <link>\n│\n│ 🌍 INFO\n│ .weather <city>\n│ .joke .quote .calc 10+20\n│ .id .groupinfo\n│\n│ Mode: BOT ONLY\n╰─── POWERED BY AKUMA ───╯";

async function sendMenu(from, quoted) {
  const sections = [{
    title: "AKUMA MENU",
    rows: [
      { title: "Song Download", description: ".song <nama>", id: "cmd_song" },
      { title: "Video Download", description: ".video <nama>", id: "cmd_video" },
      { title: "Logo Create", description: ".logo <nama>", id: "cmd_logo" },
      { title: "TikTok Download", description: ".tiktok <link>", id: "cmd_tiktok" },
      { title: "FB Download", description: ".fb <link>", id: "cmd_fb" },
      { title: "IG Download", description: ".ig <link>", id: "cmd_ig" },
      { title: "Joke", description: "Funny joke", id: "cmd_joke" },
      { title: "Quote", description: "Motivation", id: "cmd_quote" },
      { title: "Weather", description: ".weather Colombo", id: "cmd_weather" },
      { title: "Alive", description: "Bot alive da?", id: "cmd_alive" },
      { title: "Owner", description: "Owner details", id: "cmd_owner" }
    ]
  }];
  const menuMsg = {
    viewOnceMessage: {
      message: {
        interactiveMessage: {
          body: { text: "Hi Welcome!\nBot: AKUMA-AURA-IMALKA\nMode: BOT ONLY\nSelect karanna" },
          footer: { text: "Powered By AKUMA" },
          header: { title: "AKUMA MENU", subtitle: "Tap to Select", hasMediaAttachment: false },
          nativeFlowMessage: { buttons: [{ name: "single_select", buttonParamsJson: JSON.stringify({ title: "OPEN MENU", sections }) }] },
          contextInfo: ctx()
        }
      }
    }
  };
  try { await sock.sendMessage(from, menuMsg, { quoted }); }
  catch (e) { console.log("List Fail: " + e.message); await sendReply(from, MENU_TXT, quoted); }
}

function runYtDlp(url, isAudio) {
  return new Promise((resolve, reject) => {
    const out = "./dl_" + Date.now() + "." + (isAudio ? "mp3" : "mp4");
    const cmd = isAudio ? 'yt-dlp -x --audio-format mp3 -o "' + out + '" --no-playlist --no-part --max-filesize 45M "' + url + '"' : 'yt-dlp -f "mp4[height<=480]" -o "' + out + '" --no-playlist --no-part --max-filesize 45M "' + url + '"';
    exec(cmd, { timeout: 120000 }, (err) => {
      if (err || !fs.existsSync(out)) return reject(err || new Error("fail"));
      resolve(out);
    });
  });
}
async function searchYT(q) {
  try {
    const data = (await axios.get("https://yt.lemnoslife.com/noKey/search?part=snippet&q=" + encodeURIComponent(q) + "&type=video&maxResults=1", { timeout: 10000 })).data;
    const id = data?.items?.[0]?.id?.videoId;
    return id ? "https://youtu.be/" + id : null;
  } catch { return null; }
}
async function sendFile(from, file, caption, quoted, isAudio) {
  try {
    const buf = fs.readFileSync(file);
    if (isAudio) await sock.sendMessage(from, { audio: buf, mimetype: "audio/mpeg", fileName: "AKUMA-Song.mp3", contextInfo: ctx() }, { quoted });
    else await sock.sendMessage(from, { video: buf, caption: caption, contextInfo: ctx() }, { quoted });
    fs.unlinkSync(file);
  } catch {
    await sendReply(from, "Download una, eth yawanna ba una! File eka lokui", quoted);
    try { fs.unlinkSync(file); } catch {}
  }
}
async function doOwner(from, msg) { return sendReply(from, "OWNER\n\nName: Imalka\nNumber: +" + OWNER_NUMBER + "\nBot: AKUMA-AURA-IMALKA\nChannel: " + CHANNEL_LINK, msg); }
const JOKES = ["Teacher: 2+2 kiyada? Student: 4 sir", "Mama gym yanna hithuwa, eth gym eka dakka, mama nawaththala awa", "Phone eka 100% thibbe, dan 1% - mama monawada kare?"];
const QUOTES = ["Hithanna, Hadhanna, Dinanna. - AKUMA", "Aye try karanna, nawaththanna epa.", "Sathuta thiyenne podi dewal wala."];
async function doJoke(from, msg) { return sendReply(from, "JOKE\n\n" + JOKES[Math.floor(Math.random() * JOKES.length)], msg); }
async function doQuote(from, msg) { return sendReply(from, "QUOTE\n\n" + QUOTES[Math.floor(Math.random() * QUOTES.length)], msg); }
async function doWeather(from, msg, city) {
  if (!city) return sendReply(from, "Eg: .weather Colombo", msg);
  try {
    const data = (await axios.get("https://wttr.in/" + encodeURIComponent(city) + "?format=j1", { timeout: 10000 })).data;
    const c = data.current_condition[0];
    return sendReply(from, "WEATHER - " + city.toUpperCase() + "\n\nTemp: " + c.temp_C + "C\nFeels: " + c.FeelsLikeC + "C\nDesc: " + c.weatherDesc[0].value + "\nHumidity: " + c.humidity + "%", msg);
  } catch { return sendReply(from, "Weather hoyaganna ba una!", msg); }
}
async function doDownload(from, msg, type, query, platform) {
  if (!query) return sendReply(from, type === "song" ? "Eg: .song Hanthanata" : "Eg: .video Hanthanata", msg);
  await sendReply(from, (platform || "YouTube") + " " + (type === "song" ? "Song" : "Video") + " Download karanawa... \n\"" + query + "\"", msg);
  try {
    let url = query;
    const isLink = query.startsWith("http");
    if (!isLink) { const f = await searchYT(query); if (!f) return sendReply(from, "Hoyaganna ba una!", msg); url = f; }
    const file = await runYtDlp(url, type === "song");
    await sendFile(from, file, (type === "song" ? "Song" : "Video") + " Ready\n\"" + query + "\"", msg, type === "song");
  } catch { return sendReply(from, "Download karanna ba una!", msg); }
}
async function getMediaBuffer(msg) {
  try {
    const m = msg.message.imageMessage || msg.message.videoMessage || msg.message.stickerMessage;
    if (!m) return null;
    const baileys = await import('@whiskeysockets/baileys');
    const type = msg.message.imageMessage ? "image" : msg.message.videoMessage ? "video" : "sticker";
    const stream = await baileys.downloadContentFromMessage(m, type);
    let buf = Buffer.from([]);
    for await (const c of stream) buf = Buffer.concat([buf, c]);
    return buf;
  } catch { return null; }
}

let isStarting = false;
async function start() {
  if (isStarting) return;
  isStarting = true;
  const auth = await useMultiFileAuthState("session");
  sock = makeWASocket({
    logger: pino({ level: "silent" }),
    printQRInTerminal: true,
    auth: auth.state,
    browser: [BOT_NAME, "Chrome", "1.0"],
    syncFullHistory: false,
    markOnlineOnConnect: false,
    generateHighQualityLinkPreview: false,
    getMessage: async () => undefined,
    defaultQueryTimeoutMs: 30000,
    keepAliveIntervalMs: 10000,
    retryRequestDelayMs: 500,
    maxMsgRetryCount: 2,
    connectTimeoutMs: 30000
  });
  sock.ev.on("creds.update", auth.saveCreds);
  if (!sock.authState.creds.registered) console.log("Session na! QR scan karanna");
  else console.log("Session eken auto connect... Pair Code onna na");

  sock.ev.on("connection.update", async (u) => {
    const connection = u.connection;
    const lastDisconnect = u.lastDisconnect;
    if (connection === "open") {
      console.log("AKUMA CONNECTED - BOT ONLY MODE");
      isStarting = false;
      setTimeout(async () => {
        try { await sock.updateProfileName(BOT_NAME); } catch {}
        try { await sock.sendMessage(OWNER_JID, { text: "AKUMA CONNECTED\n\nBot ON!\nMode: BOT ONLY - Bot Account eken witharak commands wada karanawa\nTime: " + new Date().toLocaleString("en-LK", { timeZone: "Asia/Colombo" }) + "\n\nChannel: " + CHANNEL_LINK, contextInfo: ctx() }); } catch (e) { console.log("Owner notify skip: " + e.message); }
      }, 3000);
    }
    if (connection === "close") {
      isStarting = false;
      const code = lastDisconnect?.error?.output?.statusCode;
      console.log("Closed, code: " + code);
      if (code !== DisconnectReason.loggedOut) { console.log("Reconnect 5s..."); setTimeout(() => { if (!isStarting) start(); }, 5000); }
      else console.log("Logged Out! QR aye scan karanna");
    }
  });

  sock.ev.on("messages.upsert", async (up) => {
    for (const m of up.messages) handleMsg(m).catch((e) => console.log("Handle: " + e.message));
  });

  async function handleMsg(msg) {
    if (!msg.message) return;
    if (msg.key.id.startsWith("BAE5")) return;
    const from = msg.key.remoteJid;
    const isGroup = from.endsWith("@g.us");

    // ===== BOT ACCOUNT EKATA WITHARAK - MEKA THAMAI MAIN FIX EKA =====
    // Bot number eken yawapu message witharak gannawa. Wena kauru gahuwath ignore.
    // fromMe = Bot Account eken yawapu ewa
    if (!msg.key.fromMe) return;

    // Bot ge reply eka aye command ekak widiyata ganna epa - reply wala . na nisa auto nawathinawa
    // List click - Bot account eken click karoth witharak
    let listId = "";
    if (msg.message.listResponseMessage?.singleSelectReply?.selectedRowId) listId = msg.message.listResponseMessage.singleSelectReply.selectedRowId;
    if (msg.message.interactiveResponseMessage?.body?.paramsJson) {
      try { const p = JSON.parse(msg.message.interactiveResponseMessage.body.paramsJson); listId = p.id || p.selectedId || ""; } catch {}
    }
    if (listId) {
      if (listId === "cmd_song") return sendReply(from, "Song download:\n.song <nama>\nEg: .song Hanthanata", msg);
      if (listId === "cmd_video") return sendReply(from, "Video download:\n.video <nama>", msg);
      if (listId === "cmd_logo") return sendReply(from, "Logo:\n.logo <nama>", msg);
      if (listId === "cmd_tiktok") return sendReply(from, "TikTok:\n.tiktok <link>", msg);
      if (listId === "cmd_fb") return sendReply(from, "FB:\n.fb <link>", msg);
      if (listId === "cmd_ig") return sendReply(from, "IG:\n.ig <link>", msg);
      if (listId === "cmd_joke") return doJoke(from, msg);
      if (listId === "cmd_quote") return doQuote(from, msg);
      if (listId === "cmd_weather") return sendReply(from, "Weather:\n.weather Colombo", msg);
      if (listId === "cmd_alive") return sendReply(from, "AKUMA ALIVE\nBot wada karanawa!", msg);
      if (listId === "cmd_owner") return doOwner(from, msg);
      return;
    }

    const body = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || msg.message.videoMessage?.caption || "";
    const clean = body.trim();
    if (!clean.startsWith(".")) return;
    const space = clean.indexOf(" ");
    const cmd = (space === -1 ? clean.slice(1) : clean.slice(1, space)).toLowerCase();
    const text = space === -1 ? "" : clean.slice(space + 1).trim();

    if (cmd === "menu" || cmd === "help" || cmd === "list") return sendMenu(from, msg);
    if (cmd === "ping" || cmd === "speed") { const s = Date.now(); return sendReply(from, "Pong!\nSpeed: " + (Date.now() - s) + "ms\nBot ON ULTRA FAST\nMode: BOT ONLY", msg); }
    if (cmd === "alive") return sendReply(from, "AKUMA-AURA-IMALKA ALIVE\n\nBot wada karanawa! Ultra Fast\nOwner: Imalka\nMode: BOT ONLY\nGroup: " + (isGroup ? "Yes" : "No"), msg);
    if (cmd === "owner") return doOwner(from, msg);
    if (cmd === "id") return sendReply(from, "ID\nChat: " + from + "\nGroup: " + (isGroup ? "Yes" : "No"), msg);
    if (cmd === "groupinfo" && isGroup) {
      try { const g = await sock.groupMetadata(from); return sendReply(from, "GROUP INFO\n\nName: " + g.subject + "\nMembers: " + g.participants.length, msg); } catch { return sendReply(from, "Group info ganna ba una!", msg); }
    }
    if (cmd === "mode") { if (text === "public" || text === "private") { MODE = text; return sendReply(from, "Bot Mode: " + text.toUpperCase() + "\nEth Bot Account eken witharak wada karanawa.", msg); } return sendReply(from, "Use: .mode public / .mode private\nCurrent: " + MODE.toUpperCase(), msg); }
    if (cmd === "public") { MODE = "public"; return sendReply(from, "Bot PUBLIC\nEth Bot Account eken witharak.", msg); }
    if (cmd === "private") { MODE = "private"; return sendReply(from, "Bot PRIVATE\nBot Account eken witharak.", msg); }
    if (cmd === "time") return sendReply(from, "Time: " + new Date().toLocaleString("en-LK", { timeZone: "Asia/Colombo" }), msg);
    if (cmd === "date") return sendReply(from, "Date: " + new Date().toLocaleDateString("en-LK", { timeZone: "Asia/Colombo" }), msg);
    if (cmd === "joke") return doJoke(from, msg);
    if (cmd === "quote") return doQuote(from, msg);
    if (cmd === "weather") return doWeather(from, msg, text);
    if (cmd === "calc") {
      if (!text) return sendReply(from, "Eg: .calc 10+20*2", msg);
      try { if (!/^[0-9+\-*/(). ]+$/.test(text)) return sendReply(from, "Numbers witharak!", msg); const ans = Function("return (" + text + ")")(); return sendReply(from, "Calculator\n" + text + " = " + ans, msg); } catch { return sendReply(from, "Calc waradi! Eg: .calc 10+20", msg); }
    }
    if (cmd === "ss") {
      if (!text) return sendReply(from, "Eg: .ss https://google.com", msg);
      try { const data = (await axios.get("https://image.thum.io/get/width/800/crop/600/" + text, { responseType: "arraybuffer", timeout: 20000 })).data; await sock.sendMessage(from, { image: Buffer.from(data), caption: "Screenshot\n" + text, contextInfo: ctx() }, { quoted: msg }); } catch { return sendReply(from, "Screenshot ganna ba una!", msg); }
      return;
    }
    if (cmd === "logo" || cmd === "logo2") {
      if (!text) return sendReply(from, "Eg: .logo AKUMA", msg);
      try {
        const bg = cmd === "logo2" ? "7c3aed" : "000000";
        const fg = cmd === "logo2" ? "ffffff" : "a855f7";
        const url = "https://dummyimage.com/800x400/" + bg + "/" + fg + "&text=" + encodeURIComponent(text);
        const data = (await axios.get(url, { responseType: "arraybuffer", timeout: 15000 })).data;
        await sock.sendMessage(from, { image: Buffer.from(data), caption: "LOGO READY\n\n\"" + text + "\"", contextInfo: ctx() }, { quoted: msg });
      } catch { return sendReply(from, "Logo hadanna ba una!", msg); }
      return;
    }
    if (cmd === "sticker") {
      const quotedMsg = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
      const target = quotedMsg ? { message: quotedMsg } : msg;
      const buf = await getMediaBuffer(target);
      if (!buf) return sendReply(from, "Photo ekata reply karala .sticker gahanna!", msg);
      try { await sock.sendMessage(from, { sticker: buf, contextInfo: ctx() }, { quoted: msg }); } catch { return sendReply(from, "Sticker hadanna ba una!", msg); }
      return;
    }
    if (cmd === "toimg") {
      const quotedMsg = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
      if (!quotedMsg?.stickerMessage) return sendReply(from, "Sticker ekata reply karala .toimg gahanna!", msg);
      const buf = await getMediaBuffer({ message: quotedMsg });
      if (!buf) return sendReply(from, "Sticker eka hoyaganna ba una!", msg);
      await sock.sendMessage(from, { image: buf, caption: "Sticker to Image", contextInfo: ctx() }, { quoted: msg });
      return;
    }
    if (cmd === "song") return doDownload(from, msg, "song", text);
    if (cmd === "video" || cmd === "yt") return doDownload(from, msg, "video", text);
    if (cmd === "tiktok") return doDownload(from, msg, "video", text, "TikTok");
    if (cmd === "fb" || cmd === "facebook") return doDownload(from, msg, "video", text, "Facebook");
    if (cmd === "ig" || cmd === "instagram") return doDownload(from, msg, "video", text, "Instagram");
  }
}
start();
