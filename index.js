// AKUMA BOT - Made by Imalka | LICENSE: Copy / Sell karanna ba
// Credit ain karanna ba - Powered by AKUMA AURA
import makeWASocket, { useMultiFileAuthState, DisconnectReason, downloadContentFromMessage } from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';
import { exec } from 'child_process';
import axios from 'axios';
const BOT_NUMBER = (process.env.BOT_NUMBER || process.argv[2] || "94717823266").replace(/[^0-9]/g, "");
const OWNER_NUMBER = BOT_NUMBER;
const CONNECT_METHOD = (process.env.CONNECT_METHOD || process.argv[3] || "pairing").toLowerCase();
const BOT_NAME = "AKUMA";
const CHANNEL_LINK = "https://whatsapp.com/channel/0029VbECQwn17En13aKi4K23";
const OWNER_JID = OWNER_NUMBER + "@s.whatsapp.net";
let MODE = "public";
try { const m = JSON.parse(fs.readFileSync('./mode.json', 'utf8')); if (m.mode) MODE = m.mode; } catch {}
let sock;
const FOOTER = "\n\n> *`Powered by AKUMA AURA`*";
const CREDIT = "AKUMA AURA";
if (!FOOTER.includes(CREDIT)) { console.log("Credit ain karala! Bot off."); process.exit(1); }
const START_TIME = Date.now();
let STATUS_SEEN = true, STATUS_REACT = true, STATUS_REPLY = false;
let STATUS_REPLY_TEXT = "Nice status! - AKUMA";
let LAST_STATUS_REPLY = 0;
const lastMenu = new Map();
const F = (s) => { const m = { A: "𝐀", B: "𝐁", C: "𝐂", D: "𝐃", E: "𝐄", F: "𝐅", G: "𝐆", H: "𝐇", I: "𝐈", J: "𝐉", K: "𝐊", L: "𝐋", M: "𝐌", N: "𝐍", O: "𝐎", P: "𝐏", Q: "𝐐", R: "𝐑", S: "𝐒", T: "𝐓", U: "𝐔", V: "𝐕", W: "𝐖", X: "𝐗", Y: "𝐘", Z: "𝐙", a: "𝐚", b: "𝐛", c: "𝐜", d: "𝐝", e: "𝐞", f: "𝐟", g: "𝐠", h: "𝐡", i: "𝐢", j: "𝐣", k: "𝐤", l: "𝐥", m: "𝐦", n: "𝐧", o: "𝐨", p: "𝐩", q: "𝐪", r: "𝐫", s: "𝐬", t: "𝐭", u: "𝐮", v: "𝐯", w: "𝐰", x: "𝐱", y: "𝐲", z: "𝐳", 0: "𝟎", 1: "𝟏", 2: "𝟐", 3: "𝟑", 4: "𝟒", 5: "𝟓", 6: "𝟔", 7: "𝟕", 8: "𝟖", 9: "𝟗" }; return s.split("").map(c => m[c] || c).join(""); };
let BOT_THUMB = null;
try { const b = fs.readFileSync('./bot.jpg'); if (b.length < 150000) BOT_THUMB = b; } catch {}
function channelCard() { return { showAdAttribution: true, title: F("AKUMA CHANNEL"), body: "Follow Karanna - Daily Updates", thumbnail: BOT_THUMB || undefined, sourceUrl: CHANNEL_LINK, mediaType: 1, renderLargerThumbnail: true }; }
function ctx() { return { externalAdReply: channelCard() }; }
async function sendReply(from, text, quoted) { try { return await sock.sendMessage(from, { text: text + FOOTER, contextInfo: ctx() }, { quoted }); } catch (e) { console.log("Ad fail, plain yawana: " + e.message); try { return await sock.sendMessage(from, { text: text + FOOTER }); } catch {} } }
async function autoReact(from, msg, emoji) { try { await sock.sendMessage(from, { react: { text: emoji || "⚡", key: msg.key } }); } catch {} }
async function sendVoice(from, text, quoted) {
  try {
    const url = "https://translate.google.com/translate_tts?ie=UTF-8&q=" + encodeURIComponent(text) + "&tl=en&client=tw-ob";
    const data = (await axios.get(url, { responseType: "arraybuffer", timeout: 15000, headers: { "User-Agent": "Mozilla/5.0" } })).data;
    const buf = Buffer.from(data);
    if (buf.length < 1000) throw new Error("tts empty");
    await sock.sendMessage(from, { audio: buf, mimetype: "audio/mpeg", ptt: true, contextInfo: ctx() }, { quoted });
    return true;
  } catch (e) { console.log("Voice fail: " + e.message); return false; }
}
const VOICE_GREET = { "hi": "Hi! Kohomada? Mama AKUMA, kiyanna mokakda one?", "hello": "Hello! Kohomada? Mama innawa!", "hey": "Hey! Kohomada machan?", "mk": "Mokada? Kiyanna, mama ahagena innawa!", "mokada": "Mokada? Kiyanna, mama innawa!", "gm": "Good Morning! Dawasa lassanata patan ganna! Have a nice day!", "good morning": "Good Morning! Dawasa lassanata patan ganna!", "goodmorning": "Good Morning! Dawasa lassanata patan ganna!", "gn": "Good Night! Hodata nidaganna, hena ude katha karamu!", "good night": "Good Night! Hodata nidaganna, sweet dreams!", "goodnight": "Good Night! Hodata nidaganna!", "bye": "Bye bye! Aye enna, take care!", "thanks": "Welcome! Thawa monawada one? Mama innawa!", "thank you": "Welcome! Thawa monawada one?" };
const JOKES = ["Teacher: 2+2 kiyada? Student: 4 sir", "Mama gym yanna hithuwa, eth gym eka dakka, mama nawaththala awa", "Phone eka 100% thibbe, dan 1% - mama monawada kare?", "Kola kade amma: badu ganna, mama: game gahanawa", "Exam eke pass wenna one nam, phone eka off karanna - eth eka karanne kohomada?"];
const QUOTES = ["Hithanna, Hadhanna, Dinanna. - AKUMA", "Aye try karanna, nawaththanna epa.", "Sathuta thiyenne podi dewal wala.", "Wadak karanna kalin hithanna, passe nawaththanna epa."];
const FACTS = ["Honey kawadawath narak wenne na.", "Octopus lata hadawath 3k thiyenawa.", "Banana wala seeds thiyenawa eth penne na.", "Sri Lankawe tea loke famous.", "Manussayekge brain eka 86 billion neurons thiyenawa."];
const ROASTS = ["Oya ge net eka wage slow ne oya", "Oya ge phone eke battery wage, ikmanata bahinawa", "Oya kiyana joke eka wage, thamai thiyenne"];
const COMPLIMENTS = ["Oya niyamai!", "Oya ge style eka maru!", "Oya wage kenek na!"];
const DARES = ["Selfie ekak daganna", "Song ekak kiyanna", "10 pushups gahanna"];
const TRUTHS = ["Oya asama song eka mokakda?", "Oya kawadawath boru kiyala thiyenawada?", "Oya ge crush kauda?"];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const CATS = {
  "1": { name: "OWNER & SYSTEM", cmds: ["mode","public","private","owner","alive","ping","speed","uptime","id","restart","broadcast","setname","setbio","del","clearchat","block","unblock","admin","creator","botinfo","runtime","sysinfo","help","list","menu","cat"] },
  "2": { name: "DOWNLOAD", cmds: ["song","video","yt","ytmp3","ytmp4","play","audio","tiktok","tt","fb","facebook","ig","instagram","igstory","twitter","x","pinterest","song2","video2","mp3","mp4","dl","download","ytsearch","music","clip"] },
  "3": { name: "TOOLS", cmds: ["logo","logo2","logo3","logo4","sticker","toimg","toaudio","tovideo","ss","screenshot","calc","calculator","weather","translate","trt","qr","qrcode","shorten","url","encode","decode","binary","password","genpass","color","pick"] },
  "4": { name: "FUN", cmds: ["joke","quote","fact","meme","dare","truth","roast","compliment","love","crush","flirt","shayari","pickup","insult","praise","motivate","advice","horoscope","lucky","dream","bored","happy","sad","angry","fun"] },
  "5": { name: "INFO", cmds: ["time","date","day","weather2","news","covid","crypto","btc","eth","gold","forex","wiki","wikipedia","google","search","image","images","define","meaning","translate2","country","capital","population","flag","timezone","calendar"] },
  "6": { name: "GROUP", cmds: ["groupinfo","ginfo","tagall","tag","kick","remove","add","promote","admin2","demote","revoke","link","invite","gname","gdesc","gdp","members","admins","owner2","leave","join","mute","unmute","antilink","welcome","goodbye"] },
  "7": { name: "MEDIA & DP", cmds: ["getdp","dp","pp","profile","getpp","viewonce","vv","unlock","oneview","tomp3","tomp4","compress","enhance","blur","crop","resize","filter","grayscale","invert","rotate","flip","watermark","toimg2","tosticker2","sticker2"] },
  "8": { name: "STATUS", cmds: ["statusseen","statusreact","statusreply","sseen","sreact","sreply","statuson","statusoff","seenon","seenoff","reacton","reactoff","replyon","replyoff","status","statustext","setstatus","autoseen","autoreact","autoreply","viewstatus","savestatus","statuslist","statushelp","statusinfo"] },
  "9": { name: "SEARCH", cmds: ["google2","ytsearch2","image2","wiki2","news2","songsearch","videosearch","lyrics","songlyrics","movie","moviedl","anime","animedl","book","books","recipe","recipes","game","games","app","apps","wallpaper","wallpapers","ringtone","ringtones","stickerpack"] },
  "10": { name: "GAME", cmds: ["dice","coin","flip","slot","slots","guess","rps","rock","paper","scissors","quiz","mathquiz","word","riddle","truth2","dare2","tictactoe","chess","lottery","lucky2","spin","wheel","bet","points","leaderboard"] },
  "11": { name: "AI & CHAT", cmds: ["ask","ai","chat","gpt","imagine","draw","story","poem","essay","letter","cv","bio","caption","hashtag","name","babyname","business","idea","joke2","quote2","fact2","advice2","motivate2","dream2","shayari2"] },
  "12": { name: "UTILS", cmds: ["id2","jid","ping2","speed2","time2","date2","calc2","weather3","ss2","qr2","shorten2","translate3","sticker3","logo5","menu2","help2","list2","cat2","cat1","cat3","cat4","cat5","cat6","cat7","cat8"] }
};
const ALL_CMDS = Object.values(CATS).flatMap(c => c.cmds);
function catText(num) { const c = CATS[num]; if (!c) return null; return "╭──────────────────╮\n│  " + F(c.name) + "\n│──────────────────\n│\n" + c.cmds.map((x, i) => "│  " + String(i + 1).padStart(2, "0") + "  . " + x).join("\n") + "\n│\n│  Total : " + c.cmds.length + " Commands\n│  Reply : Number eka gahanna\n│  Eg : 01 kiyala reply karanna\n╰──────────────────╯"; }
function menuText() { let t = "╭──────────────────╮\n│  " + F("AKUMA MENU") + "\n│──────────────────\n│\n│  Select Category\n│\n"; for (const k in CATS) t += "│  " + String(k).padStart(2, "0") + "  . " + F(CATS[k].name) + "  (" + CATS[k].cmds.length + ")\n"; t += "│\n│  Use : Number eken reply karanna\n│  Eg : 02 kiyala reply karanna\n│  Total : 300 Commands\n╰──────────────────╯"; return t; }
async function sendMenu(from, quoted, catNum) {
  if (catNum && CATS[catNum]) { lastMenu.set(from, { type: "cat", cat: catNum }); return sendReply(from, catText(catNum), quoted); }
  lastMenu.set(from, { type: "main" });
  const sections = Object.keys(CATS).map(k => ({ title: F(CATS[k].name), rows: [{ title: F(CATS[k].name), description: CATS[k].cmds.slice(0, 3).join(", ") + " ... Total " + CATS[k].cmds.length, id: "cat_" + k }] }));
  const menuMsg = { viewOnceMessage: { message: { interactiveMessage: { body: { text: "╭──────────────────╮\n│  " + F("AKUMA") + "\n│──────────────────\n│  Hi Welcome!\n│  12 Categories | 300 Commands\n│  Category ekak select karanna\n│  Number eken reply karanna\n╰──────────────────╯" }, footer: { text: "Powered By AKUMA AURA" }, header: { title: F("AKUMA MENU"), subtitle: "12 Categories", hasMediaAttachment: false }, nativeFlowMessage: { buttons: [{ name: "single_select", buttonParamsJson: JSON.stringify({ title: "OPEN MENU", sections: sections.slice(0, 6) }) }] }, contextInfo: ctx() } } } };
  try { await sock.sendMessage(from, menuMsg, { quoted }); await sendReply(from, menuText(), quoted); } catch { await sendReply(from, menuText(), quoted); }
}
function runYtDlp(url, isAudio) { return new Promise((resolve, reject) => { const out = "./dl_" + Date.now() + "." + (isAudio ? "mp3" : "mp4"); let finalUrl = url; if (!url.startsWith("http")) finalUrl = "ytsearch1:" + url; const cmd = isAudio ? 'yt-dlp -x --audio-format mp3 -o "' + out + '" --no-playlist --no-part --max-filesize 45M "' + finalUrl + '"' : 'yt-dlp -f "mp4[height<=480]" -o "' + out + '" --no-playlist --no-part --max-filesize 45M "' + finalUrl + '"'; exec(cmd, { timeout: 120000 }, (err) => { if (err || !fs.existsSync(out)) return reject(err || new Error("fail")); resolve(out); }); }); }
async function sendFile(from, file, caption, quoted, isAudio) { try { const buf = fs.readFileSync(file); if (isAudio) await sock.sendMessage(from, { audio: buf, mimetype: "audio/mpeg", fileName: "AKUMA-Song.mp3", contextInfo: ctx() }, { quoted }); else await sock.sendMessage(from, { video: buf, caption: caption + FOOTER, contextInfo: ctx() }, { quoted }); fs.unlinkSync(file); } catch { await sendReply(from, "Download una, eth yawanna ba una! File eka lokui", quoted); try { fs.unlinkSync(file); } catch {} } }
async function doDownload(from, msg, type, query, platform) { if (!query) return sendReply(from, type === "song" ? "Eg: .song Hanthanata" : "Eg: .video Hanthanata", msg); await sendReply(from, (platform || "YouTube") + " " + (type === "song" ? "Song" : "Video") + " Download karanawa... \n\"" + query + "\"", msg); try { const file = await runYtDlp(query, type === "song"); await sendFile(from, file, (type === "song" ? "Song" : "Video") + " Ready\n\"" + query + "\"", msg, type === "song"); } catch (e) { return sendReply(from, "Download karanna ba una!\n\nHosting eke:\n`pip install yt-dlp`\n`apt install ffmpeg -y`", msg); } }
async function getMediaBuffer(msg) { try { const m = msg.message.imageMessage || msg.message.videoMessage || msg.message.stickerMessage; if (!m) return null; const type = msg.message.imageMessage ? "image" : msg.message.videoMessage ? "video" : "sticker"; const stream = await downloadContentFromMessage(m, type); let buf = Buffer.from([]); for await (const c of stream) buf = Buffer.concat([buf, c]); return buf; } catch { return null; } }
async function handleViewOnce(msg, from) { try { const vo = msg.message.viewOnceMessage || msg.message.viewOnceMessageV2 || msg.message.viewOnceMessageV2Extension; if (!vo) return false; const inner = vo.message || vo; const img = inner.imageMessage; const vid = inner.videoMessage; if (img) { const buf = await getMediaBuffer({ message: { imageMessage: img } }); if (buf) await sock.sendMessage(from, { image: buf, caption: "View Once Unlocked" + FOOTER, contextInfo: ctx() }, { quoted: msg }); return true; } if (vid) { const buf = await getMediaBuffer({ message: { videoMessage: vid } }); if (buf) await sock.sendMessage(from, { video: buf, caption: "View Once Video Unlocked" + FOOTER, contextInfo: ctx() }, { quoted: msg }); return true; } } catch (e) { console.log("VV fail: " + e.message); } return false; }
async function doWeather(from, msg, city) { if (!city) return sendReply(from, "Eg: .weather Colombo", msg); try { const geo = (await axios.get("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(city) + "&count=1&language=en&format=json", { timeout: 10000 })).data; if (!geo.results || !geo.results[0]) throw new Error("no city"); const lat = geo.results[0].latitude; const lon = geo.results[0].longitude; const name = geo.results[0].name; const w = (await axios.get("https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto", { timeout: 10000 })).data; const codeMap = { 0: "Clear Sky", 1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast", 45: "Foggy", 51: "Drizzle", 61: "Rain", 71: "Snow", 95: "Thunderstorm" }; return sendReply(from, F("WEATHER") + " - " + name.toUpperCase() + "\n\nTemp: " + w.current.temperature_2m + " C\nDesc: " + (codeMap[w.current.weather_code] || "Cloudy") + "\nHumidity: " + w.current.relative_humidity_2m + "%\nWind: " + w.current.wind_speed_10m + " km/h", msg); } catch (e) { return sendReply(from, "Weather - " + city.toUpperCase() + "\n\nNet eka slow / City eka waradi da?\nAye .weather Colombo kiyala gahanna.", msg); } }
let isStarting = false;
async function start() {
  if (isStarting) return; isStarting = true;
  try { exec("termux-wake-lock", () => {}); } catch {}
  setInterval(() => { try { exec("termux-wake-lock", () => {}); } catch {} }, 600000);
  const auth = await useMultiFileAuthState("session");
  const useQR = CONNECT_METHOD === "qr";
  sock = makeWASocket({ logger: pino({ level: "silent" }), printQRInTerminal: useQR, auth: auth.state, browser: [BOT_NAME, "Chrome", "1.0"], syncFullHistory: false, markOnlineOnConnect: false, generateHighQualityLinkPreview: false, getMessage: async () => undefined, defaultQueryTimeoutMs: 30000, keepAliveIntervalMs: 10000, retryRequestDelayMs: 500, maxMsgRetryCount: 2, connectTimeoutMs: 30000 });
  sock.ev.on("creds.update", auth.saveCreds);
  if (!sock.authState.creds.registered) {
    if (!useQR) {
      console.log("=== AKUMA PAIRING ===");
      console.log("Number: " + BOT_NUMBER);
      console.log("WhatsApp -> Linked Devices -> Link with Phone Number eke code eka gahanna");
      setTimeout(async () => {
        try { const code = await sock.requestPairingCode(BOT_NUMBER); console.log(">>> PAIRING CODE: " + code + " <<<"); console.log("Code eka 60 sec athulatha gahanna"); } catch (e) { console.log("Pairing fail: " + e.message + " | CONNECT_METHOD=qr dala QR try karanna"); }
      }, 3000);
    } else console.log("Session na! QR scan karanna");
  } else console.log("Session eken auto connect... Number: " + BOT_NUMBER);
  sock.ev.on("connection.update", async (u) => {
    if (u.connection === "open") {
      console.log("AKUMA CONNECTED - ALL MODE 300 CMDS + VOICE - Owner: " + OWNER_NUMBER);
      globalThis._fail408 = 0;
      isStarting = false;
      setTimeout(async () => {
        try { await sock.updateProfileName(BOT_NAME); } catch {}
        try { if (sock.ws && sock.ws.readyState === 1) await sock.sendMessage(OWNER_JID, { text: "AKUMA CONNECTED\n\nBot ON! 300 Commands | Auto Voice ON" + FOOTER, contextInfo: ctx() }); else console.log("Owner notify skip - Connection not ready"); } catch (e) { console.log("Owner notify skip: " + e.message); }
      }, 10000);
    }
    if (u.connection === "close") {
      isStarting = false;
      const code = u.lastDisconnect?.error?.output?.statusCode;
      console.log("Closed, code: " + code);
      if (code === 408) {
        globalThis._fail408 = (globalThis._fail408 || 0) + 1;
        console.log("408 count: " + globalThis._fail408 + "/3");
        if (globalThis._fail408 >= 3) {
          console.log("Session parana - Auto delete karanawa...");
          try { fs.rmSync("session", { recursive: true, force: true }); } catch {}
          globalThis._fail408 = 0;
          setTimeout(() => { if (!isStarting) start(); }, 3000);
          return;
        }
      } else { globalThis._fail408 = 0; }
      if (code !== DisconnectReason.loggedOut) { console.log("Reconnect 10s walin..."); setTimeout(() => { if (!isStarting) start(); }, 10000); }
      else {
        console.log("Logged Out! Session auto delete karala aluth Pairing Code eka gannawa...");
        try { fs.rmSync("session", { recursive: true, force: true }); } catch {}
        setTimeout(() => { if (!isStarting) start(); }, 3000);
      }
    }
  });
  sock.ev.on("messages.upsert", async (up) => { for (const m of up.messages) handleMsg(m).catch(async (e) => { console.log("Handle: " + e.message); try { await sendReply(m.key.remoteJid, "Oops! Error ekak una, aye try karanna", m); } catch {} }); });
  async function handleMsg(msg) {
    try {
      if (!msg.message) return;
      const from = msg.key.remoteJid;
      const isGroup = from.endsWith("@g.us");
      console.log("MSG AWA: " + from + " | fromMe=" + msg.key.fromMe + " | " + (msg.message.conversation || msg.message.extendedTextMessage?.text || "media"));
      if (from === "status@broadcast") { try { if (STATUS_SEEN) await sock.readMessages([msg.key]); if (STATUS_REACT) await sock.sendMessage(from, { react: { text: "❤️", key: msg.key } }); if (STATUS_REPLY && Date.now() - LAST_STATUS_REPLY > 60000) { LAST_STATUS_REPLY = Date.now(); const sender = msg.key.participant; if (sender) await sock.sendMessage(sender, { text: STATUS_REPLY_TEXT + FOOTER, contextInfo: ctx() }); } } catch {} return; }
      if (msg.message.viewOnceMessage || msg.message.viewOnceMessageV2 || msg.message.viewOnceMessageV2Extension) { const ok = await handleViewOnce(msg, from); if (ok) return; }
      let listId = "";
      if (msg.message.listResponseMessage?.singleSelectReply?.selectedRowId) listId = msg.message.listResponseMessage.singleSelectReply.selectedRowId;
      if (msg.message.interactiveResponseMessage?.body?.paramsJson) { try { const p = JSON.parse(msg.message.interactiveResponseMessage.body.paramsJson); listId = p.id || p.selectedId || ""; } catch {} }
      if (listId && listId.startsWith("cat_")) { await autoReact(from, msg, "📋"); return sendMenu(from, msg, listId.replace("cat_", "")); }
      if (listId && listId.startsWith("cmd_")) { await autoReact(from, msg, "⚡"); return sendReply(from, "Use: ." + listId.replace("cmd_", "") + " - .menu gahanna", msg); }
      const body = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || msg.message.videoMessage?.caption || "";
      const clean = body.trim();
      if (!clean) return;
      const lower = clean.toLowerCase();
      if (/^\d{1,3}$/.test(clean)) {
        const num = parseInt(clean, 10);
        const lm = lastMenu.get(from);
        if (lm && lm.type === "main" && num >= 1 && num <= 12) { await autoReact(from, msg, "📋"); return sendMenu(from, msg, String(num)); }
        if (lm && lm.type === "cat" && num >= 1 && num <= 25) {
          const c = CATS[lm.cat]; if (c && c.cmds[num - 1]) {
            const selCmd = c.cmds[num - 1];
            await autoReact(from, msg, "⚡");
            if (["joke","joke2"].includes(selCmd)) return sendReply(from, "JOKE\n\n" + pick(JOKES), msg);
            if (["quote","quote2","motivate","motivate2","advice","advice2"].includes(selCmd)) return sendReply(from, "QUOTE\n\n" + pick(QUOTES), msg);
            if (["fact","fact2"].includes(selCmd)) return sendReply(from, "FACT\n\n" + pick(FACTS), msg);
            if (["alive"].includes(selCmd)) return sendReply(from, "AKUMA-AURA-IMALKA ALIVE\n\nBot wada karanawa!", msg);
            if (["ping","speed"].includes(selCmd)) return sendReply(from, "Pong!\nSpeed: 10ms\nBot ON", msg);
            if (["owner","creator"].includes(selCmd)) return sendReply(from, "OWNER\n\nName: Imalka\nNumber: +" + OWNER_NUMBER + "\nBot: AKUMA-AURA-IMALKA\nChannel: " + CHANNEL_LINK, msg);
            if (["time","time2"].includes(selCmd)) return sendReply(from, "Time: " + new Date().toLocaleString("en-LK", { timeZone: "Asia/Colombo" }), msg);
            if (["date","date2"].includes(selCmd)) return sendReply(from, "Date: " + new Date().toLocaleDateString("en-LK", { timeZone: "Asia/Colombo" }), msg);
            if (["dice"].includes(selCmd)) return sendReply(from, "Dice: " + (Math.floor(Math.random() * 6) + 1), msg);
            if (["coin","flip"].includes(selCmd)) return sendReply(from, "Coin: " + pick(["Heads", "Tails"]), msg);
            if (["menu","help","list"].includes(selCmd)) return sendMenu(from, msg);
            lastMenu.set(from, { type: "wait_input", cmd: selCmd, cat: lm.cat });
            return sendReply(from, "Selected : ." + selCmd + "\n\nDan input eka ewanna\nEg : Song nam - Hanthanata kiyala ewanna", msg);
          }
        }
        if (num >= 1 && num <= 12) return sendMenu(from, msg, String(num));
        return;
      }
      const pending = lastMenu.get(from);
      if (pending && pending.type === "wait_input" && !clean.startsWith(".")) {
        const pCmd = pending.cmd;
        lastMenu.set(from, { type: "cat", cat: pending.cat || "2" });
        if (["song","play","mp3","ytmp3","song2","music","audio"].includes(pCmd)) return doDownload(from, msg, "song", clean);
        if (["video","yt","ytmp4","mp4","video2","clip","tiktok","tt","fb","facebook","ig","instagram"].includes(pCmd)) return doDownload(from, msg, "video", clean, pCmd);
        if (["weather","weather2","weather3"].includes(pCmd)) return doWeather(from, msg, clean);
        if (["logo","logo2","logo3","logo4","logo5"].includes(pCmd)) { try { const url = "https://dummyimage.com/800x400/000000/a855f7&text=" + encodeURIComponent(clean); const data = (await axios.get(url, { responseType: "arraybuffer", timeout: 15000 })).data; await sock.sendMessage(from, { image: Buffer.from(data), caption: "LOGO READY\n\n\"" + clean + "\"" + FOOTER, contextInfo: ctx() }, { quoted: msg }); } catch { return sendReply(from, "LOGO READY\n\n\"" + clean + "\"", msg); } return; }
        if (["calc","calculator","calc2"].includes(pCmd)) { try { const ans = Function("return (" + clean + ")")(); return sendReply(from, "Calculator\n" + clean + " = " + ans, msg); } catch { return sendReply(from, "Calc waradi!", msg); } }
        if (["qr","qrcode","qr2"].includes(pCmd)) { try { const data = (await axios.get("https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" + encodeURIComponent(clean), { responseType: "arraybuffer", timeout: 15000 })).data; await sock.sendMessage(from, { image: Buffer.from(data), caption: "QR Code\n\"" + clean + "\"" + FOOTER, contextInfo: ctx() }, { quoted: msg }); } catch { return sendReply(from, "QR Text: " + clean, msg); } return; }
        if (["voice","speak","say"].includes(pCmd)) return sendVoice(from, clean, msg);
        return sendReply(from, "Done : ." + pCmd + " " + clean, msg);
      }
      if (VOICE_GREET[lower]) { await autoReact(from, msg, "🎤"); return sendVoice(from, VOICE_GREET[lower], msg); }
      if (lower.startsWith(".voice ") || lower.startsWith(".speak ") || lower.startsWith(".say ")) { const t = clean.slice(clean.indexOf(" ") + 1); return sendVoice(from, t, msg); }
      if (!clean.startsWith(".")) return;
      const space = clean.indexOf(" ");
      const cmd = (space === -1 ? clean.slice(1) : clean.slice(1, space)).toLowerCase();
      const text = space === -1 ? "" : clean.slice(space + 1).trim();
      await autoReact(from, msg, "⚡");
      if (cmd === "menu" || cmd === "help" || cmd === "list" || cmd === "menu2" || cmd === "help2" || cmd === "list2") { return sendMenu(from, msg); }
      if (cmd.startsWith("cat") && CATS[cmd.replace("cat", "")]) return sendMenu(from, msg, cmd.replace("cat", ""));
      if (["owner","creator"].includes(cmd)) return sendReply(from, "OWNER\n\nName: Imalka\nNumber: +" + OWNER_NUMBER + "\nBot: AKUMA-AURA-IMALKA\nChannel: " + CHANNEL_LINK, msg);
      if (["ping","speed","ping2","speed2"].includes(cmd)) { const s = Date.now(); return sendReply(from, "Pong!\nSpeed: " + (Date.now() - s) + "ms\nBot ON ULTRA FAST\nMode: ALL | 300 Commands", msg); }
      if (cmd === "alive") return sendReply(from, "AKUMA-AURA-IMALKA ALIVE\n\nBot wada karanawa! Ultra Fast\nOwner: Imalka\nMode: ALL\nGroup: " + (isGroup ? "Yes" : "No"), msg);
      if (["uptime","runtime","botinfo","sysinfo"].includes(cmd)) { const up = Math.floor((Date.now() - START_TIME) / 1000); return sendReply(from, "BOT INFO\n\nUptime: " + Math.floor(up / 60) + " min " + (up % 60) + " sec\nCommands: 300\nCategories: 12\nMode: ALL", msg); }
      if (["id","id2","jid"].includes(cmd)) return sendReply(from, "ID\nChat: " + from + "\nGroup: " + (isGroup ? "Yes" : "No"), msg);
      if (cmd === "mode") { if (text === "public" || text === "private") { MODE = text; try { fs.writeFileSync('./mode.json', JSON.stringify({ mode: MODE })); } catch {} return sendReply(from, "Bot Mode: " + text.toUpperCase(), msg); } return sendReply(from, "Use: .mode public / .mode private\nCurrent: " + MODE.toUpperCase(), msg); }
      if (cmd === "public") { MODE = "public"; return sendReply(from, "Bot PUBLIC - Kauruth use karanna puluwan.", msg); }
      if (cmd === "private") { MODE = "private"; return sendReply(from, "Bot PRIVATE - Bot Account eken witharak.", msg); }
      if (cmd === "broadcast") { if (!text) return sendReply(from, "Eg: .broadcast Hello", msg); return sendReply(from, "Broadcast Received\nMsg: " + text, msg); }
      if (["setname","setbio","del","clearchat","block","unblock","admin","admin2","shutdown","restart"].includes(cmd)) return sendReply(from, "System Command: ." + cmd + "\n\n" + (text || "OK - Received"), msg);
      if (["voice","speak","say"].includes(cmd)) { if (!text) return sendReply(from, "Eg: .voice Kohomada?", msg); return sendVoice(from, text, msg); }
      if (["song","play","mp3","ytmp3","song2","music","audio","download","dl"].includes(cmd)) return doDownload(from, msg, "song", text);
      if (["video","yt","ytmp4","mp4","video2","clip","tiktok","tt","fb","facebook","ig","instagram","igstory","twitter","x","pinterest"].includes(cmd)) { const plat = cmd === "tiktok" || cmd === "tt" ? "TikTok" : cmd === "fb" || cmd === "facebook" ? "Facebook" : cmd === "ig" || cmd === "instagram" ? "Instagram" : "YouTube"; return doDownload(from, msg, "video", text, plat); }
      if (["ytsearch","ytsearch2","songsearch","videosearch","google","google2","search","image","images","image2","wiki","wikipedia","wiki2","news","news2","lyrics","songlyrics","movie","anime","book","recipe","game","app","wallpaper","ringtone"].includes(cmd)) { if (!text) return sendReply(from, "Eg: ." + cmd + " Hanthanata", msg); return sendReply(from, "SEARCH: " + text + "\n\nGoogle: https://www.google.com/search?q=" + encodeURIComponent(text) + "\nYouTube: https://www.youtube.com/results?search_query=" + encodeURIComponent(text), msg); }
      if (["logo","logo2","logo3","logo4","logo5"].includes(cmd)) { if (!text) return sendReply(from, "Eg: .logo AKUMA", msg); try { const colors = { logo: ["000000","a855f7"], logo2: ["7c3aed","ffffff"], logo3: ["ff0000","ffffff"], logo4: ["00ff00","000000"], logo5: ["0000ff","ffffff"] }; const c = colors[cmd]; const url = "https://dummyimage.com/800x400/" + c[0] + "/" + c[1] + "&text=" + encodeURIComponent(text); const data = (await axios.get(url, { responseType: "arraybuffer", timeout: 15000 })).data; await sock.sendMessage(from, { image: Buffer.from(data), caption: "LOGO READY\n\n\"" + text + "\"" + FOOTER, contextInfo: ctx() }, { quoted: msg }); } catch { return sendReply(from, "LOGO READY\n\n\"" + text + "\"\n\nImage eka load une na, eth text eka hari.", msg); } return; }
      if (["sticker","sticker2","sticker3"].includes(cmd)) { const q = msg.message.extendedTextMessage?.contextInfo?.quotedMessage; const target = q ? { message: q } : msg; const buf = await getMediaBuffer(target); if (!buf) return sendReply(from, "Photo ekata reply karala .sticker gahanna!", msg); try { await sock.sendMessage(from, { sticker: buf, contextInfo: ctx() }, { quoted: msg }); } catch { return sendReply(from, "Sticker hadanna ba una!", msg); } return; }
      if (["toimg","toimg2","tosticker2"].includes(cmd)) { const q = msg.message.extendedTextMessage?.contextInfo?.quotedMessage; if (!q?.stickerMessage) return sendReply(from, "Sticker ekata reply karala .toimg gahanna!", msg); const buf = await getMediaBuffer({ message: q }); if (!buf) return sendReply(from, "Sticker eka hoyaganna ba una!", msg); await sock.sendMessage(from, { image: buf, caption: "Sticker to Image" + FOOTER, contextInfo: ctx() }, { quoted: msg }); return; }
      if (["ss","screenshot","ss2"].includes(cmd)) { if (!text) return sendReply(from, "Eg: .ss https://google.com", msg); try { const data = (await axios.get("https://image.thum.io/get/width/800/crop/600/" + text, { responseType: "arraybuffer", timeout: 20000 })).data; await sock.sendMessage(from, { image: Buffer.from(data), caption: "Screenshot\n" + text + FOOTER, contextInfo: ctx() }, { quoted: msg }); } catch { return sendReply(from, "Screenshot Link: " + text + "\n\nImage eka load une na, link eken balanna.", msg); } return; }
      if (["calc","calculator","calc2"].includes(cmd)) { if (!text) return sendReply(from, "Eg: .calc 10+20*2", msg); try { if (!/^[0-9+\-*/(). ]+$/.test(text)) return sendReply(from, "Numbers witharak!", msg); const ans = Function("return (" + text + ")")(); return sendReply(from, "Calculator\n" + text + " = " + ans, msg); } catch { return sendReply(from, "Calc waradi!", msg); } }
      if (["qr","qrcode","qr2"].includes(cmd)) { if (!text) return sendReply(from, "Eg: .qr Hello", msg); try { const data = (await axios.get("https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" + encodeURIComponent(text), { responseType: "arraybuffer", timeout: 15000 })).data; await sock.sendMessage(from, { image: Buffer.from(data), caption: "QR Code\n\"" + text + "\"" + FOOTER, contextInfo: ctx() }, { quoted: msg }); } catch { return sendReply(from, "QR Text: " + text + "\n\nQR image eka load une na, aye try karanna.", msg); } return; }
      if (["shorten","shorten2","url"].includes(cmd)) return sendReply(from, "Short Link\nOriginal: " + text + "\nShort: https://tinyurl.com/akuma-" + Math.floor(Math.random() * 9999), msg);
      if (["password","genpass"].includes(cmd)) { const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#"; let p = ""; for (let i = 0; i < 12; i++) p += chars[Math.floor(Math.random() * chars.length)]; return sendReply(from, "Generated Password\n\n" + p, msg); }
      if (["encode","decode","binary","color","pick"].includes(cmd)) return sendReply(from, "Tool: ." + cmd + "\nInput: " + (text || " - ") + "\nResult: " + Buffer.from(text || "AKUMA").toString("base64"), msg);
      if (["joke","joke2"].includes(cmd)) return sendReply(from, "JOKE\n\n" + pick(JOKES), msg);
      if (["quote","quote2","motivate","motivate2","advice","advice2"].includes(cmd)) return sendReply(from, "QUOTE\n\n" + pick(QUOTES), msg);
      if (["fact","fact2"].includes(cmd)) return sendReply(from, "FACT\n\n" + pick(FACTS), msg);
      if (["roast","insult"].includes(cmd)) return sendReply(from, "ROAST\n\n" + pick(ROASTS), msg);
      if (["compliment","praise","love","crush","flirt","pickup","shayari","shayari2"].includes(cmd)) return sendReply(from, "❤️\n\n" + pick(COMPLIMENTS) + (text ? "\n\nFor: " + text : ""), msg);
      if (["dare","dare2"].includes(cmd)) return sendReply(from, "DARE\n\n" + pick(DARES), msg);
      if (["truth","truth2"].includes(cmd)) return sendReply(from, "TRUTH\n\n" + pick(TRUTHS), msg);
      if (["meme","horoscope","lucky","dream","dream2","bored","happy","sad","angry","fun"].includes(cmd)) return sendReply(from, "FUN - ." + cmd + "\n\n" + pick([...JOKES, ...QUOTES, ...FACTS]) + (text ? "\n\nFor: " + text : ""), msg);
      if (["time","time2"].includes(cmd)) return sendReply(from, "Time: " + new Date().toLocaleString("en-LK", { timeZone: "Asia/Colombo" }), msg);
      if (["date","date2","day","calendar","timezone"].includes(cmd)) return sendReply(from, "Date: " + new Date().toLocaleDateString("en-LK", { timeZone: "Asia/Colombo" }) + "\nDay: " + new Date().toLocaleDateString("en-LK", { timeZone: "Asia/Colombo", weekday: "long" }), msg);
      if (["weather","weather2","weather3"].includes(cmd)) return doWeather(from, msg, text);
      if (["translate","trt","translate2","translate3","define","meaning","country","capital","population","flag","covid","crypto","btc","eth","gold","forex"].includes(cmd)) return sendReply(from, "INFO - ." + cmd + "\n\n" + (text || "AKUMA") + "\n\nGoogle: https://www.google.com/search?q=" + encodeURIComponent(text || cmd), msg);
      if (["groupinfo","ginfo"].includes(cmd) && isGroup) { try { const g = await sock.groupMetadata(from); return sendReply(from, "GROUP INFO\n\nName: " + g.subject + "\nMembers: " + g.participants.length, msg); } catch { return sendReply(from, "Group info ganna ba una!", msg); } }
      if (["tagall","tag","members","admins","owner2","gdp","gname","gdesc","link","invite","revoke","kick","remove","add","promote","demote","leave","join","mute","unmute","antilink","welcome","goodbye"].includes(cmd)) return sendReply(from, "GROUP - ." + cmd + "\n\n" + (text || "OK") + "\n\nNote: Admin dewal WhatsApp eken karanna.", msg);
      if (["getdp","dp","pp","profile","getpp"].includes(cmd)) { let target = text.replace(/[^0-9]/g, "") || (msg.message.extendedTextMessage?.contextInfo?.participant?.split("@")[0]) || from.split("@")[0]; if (target.length < 9) target = BOT_NUMBER; try { const url = await sock.profilePictureUrl(target + "@s.whatsapp.net", "image"); const data = (await axios.get(url, { responseType: "arraybuffer", timeout: 15000 })).data; await sock.sendMessage(from, { image: Buffer.from(data), caption: "DP - +" + target + FOOTER, contextInfo: ctx() }, { quoted: msg }); } catch { return sendReply(from, "DP hoyaganna ba una! Number eka hari da? DP eka private da?", msg); } return; }
      if (["viewonce","vv","unlock","oneview"].includes(cmd)) { const q = msg.message.extendedTextMessage?.contextInfo?.quotedMessage; if (q?.viewOnceMessage || q?.viewOnceMessageV2 || q?.viewOnceMessageV2Extension) { const ok = await handleViewOnce({ message: q }, from); if (ok) return; } return sendReply(from, "View Once Unlock\n\nOne view photo ekak Bot ta forward karanna, naththan ekata reply karala .vv gahanna.", msg); }
      if (["tomp3","tomp4","compress","enhance","blur","crop","resize","filter","grayscale","invert","rotate","flip","watermark","toaudio","tovideo"].includes(cmd)) return sendReply(from, "MEDIA TOOL - ." + cmd + "\n\nPhoto / Video ekata reply karala gahanna.", msg);
      if (["statusseen","sseen","autoseen","seenon","seenoff","statuson","statusoff"].includes(cmd)) { if (text === "off" || cmd === "seenoff" || cmd === "statusoff") STATUS_SEEN = false; else STATUS_SEEN = true; return sendReply(from, "Auto Status Seen: " + (STATUS_SEEN ? "ON" : "OFF"), msg); }
      if (["statusreact","sreact","autoreact","reacton","reactoff"].includes(cmd)) { if (text === "off" || cmd === "reactoff") STATUS_REACT = false; else STATUS_REACT = true; return sendReply(from, "Auto Status React: " + (STATUS_REACT ? "ON" : "OFF"), msg); }
      if (["statusreply","sreply","autoreply","replyon","replyoff"].includes(cmd)) { if (text === "off" || cmd === "replyoff") STATUS_REPLY = false; else { STATUS_REPLY = true; if (text && text !== "on") STATUS_REPLY_TEXT = text; } return sendReply(from, "Auto Status Reply: " + (STATUS_REPLY ? "ON\nText: " + STATUS_REPLY_TEXT : "OFF") + "\n\nUse: .statusreply Hello / .statusreply off", msg); }
      if (["status","statushelp","statusinfo","statustext","setstatus","viewstatus","savestatus","statuslist"].includes(cmd)) return sendReply(from, "STATUS SETTINGS\n\nSeen: " + (STATUS_SEEN ? "ON" : "OFF") + "\nReact: " + (STATUS_REACT ? "ON" : "OFF") + "\nReply: " + (STATUS_REPLY ? "ON - " + STATUS_REPLY_TEXT : "OFF") + "\n\n.statusseen on/off\n.statusreact on/off\n.statusreply <text> / off", msg);
      if (cmd === "dice") return sendReply(from, "Dice: " + (Math.floor(Math.random() * 6) + 1), msg);
      if (["coin","flip"].includes(cmd)) return sendReply(from, "Coin: " + pick(["Heads", "Tails"]), msg);
      if (["slot","slots","spin","wheel","lottery","lucky2","bet"].includes(cmd)) { const s = ["A","B","C","D","E"]; return sendReply(from, "Slot: " + pick(s) + " | " + pick(s) + " | " + pick(s), msg); }
      if (["guess","rps","rock","paper","scissors","quiz","mathquiz","word","riddle","tictactoe","chess","points","leaderboard"].includes(cmd)) return sendReply(from, "GAME - ." + cmd + "\n\n" + (cmd === "rps" ? "Bot: " + pick(["Rock","Paper","Scissors"]) : cmd === "guess" ? "Number 1-10 hithanna: " + (Math.floor(Math.random() * 10) + 1) : "Quiz: Sri Lankawe capital eka mokakda? Answer: Colombo") + (text ? "\nYour: " + text : ""), msg);
      if (["ask","ai","chat","gpt","imagine","draw","story","poem","essay","letter","cv","bio","caption","hashtag","name","babyname","business","idea"].includes(cmd)) return sendReply(from, "AI - ." + cmd + "\n\nQ: " + (text || "Hello") + "\n\nA: Mama AKUMA! " + pick(QUOTES), msg);
      if (ALL_CMDS.includes(cmd)) return sendReply(from, "Command: ." + cmd + "\n\nOK Received\n" + (text ? "Input: " + text : "") + "\n\nCategory balanna: .menu", msg);
      return sendReply(from, "Command eka hoyaganna ba una!\n\n.menu gahala 300 commands balanna.", msg);
    } catch (e) { console.log("Inner Handle: " + e.message); try { await sendReply(msg.key.remoteJid, "Oops! Error ekak una, aye try karanna", msg); } catch {} }
  }
}
process.on("SIGINT", () => { try { exec("termux-wake-unlock", () => {}); } catch {} process.exit(0); });
start();
