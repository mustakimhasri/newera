const config = require('./settings/config');
const fs = require('fs');
const axios = require('axios');
const chalk = require("chalk");
const jimp = require("jimp")
const util = require("util");
const crypto  = require("crypto")
const fetch = require("node-fetch")
const moment = require("moment-timezone");
const path = require("path")
const os = require('os');
const speed = require('performance-now')
const { spawn, exec, execSync } = require('child_process');
const { default: baileys, getContentType } = require("@rexxhayanasi/elaina-bail");
module.exports = client = async (client, m, chatUpdate, store) => {
    try {
        const body = (
            m.mtype === "conversation" ? m.message.conversation :
            m.mtype === "imageMessage" ? m.message.imageMessage.caption :
            m.mtype === "videoMessage" ? m.message.videoMessage.caption :
            m.mtype === "extendedTextMessage" ? m.message.extendedTextMessage.text :
            m.mtype === "buttonsResponseMessage" ? m.message.buttonsResponseMessage.selectedButtonId :
            m.mtype === "listResponseMessage" ? m.message.listResponseMessage.singleSelectReply.selectedRowId :
            m.mtype === "templateButtonReplyMessage" ? m.message.templateButtonReplyMessage.selectedId :
            m.mtype === "interactiveResponseMessage" ? JSON.parse(m.msg.nativeFlowResponseMessage.paramsJson).id :
            m.mtype === "templateButtonReplyMessage" ? m.msg.selectedId :
            m.mtype === "messageContextInfo" ? m.message.buttonsResponseMessage?.selectedButtonId ||
            m.message.listResponseMessage?.singleSelectReply.selectedRowId || m.text : ""
        );
        
        const sender = m.key.fromMe ? client.user.id.split(":")[0] + "@s.whatsapp.net" ||
              client.user.id : m.key.participant || m.key.remoteJid;
        
        const senderNumber = sender.split('@')[0];
        const budy = (typeof m.text === 'string' ? m.text : '');
        const prefa = ["", "!", ".", ",", "🐤", "🗿"];

        const prefixRegex = /^[°zZ#$@*+,.?=''():√%!¢£¥€π¤ΠΦ_&><`™©®Δ^βα~¦|/\\©^]/;
        const prefix = prefixRegex.test(body) ? body.match(prefixRegex)[0] : '.';
        const from = m.key.remoteJid;
        const isGroup = from.endsWith("@g.us");
        const botNumber = await client.decodeJid(client.user.id);
        const isBot = botNumber.includes(senderNumber)
        
        const isCmd = body.startsWith(prefix);
        const command = isCmd ? body.slice(prefix.length).trim().split(' ').shift().toLowerCase() : '';
        const command2 = body.replace(prefix, '').trim().split(/ +/).shift().toLowerCase()
        const args = body.trim().split(/ +/).slice(1);
        const pushname = m.pushName || "No Name";
        const text = q = args.join(" ");
        const quoted = m.quoted ? m.quoted : m;
        const mime = (quoted.msg || quoted).mimetype || '';
        const qmsg = (quoted.msg || quoted);
        const isMedia = /image|video|sticker|audio/.test(mime);
        
        const { smsg, fetchJson, sleep, formatSize, runtime } = require('./w-shennmine/lib/myfunction');     
        const cihuy = fs.readFileSync('./w-shennmine/lib/media/w-shennmine.jpg')
        const { fquoted } = require('./w-shennmine/lib/fquoted')

        const groupMetadata = m?.isGroup ? await client.groupMetadata(m.chat).catch(() => ({})) : {};
        const groupName = m?.isGroup ? groupMetadata.subject || '' : '';
        const participants = m?.isGroup ? groupMetadata.participants?.map(p => {
            let admin = null;
            if (p.admin === 'superadmin') admin = 'superadmin';
            else if (p.admin === 'admin') admin = 'admin';
            return {
                id: p.id || null,
                jid: p.jid || null,
                admin,
                full: p
            };
        }) || []: [];
        const groupOwner = m?.isGroup ? participants.find(p => p.admin === 'superadmin')?.jid || '' : '';
        const groupAdmins = participants.filter(p => p.admin === 'admin' || p.admin === 'superadmin').map(p => p.jid || p.id);
        const isBotAdmins = m?.isGroup ? groupAdmins.includes(botNumber) : false;
        const isAdmins = m?.isGroup ? groupAdmins.includes(m.sender) : false;
        const isGroupOwner = m?.isGroup ? groupOwner === m.sender : false;
        
        if (m.message) {
            console.log('\x1b[30m--------------------\x1b[0m');
            console.log(chalk.bgHex("#4a69bd").bold(`▢ New Message`));
            console.log(
                chalk.bgHex("#ffffff").black(
                    `   ▢ Tanggal: ${new Date().toLocaleString()} \n` +
                    `   ▢ Pesan: ${m.body || m.mtype} \n` +
                    `   ▢ Pengirim: ${pushname} \n` +
                    `   ▢ JID: ${senderNumber} \n`
                )
            );
            console.log();
        }
        
        const reaction = async (jidss, emoji) => {
            client.sendMessage(jidss, {
                react: {
                    text: emoji,
                    key: m.key 
                } 
            })
        };
        
async function reply(keyOrText, ...args) {
    const userLang = gardenDB[senderNumber]?.lang || "id";
    let messageText;

    if (languages[userLang][keyOrText]) {
        messageText = languages[userLang][keyOrText];
        if (typeof messageText === 'function') {
            messageText = messageText(...args);
        }
    } else {
        messageText = keyOrText;
    }

    client.sendMessage(m.chat, {
        text: "\n" + messageText + "\n",
        contextInfo: {
            mentionedJid: [sender],
            externalAdReply: {
                title: config.settings.title,
                body: config.settings.description,
                thumbnailUrl: config.thumbUrl,
                sourceUrl: config.socialMedia.Telegram,
                renderLargerThumbnail: false,
            }
        }
    }, { quoted: m });
}
        
        const pluginsLoader = async (directory) => {
            let plugins = [];
            const folders = fs.readdirSync(directory);
            folders.forEach(file => {
                const filePath = path.join(directory, file);
                if (filePath.endsWith(".js")) {
                    try {
                        const resolvedPath = require.resolve(filePath);
                        if (require.cache[resolvedPath]) {
                            delete require.cache[resolvedPath];
                        }
                        const plugin = require(filePath);
                        plugins.push(plugin);
                    } catch (error) {
                        console.log(`${filePath}:`, error);
                    }
                }
            });
            return plugins;
        };

        const pluginsDisable = true;
        const plugins = await pluginsLoader(path.resolve(__dirname, "./command"));
        const plug = {
            client,
            prefix,
            command, 
            reply, 
            text, 
            isBot,
            reaction,
            pushname, 
            mime,
            quoted,
            sleep,
            fquoted,
            fetchJson 
        };

        for (let plugin of plugins) {
            if (plugin.command.find(e => e == command.toLowerCase())) {
                if (plugin.isBot && !isBot) {
                    return
                }
                
                if (plugin.private && !plug.isPrivate) {
                    return m.reply(config.message.private);
                }

                if (typeof plugin !== "function") return;
                await plugin(m, plug);
            }
        }
        
        if (!pluginsDisable) return;  

const dbFile = path.join(__dirname, "garden.json");
if (!fs.existsSync(dbFile)) fs.writeFileSync(dbFile, "{}");
let gardenDB = JSON.parse(fs.readFileSync(dbFile));

function saveDB() {
    fs.writeFileSync(dbFile, JSON.stringify(gardenDB, null, 2));
}

function generateUniqueUsername() {
    let counter = 1;
    let username;
    const existingUsernames = new Set(Object.values(gardenDB).map(u => u.username));

    do {
        username = "Player" + counter;
        counter++;
    } while (existingUsernames.has(username));

    return username;
}

function generatePlayerId() {
    let allUsers = Object.values(gardenDB);
    if (allUsers.length === 0) return 10000001;

    let maxId = Math.max(...allUsers.map(u => u.id || 10000000));
    return maxId + 1;
}

let user = gardenDB[senderNumber];
if (!user) {
    gardenDB[senderNumber] = {
        id: generatePlayerId(),
        username: generateUniqueUsername(),
        coins: 200,
        garden: {},
        inventory: [],
        friends: [],
        pendingFriends: [],
        lang: "en",
        gardenSlots: 3,
        slotLevel: 0,
        mutationsFound: [],
        level: 1,
        exp: 0,
        expToNext: 100,
        activeQuest: null,
        questExpire: 0,
        lastQuestTime: 0,
        pets: [],
        pendingHatch: [],
        maxPet: 8,
        maxInventory: 120,
        maxHatch: 5,
        maxSlotsGarden: 60,
        maxLevel: 100,
        maxLevelPet: 100,
        verified: false,
    };
    user = gardenDB[senderNumber];
    saveDB();
}

if (!gardenDB.global) {
    gardenDB.global = {
      shop: {
        lastRefresh: 0,
        items: [],
      },
    };
    saveDB();
}

const shopList = {
  strawberry: { 
    price: 50, growTime: 1000 * 60 * 2.5, baseSell: 20, bonusSell: 30,
    minKgIncrease: 0.01, maxKgIncrease: 0.02, minStep: 3000, maxStep: 8000,
    mutations: [
      { chance: 0.10, fruit: "goldstrawberry" },
      { chance: 0.05, fruit: "moonberry" }
    ]
  },
  blueberry: { 
    price: 400, growTime: 1000 * 60 * 4, baseSell: 35, bonusSell: 50,
    minKgIncrease: 0.02, maxKgIncrease: 0.04, minStep: 4000, maxStep: 10000,
    mutations: [
      { chance: 0.03, fruit: "raspberry" },
      { chance: 0.01, fruit: "blackberry" }
    ]
  },
  tomato: { 
    price: 800, growTime: 1000 * 60 * 5, baseSell: 50, bonusSell: 70,
    minKgIncrease: 0.02, maxKgIncrease: 0.05, minStep: 5000, maxStep: 12000,
    mutations: [
      { chance: 0.04, fruit: "goldentomato" },
      { chance: 0.02, fruit: "sunsettomato" }
    ]
  },
  watermelon: { 
    price: 2500, growTime: 1000 * 60 * 7.5, baseSell: 100, bonusSell: 150,
    minKgIncrease: 0.04, maxKgIncrease: 0.08, minStep: 7000, maxStep: 15000,
    mutations: [
      { chance: 0.03, fruit: "moonmelon" }
    ]
  },
  apple: { 
    price: 3250, growTime: 1000 * 60 * 10, baseSell: 125, bonusSell: 180,
    minKgIncrease: 0.05, maxKgIncrease: 0.1, minStep: 8000, maxStep: 16000,
    mutations: [
      { chance: 0.05, fruit: "greenapple" },
      { chance: 0.01, fruit: "crystalapple" }
    ]
  },
  coconut: { 
    price: 6000, growTime: 1000 * 60 * 12.5, baseSell: 200, bonusSell: 300,
    minKgIncrease: 0.06, maxKgIncrease: 0.12, minStep: 9000, maxStep: 20000,
    mutations: [
      { chance: 0.02, fruit: "goldcoconut" }
    ]
  },
  dragonfruit: { 
    price: 50000, growTime: 1000 * 60 * 20, baseSell: 1000, bonusSell: 1500,
    minKgIncrease: 0.1, maxKgIncrease: 0.2, minStep: 10000, maxStep: 25000,
    mutations: [
      { chance: 0.02, fruit: "celestidragon" }
    ]
  },
  mango: { 
    price: 100000, growTime: 1000 * 60 * 25, baseSell: 2000, bonusSell: 3000,
    minKgIncrease: 0.15, maxKgIncrease: 0.3, minStep: 12000, maxStep: 30000,
    mutations: [
      { chance: 0.03, fruit: "moonmango" }
    ]
  },
  grape: { 
    price: 850000, growTime: 1000 * 60 * 30, baseSell: 10000, bonusSell: 15000,
    minKgIncrease: 0.3, maxKgIncrease: 0.5, minStep: 15000, maxStep: 35000,
    mutations: [
      { chance: 0.02, fruit: "amethystgrape" }
    ]
  },
  cacao: { 
    price: 2500000, growTime: 1000 * 60 * 37.5, baseSell: 30000, bonusSell: 40000,
    minKgIncrease: 0.4, maxKgIncrease: 0.7, minStep: 20000, maxStep: 40000,
    mutations: [
      { chance: 0.03, fruit: "darkcacao" }
    ]
  },
  beanstalk: { 
    price: 10000000, growTime: 1000 * 60 * 45, baseSell: 80000, bonusSell: 120000,
    minKgIncrease: 0.5, maxKgIncrease: 1, minStep: 25000, maxStep: 50000,
    mutations: [
      { chance: 0.01, fruit: "skybean" }
    ]
  },
  sugarapple: { 
    price: 25000000, 
    growTime: 1000 * 60 * 60,
    baseSell: 200000, 
    bonusSell: 300000,
    minKgIncrease: 0.8, 
    maxKgIncrease: 1.5, 
    minStep: 30000, 
    maxStep: 60000,
    mutations: [
      { chance: 0.01, fruit: "galaxyapple" }
    ]
  },
  romanesco: { 
    price: 88000000, growTime: 1000 * 60 * 75, baseSell: 700000, bonusSell: 1000000,
    minKgIncrease: 1, maxKgIncrease: 2, minStep: 40000, maxStep: 80000,
    mutations: [
      { chance: 0.01, fruit: "crownromanesco" }
    ]
  },

goldstrawberry: { price: 0, baseSell: 60, bonusSell: 90, minKgIncrease: 0.03, maxKgIncrease: 0.06, minStep: 3000, maxStep: 8000, isMutated: true },
moonberry: { price: 0, baseSell: 100, bonusSell: 150, minKgIncrease: 0.03, maxKgIncrease: 0.06, minStep: 3000, maxStep: 8000, isMutated: true },
raspberry: { price: 0, baseSell: 120, bonusSell: 180, minKgIncrease: 0.06, maxKgIncrease: 0.12, minStep: 4000, maxStep: 10000, isMutated: true },
blackberry: { price: 0, baseSell: 200, bonusSell: 300, minKgIncrease: 0.06, maxKgIncrease: 0.12, minStep: 4000, maxStep: 10000, isMutated: true },
goldentomato: { price: 0, baseSell: 150, bonusSell: 220, minKgIncrease: 0.06, maxKgIncrease: 0.15, minStep: 5000, maxStep: 12000, isMutated: true },
sunsettomato: { price: 0, baseSell: 300, bonusSell: 450, minKgIncrease: 0.06, maxKgIncrease: 0.15, minStep: 5000, maxStep: 12000, isMutated: true },
moonmelon: { price: 0, baseSell: 600, bonusSell: 900, minKgIncrease: 0.12, maxKgIncrease: 0.24, minStep: 7000, maxStep: 15000, isMutated: true },
greenapple: { price: 0, baseSell: 375, bonusSell: 540, minKgIncrease: 0.15, maxKgIncrease: 0.3, minStep: 8000, maxStep: 16000, isMutated: true },
crystalapple: { price: 0, baseSell: 750, bonusSell: 1100, minKgIncrease: 0.15, maxKgIncrease: 0.3, minStep: 8000, maxStep: 16000, isMutated: true },
goldcoconut: { price: 0, baseSell: 600, bonusSell: 900, minKgIncrease: 0.18, maxKgIncrease: 0.36, minStep: 9000, maxStep: 20000, isMutated: true },
celestidragon: { price: 0, baseSell: 4000, bonusSell: 6000, minKgIncrease: 0.3, maxKgIncrease: 0.6, minStep: 10000, maxStep: 25000, isMutated: true },
moonmango: { price: 0, baseSell: 6000, bonusSell: 9000, minKgIncrease: 0.45, maxKgIncrease: 0.9, minStep: 12000, maxStep: 30000, isMutated: true },
amethystgrape: { price: 0, baseSell: 40000, bonusSell: 60000, minKgIncrease: 0.9, maxKgIncrease: 1.5, minStep: 15000, maxStep: 35000, isMutated: true },
darkcacao: { price: 0, baseSell: 120000, bonusSell: 180000, minKgIncrease: 1.2, maxKgIncrease: 2.1, minStep: 20000, maxStep: 40000, isMutated: true },
skybean: { price: 0, baseSell: 400000, bonusSell: 600000, minKgIncrease: 1.5, maxKgIncrease: 3, minStep: 25000, maxStep: 50000, isMutated: true },
galaxyapple: { price: 0, baseSell: 600000, bonusSell: 900000, minKgIncrease: 2.4, maxKgIncrease: 4.5, minStep: 30000, maxStep: 60000, isMutated: true },
crownromanesco: { price: 0, baseSell: 3500000, bonusSell: 5000000, minKgIncrease: 3, maxKgIncrease: 6, minStep: 40000, maxStep: 80000, isMutated: true },
};

function getGrowthMultiplier(user) {
    let friendsCount = (user && Array.isArray(user.friends)) ? user.friends.length : 0;
    
    let bonus = friendsCount * 0.02;
    if (bonus > 2) bonus = 2;
    return 1 + bonus;
}

function getPlantStatus(plant, user) {
    const data = shopList[plant.name];
    if (!data) return null;

    const now = Date.now();
    const growthMultiplier = getGrowthMultiplier(user);

    while (now >= plant.nextStepAt) {
        let kgIncrease =
            (Math.random() * (data.maxKgIncrease - data.minKgIncrease) +
             data.minKgIncrease) * growthMultiplier;
             
        plant.kg += kgIncrease;

        plant.nextStepAt += getRandomInt(data.minStep, data.maxStep);
    }

    const growTime = data.growTime || 0;
    const growthPercent = plant.mutated
        ? 100
        : Math.min(((now - plant.plantedAt) / growTime) * 100, 100);

    let mutationResult = null;
    
    if (growthPercent >= 100) {
    if (!plant.mutationChecked) {
        if (!plant.mutated && data.mutations) {
            let mutationResult = mutasiChance(data.mutations);
            if (mutationResult) {
                plant.name = mutationResult;
                plant.mutated = true;
            }
        }
        plant.mutationChecked = true;
    }
}

    const finalData = shopList[plant.name] || data;
    const totalValue = plant.kg * finalData.bonusSell;

    plant.lastUpdate = now;
    saveDB();

    console.log("[DEBUG Plant Status]", {
        id: plant.id,
        name: plant.name,
        kg: plant.kg,
        totalValue,
        growthPercent,
        nextStepAt: plant.nextStepAt,
        mutated: plant.mutated,
        mutationName: mutationResult,
    });

    return {
        name: plant.name,
        kg: Number(plant.kg.toFixed(2)),
        totalValue: Math.round(totalValue),
        progress: plant.mutated
            ? "100%"
            : (isNaN(growthPercent) ? "0%" : growthPercent.toFixed(1) + "%"),
        readyEmoji: growthPercent >= 100 ? "✅" : "",
        bonusPercent: Math.round((growthMultiplier - 1) * 100),
        mutated: plant.mutated || false,
        mutationName: mutationResult
    };
}

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function mutasiChance(mutations) {
    let results = [];

    for (let m of mutations) {
        let adjustedChance = Math.pow(m.chance, 0.5);  
        let success = Math.random() < adjustedChance;
        results.push({ fruit: m.fruit, success });
    }

    let possible = results.filter(r => r.success);

    if (possible.length > 0) {
        return possible[0].fruit;
    }

    return null;
}

function formatCoins(number) {
    const suffixes = [
  "", "k", "M", "B", "T",
  "Qa", "Qi", "Sx", "Sp",
  "Oc", "No", "Dc",
  "Ud", "Dd", "Td",
  "Qd", "Qid", "Sxd", "Spd",
  "Od", "Nd", "Vg"
];
    if (number === 0) return "0";
    let tier = Math.floor(Math.log10(Math.abs(number)) / 3);
    if (tier >= suffixes.length) tier = suffixes.length - 1;
    const suffix = suffixes[tier];
    const scale = Math.pow(10, tier * 3);
    let scaled = number / scale;
    scaled = Math.round(scaled * 100) / 100;
    return scaled + suffix;
}

const languages = {
    id: {
menu: `🌻 *Grow A Garden ${config.version}*\n
🌀 Pemain:
.beli (tanaman)
.kebun
.toko
.panen (ID)
.jual (ID)
.jual all
.inventori
.deleteitem
.tanam (ID)
.tambahslot
.mutations
.open
.quest
.claim

⚙️ Pengaturan:
.rename (nama baru)
.bahasa (id/en)
.resetme

🛠️ Admin:
.resetall
.resetallpet
.maintenance
.addcoins
.additems
.addverified
.delcoins
.delitems
.delverified
.setlevel
.setcoins
.refreshplayer
.refreshglobal
.database

💰 Keuangan & Trading:
.koin
.kirim
.leaderboard

🐾 Peliharaan:
.viewegg
.buyegg
.removepet
.shopegg
.mypet
.feed
.equip
.unequip
.hatch
.collectegg
.shopfood
.buyfood

👥 Teman:
.addfriend [username/ID]
.delfriend [username/ID]
.listfriend
.player [username/ID]
.requestfriends
.f-accept
.f-decline

ℹ️ Lainnya:
.menu
.me
.id
`,
        buy_success: (item, price, id, coins) => `✅ Kamu membeli *${item}* seharga ${price} koin!\n🌱 ID Bibit: ${id}\n💰 Sisa koin: ${coins}`,
        shop_list: "🛒 Daftar tanaman tersedia saat ini:\n",
        shop_item: (name, price, time, stock) => 
  `🌱 ${name}\n 💰 ${price}\n ⏳ ${time}m\n 📦 Stock: ${stock}\n\n`,
        shop_empty: "❌ Tidak ada tanaman tersedia di toko sekarang. Tunggu refresh berikutnya.",
        shop_refresh_in: (minutes) => `🔄 Toko akan refresh dalam ${minutes} menit.`,
        not_found_item: "❌ Tanaman tidak ada di toko.",
        insufficient_coins: (item, price) => `❌ Uangmu kurang! Harga ${item} adalah ${price} koin.`,
        inventory_empty: "Inventori kosong, beli bibit di .beli atau panen tanaman!",
        inventory_title: (username) => `📦 Inventori ${username}\n\n`,
        garden_empty: "🌻 Kebunmu kosong, beli bibit di .beli",
        garden_title: (username) => `🌻 Kebun ${username}\n\n`,
        garden_info: (status, id) => {
  let mutationMark = status.mutated ? " 🌟" : "";
  return `🌱 ${status.name} (ID: ${id}) ${status.readyEmoji}${mutationMark}
⏳ Growth: ${status.progress}
⚖️ Weight: ${status.kg} kg
💰 Estimated Value: ${formatCoins(status.totalValue)} coins\n\n`;
},
        sell_success_all: (totalCoin, coins) => `✅ Kamu menjual semua tanaman panen!\n💰 +${totalCoin} koin\n💰 Total koin: ${coins}`,
        sell_success: (plant, id, earned, coins) => `✅ Kamu menjual ${plant} (ID: ${id})\n💰 +${earned} koin\n💰 Total koin: ${coins}`,
        sell_not_found: "❌ Tanaman siap jual tidak ditemukan di inventori!",
        collect_success: (name, id, kg, value) => `✅ Kamu memanen ${name} (ID: ${id})\n⚖️ Berat: ${kg}kg\n💰 Estimasi jual: ${value} koin`,
        collect_not_ready: (name, id, progress) => `⚠️ Tanaman ${name} (ID: ${id}) belum tumbuh sempurna! ⏳ Progress: ${progress}`,
        collect_not_found: (id) => `❌ Tanaman dengan ID ${id} tidak ditemukan di kebunmu!`,
        lang_success: "✅ Bahasa berhasil diubah ke Bahasa Indonesia.",
        lang_invalid: "⚠️ Bahasa tidak valid. Gunakan 'id' untuk Indonesia atau 'en' untuk English.",
        rename_invalid: "❌ Nama baru tidak boleh kosong.",
        rename_invalid_length: "❌ Nama harus antara 3–20 karakter.",
        rename_invalid_symbol: "❌ Nama hanya boleh huruf, angka, dan _ (underscore).",
        rename_taken: "❌ Nama sudah dipakai pemain lain.",
        rename_success: (oldName, newName) =>
      `✅ Nama berhasil diganti dari *${oldName}* menjadi *${newName}*!`,
        not_admin: "❌ Kamu bukan admin, tidak bisa pakai perintah ini.",
        reset_success: "✅ Database berhasil direset total. Semua data pemain sudah dihapus.",
        tanam_success: (name, id, progress, kg, value) => `🌱 Kamu menanam ${name} di kebun (ID: ${id})\n⏳ Progress: ${progress}\n⚖️ Berat: ${kg}kg\n💰 Estimasi jual: ${formatCoins(value)} koin`,
        tanam_not_found_seed: "❌ Bibit tidak ditemukan di inventori!",
        tanam_invalid: "⚠️ Gunakan: .tanam (id bibit)",
        weight_label: "⚖️ Berat",
        value_label: "💰 Estimasi",
        type_label: "Tipe",
        coins_label: "Koin",
        coins_text: (username, coins) => `💰 ${username}, kamu memiliki ${coins} koin.`,
        seconds_left: "detik tersisa",
        transfer_format: "⚠️ Format: .transfer <username> <jumlah>",
        transfer_user_not_found: "❌ User tidak ditemukan.",
        transfer_invalid_amount: "⚠️ Jumlah tidak valid.",
        transfer_not_enough: "❌ Koin kamu tidak cukup.",
        transfer_self: "⚠️ Kamu tidak bisa transfer ke dirimu sendiri.",
        transfer_success: (amount, target, balance) => 
        `✅ Berhasil transfer ${formatCoins(amount)} koin ke ${target}.\nSaldo kamu sekarang: ${balance} koin.`,
        transfer_received: (amount, sender, balance) => 
        `📥 Kamu menerima ${formatCoins(amount)} koin dari ${sender}. Total saldo: ${formatCoins(balance)} koin.`,
        leaderboard_level_title: "🏆 Top Pemain Berdasarkan Level",
    leaderboard_level_entry: (rank, name, level) => `${rank}. ${name} — Level ${level}`,
    leaderboard_coins_title: "💰 Top Pemain Berdasarkan Koin",
    leaderboard_coins_entry: (rank, name, coins) => `${rank}. ${name} — ${formatCoins(coins)} koin`,
    leaderboard_empty: "❌ Belum ada pemain di database.",
        no_garden_slot: (slots) => `❌ Slot kebunmu penuh! Maksimal ${slots} slot. Upgrade dengan .tambahslot`,
        invalid_slot_amount: "❌ Jumlah slot hanya bisa 1, 3, 5, atau 10!",
    slots_remaining_coins: (need, have) => 
      `❌ Koin tidak cukup!\n💰 Butuh: ${need}\n🪙 Kamu punya: ${have}`,
    upgrade_slot_success_multi: (amount, newSlots, cost, coins) =>
      `✅ Berhasil menambah ${amount} slot kebun!\n🌱 Total slot sekarang: ${newSlots}\n💰 Biaya: ${cost}\n🪙 Sisa koin: ${coins}`,
            player_info: (username, id, coins, slots) =>
            `👤 Pemain: ${username}\n🆔 ID: ${id}\n💰 Koin: ${coins}\n🌱 Slot Kebun: ${slots}`,
        player_not_found: "❌ Pemain tidak ditemukan.",
        player_usage: "⚠️ Format salah. Gunakan: .player <username/id>",
        user_not_found: "⚠️ Pengguna tidak ditemukan.",
    format_error: "⚠️ Format salah, coba periksa kembali.",
    multiple_users_found: "⚠️ Ditemukan beberapa pengguna dengan nama tersebut:\n",
    friend_add_usage: "⚠️ Masukkan ID atau username untuk menambah teman.",
    delfriend_usage: "⚠️ Masukkan ID atau username teman yang ingin dihapus.",
    friend_not_found: "⚠️ Teman tidak ditemukan.",
    friend_self: "❌ Kamu tidak bisa menambahkan dirimu sendiri.",
    friend_already: (name) => `✅ ${name} sudah ada di daftar temanmu.`,
    friend_already_request: "📩 Kamu sudah mengirim permintaan ke user ini.",
    friend_request_sent: (name) => `📩 Permintaan pertemanan terkirim ke ${name}.`,
    friend_request_received: (name) => `📥 Kamu menerima permintaan pertemanan dari ${name}. Gunakan .f-accept atau .f-decline.`,
    friend_request_not_found: "⚠️ Tidak ada permintaan pertemanan dari user ini.",
    friend_accept_success: (name) => `✅ Kamu sekarang berteman dengan ${name}!`,
    friend_decline_success: (name) => `🗑️ Permintaan pertemanan dari ${name} ditolak.`,
    not_friend: "❌ Pemain ini bukan temanmu.",
    delfriend_success: (name) => `🗑️ ${name} telah dihapus dari daftar temanmu.`,
    no_friends: "👥 Kamu belum punya teman.",
    listfriend_title: "👥 Daftar Temanmu:\n\n",
    listfriend_entry: (username, id, coins) =>
      `👤 ${username} (ID: ${id})\n💰 ${formatCoins(coins)} koin\n\n`,
      no_pending_requests: "📭 Tidak ada permintaan pertemanan yang menunggu.",
    pending_requests_title: "📥 Permintaan Pertemanan yang Masuk:\n\n",
    pending_requests_entry: (username, id, coins) =>
      `👤 ${username} (ID: ${id})\n💰 ${formatCoins(coins)} koin\n\n`,
      friend_accept_notice: (name) => `✅ ${name} menerima permintaan pertemananmu!`,
      friend_decline_notice: (name) => `❌ ${name} menolak permintaan pertemananmu.`,
      faccept_usage: "⚠️ Format: .f-accept [username/id]",
      fdecline_usage: "⚠️ Format: .f-decline [username/id]",
      resetme_confirm: "⚠️ Apakah kamu yakin ingin mereset akunmu? Ketik `.resetme yes` untuk konfirmasi.",
      resetme_success: "✅ Akunmu berhasil direset! Awal baru 🌱",
      resetme_cancelled: "❌ Reset dibatalkan.",
      profile_title: "Profil",
      collect_invalid: "⚠️ Gunakan: .collect (ID tanaman)",
      cannot_buy_mutation: (item) => `⚠️ ${item} adalah buah mutation/legendary dan tidak bisa dibeli di toko!`,
      not_admin: "❌ Kamu bukan admin!",
  addcoins_usage: "❌ Format: .addcoins username jumlah",
  addcoins_not_found: "❌ Player tidak ditemukan.",
  addcoins_success: (target, amount) => `✅ Berhasil menambahkan ${formatCoins(amount)} koin ke ${target}`,
  
  additems_usage: "❌ Format: .additems username nama_item jumlah",
  additems_not_found: "❌ Player tidak ditemukan.",
  additems_invalid: "❌ Item tidak tersedia.",
  additems_success: (target, item, qty) => `✅ Berhasil memberi ${qty}x ${item} ke ${target}`,
  maintenance_on: "⚠️ Bot sedang dalam mode pemeliharaan. Silakan coba lagi nanti.",
  maintenance_toggled: (status) => `✅ Mode pemeliharaan sekarang: ${status ? "ON" : "OFF"}`,
  garden_empty_with_seed: (count) => 
  `🌱 Kebunmu kosong tapi kamu punya ${count} bibit di inventory.\n` +
  `Gunakan perintah: .plant <id> untuk menanam.`,
  collect_all_success: (list) => `🌾 Semua tanaman berhasil dipanen:\n${list}`,
    collect_none_ready: "❌ Tidak ada tanaman yang siap dipanen.",
    buy_success_multi: (item, qty, cost, ids, coinsLeft) => 
      `🛒 Kamu membeli *${qty}* bibit ${item} seharga ${cost}.\n📦 ID: ${ids}\n💰 Sisa koin: ${coinsLeft}`,
      tanam_all_need_name: "❌ Kalau mau tanam semua, ketik: .plant all [nama_tanaman].",
    tanam_all_success: (name, count) =>
      `🌱 Berhasil menanam ${count} biji ${name} di kebunmu!`,
    tanam_all_none: (name) =>
      `❌ Kamu tidak punya biji ${name} di tasmu.`,
      mutate_success: (name, id) => `🎉 Wah! Tanamanmu bermutasi menjadi *${name}*!\n(ID: ${id})`,
      delitems_usage: "❌ Format salah. Gunakan: .delitems [username] [item] [jumlah]",
delitems_not_found: "❌ User tidak ditemukan.",
delitems_invalid: "❌ Item tidak valid.",
delitems_success: (username, item, qty) => `🗑️ Berhasil menghapus ${qty} *${item}* dari inventori ${username}.`,
delitems_none: (username, item) => `⚠️ Tidak ada *${item}* di inventori ${username}.`,

delcoins_usage: "❌ Format salah. Gunakan: .delcoins [username] [jumlah]",
delcoins_not_found: "❌ User tidak ditemukan.",
delcoins_success: (username, amount, remaining) => 
    `💰 Berhasil mengurangi ${amount} koin dari ${username}. Sisa saldo: ${remaining} koin.`,
    setcoins_usage: "⚠️ Format: .setcoins <username> <jumlah>",
        setcoins_invalid: "❌ Jumlah koin tidak valid.",
        setcoins_notfound: "❌ User tidak ditemukan.",
        setcoins_success: (username, amount) => `✅ Koin ${username} berhasil diatur menjadi ${formatCoins(amount)}.`,
        level_up: (level, rewards) => 
      `⭐ Naik level! Kamu sekarang level ${level}\n🎁 Hadiah: ${rewards.join(", ")}`,
      setlevel_usage: "⚠️ Gunakan: .setlevel <username> <level>",
    setlevel_success: (username, level) => 
      `✅ Level pemain *${username}* berhasil diatur ke level ${level}.`,
    setlevel_not_found: (username) =>
      `❌ Pemain dengan username *${username}* tidak ditemukan.`,
      refreshplayer_start: "🔄 Sedang me-refresh semua data player...",
    refreshplayer_done: "✅ Semua data player berhasil diperbarui.",
    open_usage: "⚠️ Gunakan: .open <item> [jumlah]",
open_not_enough: (box) => `❌ Kamu tidak punya cukup ${box}!`,
open_invalid: "❌ Gunakan: .open <nama_box> <jumlah>",
mysterybox_coins: (coins) => `💰 Kamu mendapatkan ${formatCoins(coins)} koin!`,
mysterybox_seed: (seed) => `🌱 Kamu mendapatkan 1 bibit ${capitalize(seed)}!`,
quest_no_active: "❌ Kamu tidak punya quest aktif.",
quest_completed: "✅ Quest selesai! Klaim hadiahmu.",
quest_not_done: "❌ Quest belum selesai.",
quest_already_claimed: "❌ Kamu sudah klaim hadiah quest ini.",
quest_claim_success: "🎁 Kamu mendapatkan 1 Mystery Box!",
quest_next_in: (minutes) =>
      `⏳ Quest berikutnya tersedia dalam ${minutes} menit.`,
quest_progress: (text, progress, target) => 
    `🎯 Quest: ${text}\nProgress: ${progress}/${target}`,
quest_timeleft: (minutes) => 
    `⏳ Sisa waktu: ${minutes} menit.`,
    no_args: (usage) => `⚠️ Ketik: .${usage}`,
    equip_success: (name, rarity) => `✅ Pet ${name} (${rarity}) sekarang aktif!`,
    equip_already: "⚠️ Pet ini sudah aktif.",
    equip_not_found: "❌ Pet tidak ditemukan!",
    unequip_success: (name) => `❎ Pet ${name} sudah dilepas.`,
    unequip_none: "⚠️ Kamu tidak punya pet yang aktif.",
    buyegg_usage: "⚠️ Ketik .buyegg <common|uncommon|rare|epic|legendary> [jumlah]\nContoh: .buyegg common 5",
  buyegg_invalid: "❌ Jenis telur tidak tersedia.\nPilih: common, rare, epic",
  buyegg_invalid_qty: "❌ Jumlah harus lebih dari 0!",
  buyegg_not_enough: (total, type, qty) => `❌ Koin kamu kurang! Harga ${qty} ${type} egg: ${total} 💰`,
  buyegg_success: (qty, type, coins) => `🥚 Kamu membeli ${qty} ${type} Egg!\n💰 Sisa coins: ${coins}`,
  hatch_usage: "⚠️ Ketik .hatch <id|all|all <rarity>>\nContoh: .hatch all epic",
  hatch_not_found: "❌ Telur tidak ditemukan di inventory.",
  hatch_none: "⚠️ Tidak ada telur yang bisa dierami.",
  hatch_start: (eggName, hatchId) => `🥚 ${eggName} sedang dierami (ID Hatch: ${hatchId})`,
  collectegg_usage: "⚡ Gunakan: .collectegg all | .collectegg <id> | .collectegg all epic",
  collectegg_none: "🥚 Kamu tidak punya telur yang sedang ditetaskan.",
  collectegg_no_ready: "⏳ Tidak ada telur yang siap dikoleksi.",
  collectegg_success: (list) => "🎉 Telur yang menetas:\n" + list.join("\n"),
  viewegg_none: "🥚 Kamu tidak punya telur yang sedang menetas.",
  viewegg_header: "🥚 Telur dalam proses penetasan:",
  viewegg_ready: (id) => `✅ Selesai! Ketik .collectegg ${id} untuk mengambil petmu.`,
  viewegg_timeleft: (m, s) => `⏳ Sisa waktu: ${m}m ${s}s`,
  feed_not_registered: "❌ Kamu belum terdaftar.",
    feed_format: "⚠️ Format: .feed [idPet] [makanan]",
    feed_pet_not_found: "❌ Pet tidak ditemukan.",
    feed_invalid_food: "❌ Makanan tidak valid.",
    feed_no_food: (foodName) => `❌ Kamu tidak punya ${foodName}.`,
    feed_success: (petName, foodName, exp) =>
      `🍖 ${petName} makan ${foodName} dan mendapat +${exp} EXP!`,
    feed_levelup: (petName, levelUps, level) =>
      `🎉 ${petName} naik ${levelUps} level! (Sekarang Lv.${level})`,

    rename_pet_not_found: "❌ Pet tidak ditemukan.",
    rename_no_name: "❌ Masukkan nama baru.",
    rename_pet_success: (newName) => `✏️ Nama pet diubah menjadi ${newName}`,
        eggShopTitle: "🥚 Shop Telur:",
    noPet: "❌ Kamu belum punya pet. Coba beli/claim nanti.",
    myPetTitle: "🐾 Daftar Pet-mu:",
    petEffects: "✨ Efek:",
    effectGrowSpeed: "Tanaman tumbuh {val}% lebih cepat",
    effectDoubleCoins: "{val}% peluang 2x coins",
    effectDoubleExp: "{val}% peluang 2x exp",
    effectBonusKg: "Bonus berat panen +{val}%",
    effectDuplicatePlant: "{val}% peluang duplicate tanaman",
    active: "Aktif",
    inactive: "Tidak aktif",
    removePetUsage: "⚠️ Format: .removepet [idPet] / .removepet all",
    removePetOne: "🗑️ Pet {name} (ID:{id}) berhasil dihapus.",
    removePetAll: "🗑️ {removed} pet berhasil dihapus. Pet yang equip tidak ikut terhapus.",
    removePetEquipped: "❌ Tidak bisa menghapus pet yang sedang equip.",
    petNotFound: "❌ Pet tidak ditemukan.",
    shopfood_header: "🍴 Daftar Makanan di Shop:",
    buyfood_format: "⚠️ Format: .buyfood [namaMakanan] [jumlah]",
    buyfood_notfound: "❌ Makanan tidak ada di shop.",
    buyfood_invalid: "❌ Jumlah tidak valid.",
    buyfood_notenough: "❌ Koinmu tidak cukup.",
    buyfood_success: (qty, name, price, coins) => 
      `🍴 Kamu membeli ${qty}x ${name} seharga ${price.toLocaleString()} coins!\n💰 Sisa koin: ${coins.toLocaleString()}`,
          listpet_header: "📜 Daftar Semua Pet:\n\n",
    listpet_effects: "✨ Efek:",
    listpet_grow_speed: (val) => `🌱 Tanaman tumbuh ${val}% lebih cepat`,
    listpet_double_coins: (val) => `💰 ${val}% peluang 2x coins`,
    listpet_double_exp: (val) => `⭐ ${val}% peluang 2x exp`,
    listpet_bonus_kg: (val) => `⚖️ Bonus berat panen +${val}%`,
    listpet_duplicate_plant: (val) => `🌿 ${val}% peluang duplicate tanaman`,
    max_pet: (max) => `❌ Kamu sudah mencapai batas maksimal peliharaan (${max}).`,
    max_hatch: (max) => `❌ Batas menetas telur sudah penuh (${max}).`,
    max_inventory: (max) => `❌ Inventory kamu sudah penuh! (Max ${max})`,
    max_garden: (max) => `🚫 Kamu tidak bisa menanam lagi, kebunmu sudah penuh! Maksimal ${max} slot. Coba upgrade dengan .tambahslot`,
    feed_max_level: (name, maxLevel) => `🔥 ${name} sudah mencapai level maksimum (${maxLevel})!`,
    needUsername: "Masukkan username!",
    playerNotFound: "❌ Player tidak ditemukan!",
    verifiedAdded: (username) => `✅ Player *${username}* sekarang sudah diverifikasi!`,
    verifiedRemoved: (username) => `🗑️ Verified untuk *${username}* sudah dicabut!`,
    deleteitem_usage: "❌ Gunakan: .deleteitem (id) / .deleteitem all / .deleteitem allname [nama]",
deleteitem_all: "✅ Semua item dalam inventory sudah dihapus.",
deleteitem_allname_usage: "❌ Gunakan: .deleteitem allname [nama item]",
deleteitem_allname_success: (name) => `✅ Semua item bernama '${name}' berhasil dihapus.`,
deleteitem_not_found: (name) => `❌ Tidak ada item bernama '${name}' di inventory.`,
deleteitem_success: (id) => `✅ Item dengan ID '${id}' berhasil dihapus.`,
deleteitem_invalid_id: (id) => `❌ Tidak ditemukan item dengan ID '${id}'.`,
out_of_stock: (name) => `❌ Stok ${name} sudah habis, tunggu sampai toko refresh.`,
not_enough_stock: (name, stock) => 
  `❌ Stok ${name} tidak cukup. Tersisa hanya ${stock} di toko.`,
    },
    en: {
        menu: `🌻 *Grow A Garden ${config.version}*\n
🌀 Player:
.buy (plant)
.garden
.shop
.collect (ID)
.sell (ID)
.sell all
.inventory
.deleteitem
.plant (ID)
.upgradeslot
.mutations
.open
.quest
.claim

⚙️ Settings:
.rename (new name)
.language (id/en)
.resetme

🛠️ Admin:
.resetall
.resetallpet
.resetinventory
.maintenance
.addcoins
.additems
.addverified
.delcoins
.delitems
.delverified
.setlevel
.setcoins
.refreshplayer
.refreshglobal
.database

💰 Finance & Trading:
.coins
.transfer
.leaderboard

🐾 Pet:
.viewegg
.buyegg
.removepet
.shopegg
.mypet
.feed
.equip
.unequip
.hatch
.collectegg
.shopfood
.buyfood

👥 Friend:
.addfriend [username/ID]
.delfriend [username/ID]
.listfriend
.player [username/ID]
.requestfriends
.f-accept
.f-decline

ℹ️ Others:
.menu
.me
.id
`,
        buy_success: (item, price, id, coins) => `✅ You bought *${item}* for ${price} coins!\n🌱 Seed ID: ${id}\n💰 Remaining coins: ${coins}`,
        shop_list: "🛒 Available plants in the shop:\n",
        shop_item: (name, price, time, stock) => 
  `🌱 ${name}\n 💰 ${price}\n ⏳ ${time}m\n 📦 Stock: ${stock}\n\n`,
        shop_empty: "❌ No plants available in the shop right now. Wait for the next refresh.",
        shop_refresh_in: (minutes) => `🔄 Shop will refresh in ${minutes} minutes.`,
        not_found_item: "❌ Plant not found in the shop.",
        insufficient_coins: (item, price) => `❌ You don't have enough money! The price of ${item} is ${price} coins.`,
        inventory_empty: "Inventory is empty, buy seeds from .buy or harvest plants!",
        inventory_title: (username) => `📦 Inventory ${username}\n\n`,
        garden_empty: "🌻 Your garden is empty, buy seeds from .buy",
        garden_title: (username) => `🌻 ${username}'s Garden\n\n`,
        garden_info: (status, id) => {
  let mutationMark = status.mutated ? " 🌟" : "";
  return `🌱 ${status.name} (ID: ${id}) ${status.readyEmoji}${mutationMark}
⏳ Growth: ${status.progress}
⚖️ Weight: ${status.kg} kg
💰 Estimated Value: ${formatCoins(status.totalValue)} coins\n\n`;
},
        sell_success_all: (totalCoin, coins) => `✅ You sold all harvested plants!\n💰 +${totalCoin} coins\n💰 Total coins: ${coins}`,
        sell_success: (plant, id, earned, coins) => `✅ You sold ${plant} (ID: ${id})\n💰 +${earned} coins\n💰 Total coins: ${coins}`,
        sell_not_found: "❌ Harvested plant not found in your inventory!",
        collect_success: (name, id, kg, value) => `✅ You harvested ${name} (ID: ${id})\n⚖️ Weight: ${kg}kg\n💰 Estimated sell: ${value} coins`,
        collect_not_ready: (name, id, progress) => `⚠️ The ${name} (ID: ${id}) plant is not fully grown yet! ⏳ Progress: ${progress}`,
        collect_not_found: (id) => `❌ Plant with ID ${id} not found in your garden!`,
        lang_success: "✅ Language successfully changed to English.",
        lang_invalid: "⚠️ Invalid language. Use 'id' for Indonesian or 'en' for English.",
        rename_invalid: "❌ New name cannot be empty.",
        rename_invalid_length: "❌ Name must be between 3–20 characters.",
        rename_invalid_symbol: "❌ Name can only contain letters, numbers, and _ (underscore).",
        rename_taken: "❌ This name is already taken.",
        rename_success: (oldName, newName) =>
      `✅ Successfully renamed from *${oldName}* to *${newName}*!`,
        not_admin: "❌ You are not an admin, you can't use this command.",
        reset_success: "✅ Database has been completely reset. All player data has been deleted.",
        tanam_success: (name, id, progress, kg, value) => `🌱 You planted ${name} in the garden (ID: ${id})\n⏳ Progress: ${progress}\n⚖️ Weight: ${kg}kg\n💰 Estimated sell: ${formatCoins(value)} coins`,
        tanam_not_found_seed: "❌ Seed not found in inventory!",
        tanam_invalid: "⚠️ Use: .plant (seed ID)",
        weight_label: "⚖️ Weight",
        value_label: "💰 Estimated",
        type_label: "Type",
        coins_label: "Coins",
        coins_text: (username, coins) => `💰 ${username}, you have ${coins} coins.`,
        seconds_left: "seconds left",
        transfer_format: "⚠️ Format: .transfer <username> <amount>",
        transfer_user_not_found: "❌ User not found.",
        transfer_invalid_amount: "⚠️ Invalid amount.",
        transfer_not_enough: "❌ You don't have enough coins.",
        transfer_self: "⚠️ You cannot transfer to yourself.",
        transfer_success: (amount, target, balance) => 
        `✅ Successfully transferred ${formatCoins(amount)} coins to ${target}.\nYour current balance: ${balance} coins.`,        transfer_received: (amount, sender, balance) => 
        `📥 You received ${formatCoins(amount)} coins from ${sender}. Total balance: ${formatCoins(balance)} coins.`,
        leaderboard_level_title: "🏆 Top Players by Level",
    leaderboard_level_entry: (rank, name, level) => `${rank}. ${name} — Level ${level}`,
    leaderboard_coins_title: "💰 Top Players by Coins",
    leaderboard_coins_entry: (rank, name, coins) => `${rank}. ${name} — ${formatCoins(coins)} coins`,
    leaderboard_empty: "❌ No players in the database yet.",
        no_garden_slot: (slots) => `❌ Your garden is full! Max ${slots} slots. Upgrade with .upgradeslot`,
        invalid_slot_amount: "❌ Slot amount can only be 1, 3, 5, or 10!",
    slots_remaining_coins: (need, have) => 
      `❌ Not enough coins!\n💰 Needed: ${need}\n🪙 You have: ${have}`,
    upgrade_slot_success_multi: (amount, newSlots, cost, coins) =>
      `✅ Successfully added ${amount} garden slots!\n🌱 Total slots now: ${newSlots}\n💰 Cost: ${cost}\n🪙 Remaining coins: ${coins}`,
            player_info: (username, id, coins, slots) =>
            `👤 Player: ${username}\n🆔 ID: ${id}\n💰 Coins: ${formatCoins(coins)}\n🌱 Garden Slots: ${slots}`,
        player_not_found: "❌ Player not found.",
        player_usage: "⚠️ Wrong format. Use: .player <username/id>",
        user_not_found: "⚠️ User not found.",
    format_error: "⚠️ Wrong format, please check again.",
    multiple_users_found: "⚠️ Found multiple users with that name:\n",
    friend_add_usage: "⚠️ Enter ID or username to add a friend.",
    delfriend_usage: "⚠️ Enter ID or username of the friend you want to remove.",
    friend_not_found: "⚠️ Friend not found.",
    friend_self: "❌ You cannot add yourself.",
    friend_already: (name) => `✅ ${name} is already in your friends list.`,
    friend_already_request: "📩 You already sent a request to this user.",
    friend_request_sent: (name) => `📩 Friend request sent to ${name}.`,
    friend_request_received: (name) => `📥 You received a friend request from ${name}. Use .f-accept or .f-decline.`,
    friend_request_not_found: "⚠️ No friend request found from this user.",
    friend_accept_success: (name) => `✅ You are now friends with ${name}!`,
    friend_decline_success: (name) => `🗑️ Friend request from ${name} has been declined.`,
    not_friend: "❌ This player is not your friend.",
    delfriend_success: (name) => `🗑️ ${name} has been removed from your friends list.`,
    no_friends: "👥 You don't have any friends yet.",
    listfriend_title: "👥 Your Friends:\n\n",
    listfriend_entry: (username, id, coins) =>
      `👤 ${username} (ID: ${id})\n💰 ${formatCoins(coins)} coins\n\n`,
      no_pending_requests: "📭 You have no pending friend requests.",
      pending_requests_title: "📥 Incoming Friend Requests:\n\n",
      pending_requests_entry: (username, id, coins) =>
      `👤 ${username} (ID: ${id})\n💰 ${coins} coins\n\n`,
      friend_accept_notice: (name) => `✅ ${name} accepted your friend request!`,
      friend_decline_notice: (name) => `❌ ${name} declined your friend request.`,
      faccept_usage: "⚠️ Usage: .f-accept [username/id]",
      fdecline_usage: "⚠️ Usage: .f-decline [username/id]",
      resetme_confirm: "⚠️ Are you sure you want to reset your account? Type `.resetme yes` to confirm.",
      resetme_success: "✅ Your account has been reset! Fresh start 🌱",
      resetme_cancelled: "❌ Reset cancelled.",
      profile_title: "Profile",
      collect_invalid: "⚠️ Use: .collect (plant ID)",
      cannot_buy_mutation: (item) => `⚠️ ${item} is a mutation/legendary fruit and cannot be purchased in the shop!`,
      not_admin: "❌ You are not an admin!",
  addcoins_usage: "❌ Usage: .addcoins username amount",
  addcoins_not_found: "❌ Player not found.",
  addcoins_success: (target, amount) => `✅ Successfully added ${amount} coins to ${target}`,

  additems_usage: "❌ Usage: .additems username item_name amount",
  additems_not_found: "❌ Player not found.",
  additems_invalid: "❌ Item not available.",
  additems_success: (target, item, qty) => `✅ Successfully gave ${qty}x ${item} to ${target}`,
  maintenance_on: "⚠️ The bot is under maintenance. Please try again later.",
  maintenance_toggled: (status) => `✅ Maintenance mode is now: ${status ? "ON" : "OFF"}`,
  garden_empty_with_seed: (count) => 
  `🌱 Your garden is empty but you have ${count} seeds in your inventory.\n` +
  `Use command: .plant <id> to start planting.`,
  collect_all_success: (list) => `🌾 All plants harvested:\n${list}`,
    collect_none_ready: "❌ No plants are ready to harvest.",
    buy_success_multi: (item, qty, cost, ids, coinsLeft) => 
      `🛒 You bought *${qty}* ${item} seeds for ${cost}.\n📦 IDs: ${ids}\n💰 Remaining coins: ${coinsLeft}`,
      tanam_all_need_name: "❌ To plant all, type: .plant all [plant_name].",
    tanam_all_success: (name, count) =>
      `🌱 Successfully planted ${count} ${name} seeds in your garden!`,
    tanam_all_none: (name) =>
      `❌ You don't have any ${name} seeds in your inventory.`,
      mutate_success: (name, id) => `🎉 Wow! Your plant mutated into *${name}*!\n(ID: ${id})`,
      delitems_usage: "❌ Wrong format. Use: .delitems [username] [item] [amount]",
      delitems_not_found: "❌ User not found.",
      delitems_invalid: "❌ Invalid item.",
      delitems_success: (username, item, qty) => `🗑️ Successfully removed ${qty} *${item}* from ${username}'s inventory.`,
      delitems_none: (username, item) => `⚠️ No *${item}* found in ${username}'s inventory.`,
      delcoins_usage: "❌ Wrong format. Use: .delcoins [username] [amount]",
      delcoins_not_found: "❌ User not found.",
      delcoins_success: (username, amount, remaining) => 
    `💰 Removed ${amount} coins from ${username}. Remaining balance: ${remaining} coins.`,
    setcoins_usage: "⚠️ Usage: .setcoins <username> <amount>",
        setcoins_invalid: "❌ Invalid coin amount.",
        setcoins_notfound: "❌ User not found.",
        setcoins_success: (username, amount) => `✅ ${username}'s coins have been set to ${formatCoins(amount)}.`,
        leaderboard_levelcoins_title: "🏆 Top Players by Level & Coins",
        leaderboard_levelcoins_entry: (rank, name, level, coins) => 
        `${rank}. ${name} — ⭐ Lv.${level} | 💰 ${formatCoins(coins)} coins`,
        leaderboard_empty: "❌ No players in the database yet.",
        level_up: (level, rewards) => 
      `⭐ Level up! You are now level ${level}\n🎁 Rewards: ${rewards.join(", ")}`,
      setlevel_usage: "⚠️ Usage: .setlevel <username> <level>",
      setlevel_success: (username, level) => 
      `✅ Player *${username}* level has been set to ${level}.`,
      setlevel_not_found: (username) =>
      `❌ Player with username *${username}* was not found.`,
      refreshplayer_start: "🔄 Refreshing all player data...",
      refreshplayer_done: "✅ All player data has been updated.",
      open_usage: "⚠️ Usage: .open <item> [amount]",
      open_not_enough: (box) => `❌ You don’t have enough ${box}!`,
      open_invalid: "❌ Usage: .open <box_name> <amount>",
      mysterybox_coins: (coins) => `💰 You received ${formatCoins(coins)} coins!`,
      mysterybox_seed: (seed) => `🌱 You received 1 ${capitalize(seed)} seed!`,
      quest_no_active: "❌ You don't have an active quest.",
      quest_completed: "✅ Quest completed! Claim your reward.",
      quest_not_done: "❌ Quest not finished yet.",
      quest_already_claimed: "❌ You already claimed this quest reward.",
      quest_claim_success: "🎁 You received 1 Mystery Box!",
      quest_next_in: (minutes) =>
      `⏳ Next quest available in ${minutes} minutes.`,
      quest_progress: (text, progress, target) => 
    `🎯 Quest: ${text}\nProgress: ${progress}/${target}`,
    quest_timeleft: (minutes) => 
    `⏳ Time left: ${minutes} minutes.`,
    no_args: (usage) => `⚠️ Type: .${usage}`,
    equip_success: (name, rarity) => `✅ Pet ${name} (${rarity}) is now equipped!`,
    equip_already: "⚠️ This pet is already active.",
    equip_not_found: "❌ Pet not found!",
    unequip_success: (name) => `❎ Pet ${name} has been unequipped.`,
    unequip_none: "⚠️ You don't have any active pet.",
    buyegg_usage: "⚠️ Type .buyegg <common|uncommon|rare|epic|legendary> [amount]\nExample: .buyegg common 5",
  buyegg_invalid: "❌ Egg type not available.\nChoose: common, rare, epic",
  buyegg_invalid_qty: "❌ Amount must be greater than 0!",
  buyegg_not_enough: (total, type, qty) => `❌ Not enough coins! Price for ${qty} ${type} egg(s): ${total} 💰`,
  buyegg_success: (qty, type, coins) => `🥚 You bought ${qty} ${type} Egg(s)!\n💰 Remaining coins: ${coins}`,

  hatch_usage: "⚠️ Type .hatch <id|all|all <rarity>>\nExample: .hatch all epic",
  hatch_not_found: "❌ Egg not found in inventory.",
  hatch_none: "⚠️ No eggs available for hatching.",
  hatch_start: (eggName, hatchId) => `🥚 ${eggName} is now incubating (Hatch ID: ${hatchId})`,
  collectegg_usage: "⚡ Usage: .collectegg all | .collectegg <id> | .collectegg all epic",
  collectegg_none: "🥚 You have no eggs incubating.",
  collectegg_no_ready: "⏳ No eggs are ready to be collected.",
  collectegg_success: (list) => "🎉 Eggs hatched:\n" + list.join("\n"),
  viewegg_none: "🥚 You have no eggs incubating.",
  viewegg_header: "🥚 Eggs currently incubating:",
  viewegg_ready: (id) => `✅ Finished! Type .collectegg ${id} to claim your pet.`,
  viewegg_timeleft: (m, s) => `⏳ Time left: ${m}m ${s}s`,
    feed_not_registered: "❌ You are not registered.",
    feed_format: "⚠️ Format: .feed [idPet] [food]",
    feed_pet_not_found: "❌ Pet not found.",
    feed_invalid_food: "❌ Invalid food.",
    feed_no_food: (foodName) => `❌ You don't have any ${foodName}.`,
    feed_success: (petName, foodName, exp) =>
      `🍖 ${petName} ate ${foodName} and gained +${exp} EXP!`,
    feed_levelup: (petName, levelUps, level) =>
      `🎉 ${petName} leveled up ${levelUps} times! (Now Lv.${level})`,

    rename_pet_not_found: "❌ Pet not found.",
    rename_no_name: "❌ Please enter a new name.",
    rename_pet_success: (newName) => `✏️ Pet name changed to ${newName}`,
    eggShopTitle: "🥚 Egg Shop:",
    noPet: "❌ You don't have any pets yet. Try buying/claiming one later.",
    myPetTitle: "🐾 Your Pets:",
    petEffects: "✨ Effects:",
    effectGrowSpeed: "Plants grow {val}% faster",
    effectDoubleCoins: "{val}% chance to get 2x coins",
    effectDoubleExp: "{val}% chance to get 2x exp",
    effectBonusKg: "Harvest weight bonus +{val}%",
    effectDuplicatePlant: "{val}% chance to duplicate plant",
    active: "Active",
    inactive: "Inactive",
    removePetUsage: "⚠️ Format: .removepet [idPet] / .removepet all",
    removePetOne: "🗑️ Pet {name} (ID:{id}) has been removed.",
    removePetAll: "🗑️ {removed} pets removed. Equipped pets were not deleted.",
    removePetEquipped: "❌ You can't remove an equipped pet.",
    petNotFound: "❌ Pet not found.",
    shopfood_header: "🍴 Food Shop List:",
    buyfood_format: "⚠️ Format: .buyfood [foodName] [amount]",
    buyfood_notfound: "❌ Food not found in shop.",
    buyfood_invalid: "❌ Invalid amount.",
    buyfood_notenough: "❌ You don’t have enough coins.",
    buyfood_success: (qty, name, price, coins) => 
      `🍴 You bought ${qty}x ${name} for ${price.toLocaleString()} coins!\n💰 Remaining coins: ${coins.toLocaleString()}`,
          listpet_header: "📜 All Pets:\n\n",
    listpet_effects: "✨ Effects:",
    listpet_grow_speed: (val) => `🌱 Plants grow ${val}% faster`,
    listpet_double_coins: (val) => `💰 ${val}% chance to earn 2x coins`,
    listpet_double_exp: (val) => `⭐ ${val}% chance to earn 2x exp`,
    listpet_bonus_kg: (val) => `⚖️ Harvest weight bonus +${val}%`,
    listpet_duplicate_plant: (val) => `🌿 ${val}% chance to duplicate plant`,
        max_pet: (max) => `❌ You have reached the maximum number of pets (${max}).`,
    max_hatch: (max) => `❌ Hatch limit reached! Maximum is ${max}.`,
    max_inventory: (max) => `❌ Your inventory is full! (Max ${max})`,
    max_garden: (max) => `🚫 You can’t plant more, your garden is full! Maximum ${max} slots. Try upgrading with .addslot`,
    feed_max_level: (name, maxLevel) => `🔥 ${name} has reached the maximum level (${maxLevel})!`,
    needUsername: "Please enter a username!",
    playerNotFound: "❌ Player not found!",
    verifiedAdded: (username) => `✅ Player *${username}* is now verified!`,
    verifiedRemoved: (username) => `🗑️ Verification for *${username}* has been removed!`,
    deleteitem_usage: "❌ Usage: .deleteitem (id) / .deleteitem all / .deleteitem allname [name]",
deleteitem_all: "✅ All items in your inventory have been deleted.",
deleteitem_allname_usage: "❌ Usage: .deleteitem allname [item name]",
deleteitem_allname_success: (name) => `✅ All items named '${name}' have been deleted.`,
deleteitem_not_found: (name) => `❌ No item named '${name}' found in your inventory.`,
deleteitem_success: (id) => `✅ Item with ID '${id}' has been deleted.`,
deleteitem_invalid_id: (id) => `❌ No item found with ID '${id}'.`,
out_of_stock: (name) => `❌ ${name} is out of stock, please wait for the shop to refresh.`,
not_enough_stock: (name, stock) => 
  `❌ Not enough stock for ${name}. Only ${stock} left in the shop.`,
    }
};

function formatKg(kg) {
    return Number.isInteger(kg) ? kg + " kg" : kg.toFixed(2) + " kg";
}

process.on("exit", () => {
    saveDB();
    console.log("[EXIT]: Database akan save secara otomatis");
});

process.on("SIGINT", () => {
    saveDB();
    console.log("[SIGINT]: Database akan save secara otomatis");
    process.exit();
});

process.on("SIGTERM", () => {
    saveDB();
    console.log("[SIGTERM]: Database akan save secara otomatis");
    process.exit();
});

process.on("uncaughtException", (err) => {
    console.error("❌ Uncaught Exception:", err);
    saveDB();
    console.log("[uncaughtException]: Database akan save secara otomatis");
    process.exit(1);
});

function generateId() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function similarity(a, b) {
    let longer = a.length > b.length ? a : b;
    let shorter = a.length > b.length ? b : a;
    let longerLength = longer.length;
    if (longerLength === 0) return 1.0;
    return (longerLength - editDistance(longer, shorter)) / parseFloat(longerLength);
}

function editDistance(a, b) {
    a = a.toLowerCase();
    b = b.toLowerCase();

    let costs = new Array();
    for (let i = 0; i <= a.length; i++) {
        let lastValue = i;
        for (let j = 0; j <= b.length; j++) {
            if (i === 0) costs[j] = j;
            else {
                if (j > 0) {
                    let newValue = costs[j - 1];
                    if (a.charAt(i - 1) !== b.charAt(j - 1))
                        newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
                    costs[j - 1] = lastValue;
                    lastValue = newValue;
                }
            }
        }
        if (i > 0) costs[b.length] = lastValue;
    }
    return costs[b.length];
}

function findUserByIdOrName(query) {
    query = query.toString().toLowerCase();
    return Object.values(gardenDB).find(u =>
        u.id.toString() === query || u.username.toLowerCase() === query
    );
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

const botAdmins = ["201112524216"];

const maintenanceCooldown = {};
if (config.isMaintenance && !isBot && !botAdmins.includes(senderNumber)) {
    let now = Date.now();
    let lastWarn = maintenanceCooldown[senderNumber] || 0;

    if (now - lastWarn >= 1 * 60 * 1000) { 
        reply(languages[user.lang || "id"].maintenance_on);
        maintenanceCooldown[senderNumber] = now;
    }
    return;
}

function addExp(user, amount) {
    if (!user.level) user.level = 1;
    if (!user.exp) user.exp = 0;
    if (!user.expToNext) user.expToNext = 100;
    if (!user.maxLevel) user.maxLevel = 100;

    user.exp += amount;

    let leveledUp = false;
    let rewards = [];

    while (user.exp >= user.expToNext && user.level < user.maxLevel) {
        user.exp -= user.expToNext;
        user.level++;
        leveledUp = true;

        if (user.level < user.maxLevel) {
            user.expToNext = Math.floor(user.expToNext * 1.25);
        } else {
            user.exp = 0;
        }

        let reward = giveLevelReward(user);
        if (reward) rewards.push(reward);
    }

    return { leveledUp, rewards };
}

function giveLevelReward(user) {
    let reward = null;

    switch(user.level) {
        case 2:
            user.coins += 200;
            updateQuestProgress(user, "coins", 200);
            reward = "+200 Coins";
            break;
        case 3:
            user.coins += 500;
            updateQuestProgress(user, "coins", 500);
            reward = "+500 Coins";
            break;
        case 4:
            user.coins += 500;
            updateQuestProgress(user, "coins", 500);
            reward = "+500 Coins";
            break;
        case 5:
            user.coins += 3500;
            updateQuestProgress(user, "coins", 3500);
            reward = "+3500 Coins";
            break;
        case 6:
            user.coins += 3500;
            updateQuestProgress(user, "coins", 
            3500);
            reward = "+3500 Coins";
            break;
        case 7:
            user.coins += 3500;
            updateQuestProgress(user, "coins", 3500);
            reward = "+3500 Coins";
            break;
        case 8:
            user.coins += 3500;
            updateQuestProgress(user, "coins", 3500);
            reward = "+3500 Coins";
            break;
        case 9:
            user.coins += 20000;
            updateQuestProgress(user, "coins", 20000);
            reward = "+20000 Coins";
            break;
        case 10:
            user.coins += 50000;
            updateQuestProgress(user, "coins", 50000);
            reward = "+50000 Coins";
            break;
        default:
            user.coins += 100000;
            updateQuestProgress(user, "coins", 100000);
            reward = "+100000 Coins";
    }

    return reward;
}

function getLevelLeaderboard(limit = 10) {
    return Object.values(gardenDB)
        .sort((a, b) => (b.level || 1) - (a.level || 1))
        .slice(0, limit);
}

function getCoinsLeaderboard(limit = 10) {
    return Object.values(gardenDB)
        .sort((a, b) => (b.coins || 0) - (a.coins || 0))
        .slice(0, limit);
}

const questPool = {
    id: [
        { type: "plant", target: 3, text: "Tanam 3 bibit" },
        { type: "plant", target: 5, text: "Tanam 5 bibit" },
        { type: "plant", target: 10, text: "Tanam 10 bibit" },
        { type: "plant", target: 15, text: "Tanam 15 bibit" },
        { type: "plant", target: 20, text: "Tanam 20 bibit" },
        { type: "plant", target: 30, text: "Tanam 30 bibit" },

        { type: "harvest", target: 2, text: "Panen 2 tanaman" },
        { type: "harvest", target: 5, text: "Panen 5 tanaman" },
        { type: "harvest", target: 8, text: "Panen 8 tanaman" },
        { type: "harvest", target: 12, text: "Panen 12 tanaman" },
        { type: "harvest", target: 20, text: "Panen 20 tanaman" },
        { type: "harvest", target: 30, text: "Panen 30 tanaman" },

        { type: "coins", target: 500, text: "Dapatkan 500 koin" },
        { type: "coins", target: 1000, text: "Dapatkan 1000 koin" },
        { type: "coins", target: 2000, text: "Dapatkan 2000 koin" },
        { type: "coins", target: 5000, text: "Dapatkan 5000 koin" },
        { type: "coins", target: 10000, text: "Dapatkan 10.000 koin" },
        { type: "coins", target: 20000, text: "Dapatkan 20.000 koin" }
    ],

    en: [
        { type: "plant", target: 3, text: "Plant 3 seeds" },
        { type: "plant", target: 5, text: "Plant 5 seeds" },
        { type: "plant", target: 10, text: "Plant 10 seeds" },
        { type: "plant", target: 15, text: "Plant 15 seeds" },
        { type: "plant", target: 20, text: "Plant 20 seeds" },
        { type: "plant", target: 30, text: "Plant 30 seeds" },

        { type: "harvest", target: 2, text: "Harvest 2 plants" },
        { type: "harvest", target: 5, text: "Harvest 5 plants" },
        { type: "harvest", target: 8, text: "Harvest 8 plants" },
        { type: "harvest", target: 12, text: "Harvest 12 plants" },
        { type: "harvest", target: 20, text: "Harvest 20 plants" },
        { type: "harvest", target: 30, text: "Harvest 30 plants" },

        { type: "coins", target: 500, text: "Earn 500 coins" },
        { type: "coins", target: 1000, text: "Earn 1000 coins" },
        { type: "coins", target: 2000, text: "Earn 2000 coins" },
        { type: "coins", target: 5000, text: "Earn 5000 coins" },
        { type: "coins", target: 10000, text: "Earn 10,000 coins" },
        { type: "coins", target: 20000, text: "Earn 20,000 coins" }
    ]
};

function generateRandomQuest(lang = "en") {
    let pool = questPool[lang] || questPool["en"];
    let quest = pool[Math.floor(Math.random() * pool.length)];
    return {
        type: quest.type,
        target: quest.target,
        progress: 0,
        text: quest.text,
        completed: false,
        rewardClaimed: false
    };
}

function updateQuestProgress(user, type, amount = 1) {
    if (!user.activeQuest || user.activeQuest.completed) return;

    if (user.activeQuest.type === type) {
        user.activeQuest.progress += amount;
        if (user.activeQuest.progress >= user.activeQuest.target) {
            user.activeQuest.completed = true;
        }
        saveDB();
    }
}

function checkOrGenerateQuest(user) {
    let now = Date.now();
    if (!user.lastQuestTime || now - user.lastQuestTime >= 30 * 60 * 1000) {
        user.activeQuest = generateRandomQuest(user.lang || "id");
        user.questExpire = now + (30 * 60 * 1000);
        user.lastQuestTime = now;
        saveDB();
    }
}

const shopEggList = {
    common: { 
        price: 10000, 
        chance: { common: 100 }
    },
    uncommon: { 
        price: 50000, 
        chance: { uncommon: 100 }
    },
    rare: { 
        price: 120000, 
        chance: { rare: 100 }
    },
    epic: { 
        price: 2000000, 
        chance: { epic: 100 }
    },
    legendary: { 
        price: 50000000, 
        chance: { legendary: 100 }
    }
};

const petPool = {
  kappa: {
    name: "Kappa",
    rarity: "Common",
    effects: [
      { type: "grow_speed", chance: 2 }
    ]
  },
  spaghettiSloth: {
    name: "Spaghetti Sloth",
    rarity: "Common",
    effects: [
      { type: "double_exp", chance: 3 }
    ]
  },
  moonCat: {
    name: "Moon Cat",
    rarity: "Uncommon",
    effects: [
      { type: "bonus_kg", chance: 5 }
    ]
  },
  bloodHedgehog: {
    name: "Blood Hedgehog",
    rarity: "Uncommon",
    effects: [
      { type: "duplicate_plant", chance: 1 }
    ]
  },
  greenBean: {
    name: "Green Bean",
    rarity: "Uncommon",
    effects: [
      { type: "grow_speed", chance: 5 }
    ]
  },
  butterfly: {
    name: "Butterfly",
    rarity: "Rare",
    effects: [
      { type: "double_exp", chance: 5 }
    ]
  },
  dragonfly: {
    name: "Dragonfly",
    rarity: "Rare",
    effects: [
      { type: "grow_speed", chance: 7 }
    ]
  },
  spinosaurus: {
    name: "Spinosaurus",
    rarity: "Rare",
    effects: [
      { type: "duplicate_plant", chance: 2 }
    ]
  },
  appleGazelle: {
    name: "Apple Gazelle",
    rarity: "Epic",
    effects: [
      { type: "bonus_kg", chance: 10 }
    ]
  },
  frenchFryFerret: {
    name: "French Fry Ferret",
    rarity: "Epic",
    effects: [
      { type: "double_coins", chance: 5 }
    ]
  },
  lobsterThermidor: {
    name: "Lobster Thermidor",
    rarity: "Epic",
    effects: [
      { type: "grow_speed", chance: 10 }
    ]
  },
  raiju: {
    name: "Raiju",
    rarity: "Epic",
    effects: [
      { type: "double_exp", chance: 8 }
    ]
  },
  corruptedKitsune: {
    name: "Corrupted Kitsune",
    rarity: "Legendary",
    effects: [
      { type: "duplicate_plant", chance: 5 },
      { type: "bonus_kg", chance: 5 }
    ]
  },
  tRex: {
    name: "T-Rex",
    rarity: "Legendary",
    effects: [
      { type: "double_coins", chance: 10 }
    ]
  },
  discoBee: {
    name: "Disco Bee",
    rarity: "Legendary",
    effects: [
      { type: "double_exp", chance: 10 },
      { type: "grow_speed", chance: 5 }
    ]
  },
  kitsune: {
    name: "Kitsune",
    rarity: "Legendary",
    effects: [
      { type: "bonus_kg", chance: 15 }
    ]
  },
  goldenGoose: {
    name: "Golden Goose",
    rarity: "Legendary",
    effects: [
      { type: "double_coins", chance: 20 }
    ]
  },
  cockatrice: {
    name: "Cockatrice",
    rarity: "Mythic",
    effects: [
      { type: "duplicate_plant", chance: 10 },
      { type: "grow_speed", chance: 10 }
    ]
  },
    tiger: {
    name: "Tiger",
    rarity: "Epic",
    effects: [{ type: "double_coins", chance: 3 }]
  },
  sushibear: {
    name: "Sushi Bear",
    rarity: "Rare",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  triceratops: {
    name: "Triceratops",
    rarity: "Legendary",
    effects: [{ type: "bonus_kg", chance: 4 }]
  },
  pterodactyl: {
    name: "Pterodactyl",
    rarity: "Epic",
    effects: [{ type: "duplicate_plant", chance: 3 }]
  },
  capybara: {
    name: "Capybara",
    rarity: "Uncommon",
    effects: [{ type: "double_exp", chance: 2 }]
  },
  pancakemole: {
    name: "Pancake Mole",
    rarity: "Rare",
    effects: [{ type: "double_coins", chance: 2 }]
  },
  mole: {
    name: "Mole",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  mimicoctopus: {
    name: "Mimic Octopus",
    rarity: "Epic",
    effects: [{ type: "duplicate_plant", chance: 4 }]
  },
  queenbee: {
    name: "Queen Bee",
    rarity: "Legendary",
    effects: [{ type: "bonus_kg", chance: 5 }]
  },
  griffin: {
    name: "Griffin",
    rarity: "Mythic",
    effects: [{ type: "double_exp", chance: 5 }]
  },
  spacesquirrel: {
    name: "Space Squirrel",
    rarity: "Epic",
    effects: [{ type: "duplicate_plant", chance: 3 }]
  },
  tanchozuru: {
    name: "Tanchozuru",
    rarity: "Uncommon",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  swan: {
    name: "Swan",
    rarity: "Common",
    effects: [{ type: "bonus_kg", chance: 2 }]
  },
  barnowl: {
    name: "Barn Owl",
    rarity: "Rare",
    effects: [{ type: "double_exp", chance: 3 }]
  },
  luminoussprite: {
    name: "Luminous Sprite",
    rarity: "Legendary",
    effects: [{ type: "grow_speed", chance: 5 }]
  },
  spriggan: {
    name: "Spriggan",
    rarity: "Mythic",
    effects: [{ type: "duplicate_plant", chance: 5 }]
  },
  hotdogdaschund: {
    name: "Hotdog Daschund",
    rarity: "Uncommon",
    effects: [{ type: "double_coins", chance: 2 }]
  },
  dairycow: {
    name: "Dairy Cow",
    rarity: "Common",
    effects: [{ type: "bonus_kg", chance: 2 }]
  },
  gorillachef: {
    name: "Gorilla Chef",
    rarity: "Epic",
    effects: [{ type: "double_exp", chance: 3 }]
  },
  moth: {
    name: "Moth",
    rarity: "Uncommon",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  brontosaurus: {
    name: "Brontosaurus",
    rarity: "Legendary",
    effects: [{ type: "bonus_kg", chance: 4 }]
  },
  ostrich: {
    name: "Ostrich",
    rarity: "Rare",
    effects: [{ type: "double_coins", chance: 3 }]
  },
  seal: {
    name: "Seal",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  junkbot: {
    name: "Junkbot",
    rarity: "Uncommon",
    effects: [{ type: "duplicate_plant", chance: 4 }]
  },
  hyacinth_macaw: {
    name: "Hyacinth Macaw",
    rarity: "Rare",
    effects: [{ type: "bonus_kg", chance: 5 }]
  },
  scarlet_macaw: {
    name: "Scarlet Macaw",
    rarity: "Uncommon",
    effects: [{ type: "double_exp", chance: 3 }]
  },
  red_fox: {
    name: "Red Fox",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  phoenix: {
    name: "Phoenix",
    rarity: "Mythic",
    effects: [{ type: "double_coins", chance: 10 }]
  },
  firefly: {
    name: "Firefly",
    rarity: "Rare",
    effects: [{ type: "bonus_kg", chance: 4 }]
  },
  mizuchi: {
    name: "Mizuchi",
    rarity: "Legendary",
    effects: [{ type: "grow_speed", chance: 8 }]
  },
  blood_owl: {
    name: "Blood Owl",
    rarity: "Epic",
    effects: [{ type: "double_exp", chance: 7 }]
  },
  wisp: {
    name: "Wisp",
    rarity: "Mythic",
    effects: [{ type: "duplicate_plant", chance: 9 }]
  },
  tree_frog: {
    name: "Tree Frog",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  jackalope: {
    name: "Jackalope",
    rarity: "Epic",
    effects: [{ type: "double_coins", chance: 6 }]
  },
  silver_dragonfly: {
    name: "Silver Dragonfly",
    rarity: "Rare",
    effects: [{ type: "bonus_kg", chance: 5 }]
  },
  hedgehog: {
    name: "Hedgehog",
    rarity: "Uncommon",
    effects: [{ type: "grow_speed", chance: 3 }]
  },
  tarantula_hawk: {
    name: "Tarantula Hawk",
    rarity: "Epic",
    effects: [{ type: "double_exp", chance: 6 }]
  },
  bear_bee: {
    name: "Bear Bee",
    rarity: "Legendary",
    effects: [{ type: "duplicate_plant", chance: 8 }]
  },
  night_owl: {
    name: "Night Owl",
    rarity: "Rare",
    effects: [{ type: "bonus_kg", chance: 4 }]
  },
  polar_bear: {
    name: "Polar Bear",
    rarity: "Epic",
    effects: [{ type: "double_coins", chance: 7 }]
  },
  wasp: {
    name: "Wasp",
    rarity: "Uncommon",
    effects: [{ type: "grow_speed", chance: 3 }]
  },
  raptor: {
    name: "Raptor",
    rarity: "Legendary",
    effects: [{ type: "bonus_kg", chance: 9 }]
  },
  pachycephalosaurus: {
    name: "Pachycephalosaurus",
    rarity: "Epic",
    effects: [{ type: "double_exp", chance: 7 }]
  },
  red_panda: {
    name: "Red Panda",
    rarity: "Rare",
    effects: [{ type: "grow_speed", chance: 5 }]
  },
  mochi_mouse: {
    name: "Mochi Mouse",
    rarity: "Uncommon",
    effects: [{ type: "duplicate_plant", chance: 3 }]
  },
  iguanodon: {
    name: "Iguanodon",
    rarity: "Legendary",
    effects: [{ type: "double_coins", chance: 8 }]
  },
  red_squirrel: {
    name: "Red Squirrel",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  snake: {
    name: "Snake",
    rarity: "Uncommon",
    effects: [{ type: "grow_speed", chance: 3 }]
  },
  fennec_fox: {
    name: "Fennec Fox",
    rarity: "Rare",
    effects: [{ type: "double_exp", chance: 4 }]
  },
  grizzly_bear: {
    name: "Grizzly Bear",
    rarity: "Epic",
    effects: [{ type: "double_coins", chance: 6 }]
  },
  fortune_squirrel: {
    name: "Fortune Squirrel",
    rarity: "Legendary",
    effects: [{ type: "duplicate_plant", chance: 8 }]
  },
  honey_bee: {
    name: "Honey Bee",
    rarity: "Rare",
    effects: [{ type: "bonus_kg", chance: 4 }]
  },
  petal_bee: {
    name: "Petal Bee",
    rarity: "Epic",
    effects: [{ type: "double_exp", chance: 6 }]
  },
  bee: {
    name: "Bee",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  red_giant_ant: {
    name: "Red Giant Ant",
    rarity: "Legendary",
    effects: [{ type: "double_coins", chance: 9 }]
  },
  giant_ant: {
    name: "Giant Ant",
    rarity: "Uncommon",
    effects: [{ type: "bonus_kg", chance: 3 }]
  },
  bald_eagle: {
    name: "Bald Eagle",
    rarity: "Epic",
    effects: [{ type: "double_exp", chance: 6 }]
  },
  owl: {
    name: "Owl",
    rarity: "Rare",
    effects: [{ type: "grow_speed", chance: 4 }]
  },
  praying_mantis: {
    name: "Praying Mantis",
    rarity: "Uncommon",
    effects: [{ type: "bonus_kg", chance: 3 }]
  },
  corrupted_kodama: {
    name: "Corrupted Kodama",
    rarity: "Mythic",
    effects: [{ type: "duplicate_plant", chance: 10 }]
  },
  kodama: {
    name: "Kodama",
    rarity: "Epic",
    effects: [{ type: "grow_speed", chance: 7 }]
  },
  squirrel: {
    name: "Squirrel",
    rarity: "Common",
    effects: [{ type: "double_exp", chance: 2 }]
  },
  peacock: {
    name: "Peacock",
    rarity: "Rare",
    effects: [{ type: "bonus_kg", chance: 5 }]
  },
  marmot: {
    name: "Marmot",
    rarity: "Uncommon",
    effects: [{ type: "double_coins", chance: 3 }]
  },
  toucan: {
    name: "Toucan",
    rarity: "Rare",
    effects: [{ type: "double_exp", chance: 4 }]
  },
  bacon_pig: {
    name: "Bacon Pig",
    rarity: "Epic",
    effects: [{ type: "bonus_kg", chance: 6 }]
  },
  glimmering_sprite: {
    name: "Glimmering Sprite",
    rarity: "Mythic",
    effects: [{ type: "grow_speed", chance: 9 }]
  },
  axolotl: {
    name: "Axolotl",
    rarity: "Legendary",
    effects: [{ type: "double_exp", chance: 8 }]
  },
  meerkat: {
    name: "Meerkat",
    rarity: "Uncommon",
    effects: [{ type: "grow_speed", chance: 3 }]
  },
  stegosaurus: {
    name: "Stegosaurus",
    rarity: "Legendary",
    effects: [{ type: "bonus_kg", chance: 9 }]
  },
  seedling: {
    name: "Seedling",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  badger: {
    name: "Badger",
    rarity: "Rare",
    effects: [{ type: "duplicate_plant", chance: 4 }]
  },
  chicken_zombie: {
    name: "Chicken Zombie",
    rarity: "Epic",
    effects: [{ type: "double_coins", chance: 7 }]
  },
  starfish: {
    name: "Starfish",
    rarity: "Uncommon",
    effects: [{ type: "bonus_kg", chance: 3 }]
  },
  salmon: {
    name: "Salmon",
    rarity: "Rare",
    effects: [{ type: "grow_speed", chance: 4 }]
  },
  chipmunk: {
    name: "Chipmunk",
    rarity: "Common",
    effects: [{ type: "double_exp", chance: 2 }]
  },
  blue_jay: {
    name: "Blue Jay",
    rarity: "Rare",
    effects: [{ type: "duplicate_plant", chance: 5 }]
  },
  ankylosaurus: {
    name: "Ankylosaurus",
    rarity: "Legendary",
    effects: [{ type: "bonus_kg", chance: 8 }]
  },
  golem: {
    name: "Golem",
    rarity: "Mythic",
    effects: [{ type: "duplicate_plant", chance: 10 }]
  },
  hamster: {
    name: "Hamster",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  woodpecker: {
    name: "Woodpecker",
    rarity: "Uncommon",
    effects: [{ type: "bonus_kg", chance: 3 }]
  },
  orangutan: {
    name: "Orangutan",
    rarity: "Epic",
    effects: [{ type: "double_exp", chance: 6 }]
  },
  pixie: {
    name: "Pixie",
    rarity: "Legendary",
    effects: [{ type: "grow_speed", chance: 9 }]
  },
  mallard: {
    name: "Mallard",
    rarity: "Uncommon",
    effects: [{ type: "double_coins", chance: 3 }]
  },
  imp: {
    name: "Imp",
    rarity: "Epic",
    effects: [{ type: "duplicate_plant", chance: 6 }]
  },
  nihonzaru: {
    name: "Nihonzaru",
    rarity: "Rare",
    effects: [{ type: "bonus_kg", chance: 4 }]
  },
  pack_bee: {
    name: "Pack Bee",
    rarity: "Uncommon",
    effects: [{ type: "double_exp", chance: 3 }]
  },
  snail: {
    name: "Snail",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  shiba_inu: {
    name: "Shiba Inu",
    rarity: "Epic",
    effects: [{ type: "bonus_kg", chance: 6 }]
  },
  ladybug: {
    name: "Ladybug",
    rarity: "Uncommon",
    effects: [{ type: "grow_speed", chance: 3 }]
  },
  maneko_neko: {
    name: "Maneko Neko",
    rarity: "Legendary",
    effects: [{ type: "double_coins", chance: 9 }]
  },
  silver_monkey: {
    name: "Silver Monkey",
    rarity: "Rare",
    effects: [{ type: "double_exp", chance: 5 }]
  },
  mandrake: {
    name: "Mandrake",
    rarity: "Epic",
    effects: [{ type: "duplicate_plant", chance: 7 }]
  },
  sunny_side_chicken: {
    name: "Sunny Side Chicken",
    rarity: "Rare",
    effects: [{ type: "bonus_kg", chance: 4 }]
  },
  blood_kiwi: {
    name: "Blood Kiwi",
    rarity: "Epic",
    effects: [{ type: "grow_speed", chance: 6 }]
  },
  sugar_glider: {
    name: "Sugar Glider",
    rarity: "Rare",
    effects: [{ type: "double_exp", chance: 4 }]
  },
  cardinal: {
    name: "Cardinal",
    rarity: "Uncommon",
    effects: [{ type: "grow_speed", chance: 3 }]
  },
  shroomie: {
    name: "Shroomie",
    rarity: "Epic",
    effects: [{ type: "bonus_kg", chance: 7 }]
  },
  bagel_bunny: {
    name: "Bagel Bunny",
    rarity: "Rare",
    effects: [{ type: "duplicate_plant", chance: 5 }]
  },
  mouse: {
    name: "Mouse",
    rarity: "Common",
    effects: [{ type: "double_exp", chance: 2 }]
  },
  brown_mouse: {
    name: "Brown Mouse",
    rarity: "Uncommon",
    effects: [{ type: "bonus_kg", chance: 3 }]
  },
  golden_lab: {
    name: "Golden Lab",
    rarity: "Legendary",
    effects: [{ type: "double_coins", chance: 9 }]
  },
  monkey: {
    name: "Monkey",
    rarity: "Rare",
    effects: [{ type: "grow_speed", chance: 5 }]
  },
  flamingo: {
    name: "Flamingo",
    rarity: "Uncommon",
    effects: [{ type: "double_exp", chance: 3 }]
  },
  sea_turtle: {
    name: "Sea Turtle",
    rarity: "Epic",
    effects: [{ type: "bonus_kg", chance: 6 }]
  },
  turtle: {
    name: "Turtle",
    rarity: "Rare",
    effects: [{ type: "grow_speed", chance: 4 }]
  },
  caterpillar: {
    name: "Caterpillar",
    rarity: "Common",
    effects: [{ type: "bonus_kg", chance: 2 }]
  },
  orange_tabby: {
    name: "Orange Tabby",
    rarity: "Uncommon",
    effects: [{ type: "double_exp", chance: 3 }]
  },
  cat: {
    name: "Cat",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  hummingbird: {
    name: "Hummingbird",
    rarity: "Epic",
    effects: [{ type: "duplicate_plant", chance: 6 }]
  },
  cow: {
    name: "Cow",
    rarity: "Rare",
    effects: [{ type: "double_coins", chance: 4 }]
  },
  lab: {
    name: "Lab",
    rarity: "Rare",
    effects: [{ type: "bonus_kg", chance: 4 }]
  },
  echo_frog: {
    name: "Echo Frog",
    rarity: "Epic",
    effects: [{ type: "duplicate_plant", chance: 6 }]
  },
  frog: {
    name: "Frog",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  kiwi: {
    name: "Kiwi",
    rarity: "Uncommon",
    effects: [{ type: "double_exp", chance: 3 }]
  },
  pig: {
    name: "Pig",
    rarity: "Rare",
    effects: [{ type: "double_coins", chance: 4 }]
  },
  tanuki: {
    name: "Tanuki",
    rarity: "Legendary",
    effects: [{ type: "bonus_kg", chance: 8 }]
  },
  seagull: {
    name: "Seagull",
    rarity: "Uncommon",
    effects: [{ type: "grow_speed", chance: 3 }]
  },
  sea_otter: {
    name: "Sea Otter",
    rarity: "Epic",
    effects: [{ type: "double_exp", chance: 6 }]
  },
  black_bunny: {
    name: "Black Bunny",
    rarity: "Rare",
    effects: [{ type: "duplicate_plant", chance: 4 }]
  },
  bunny: {
    name: "Bunny",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  rooster: {
    name: "Rooster",
    rarity: "Uncommon",
    effects: [{ type: "bonus_kg", chance: 3 }]
  },
  chicken: {
    name: "Chicken",
    rarity: "Common",
    effects: [{ type: "double_exp", chance: 2 }]
  },
  elk: {
    name: "Elk",
    rarity: "Rare",
    effects: [{ type: "bonus_kg", chance: 4 }]
  },
  spotted_deer: {
    name: "Spotted Deer",
    rarity: "Uncommon",
    effects: [{ type: "double_coins", chance: 3 }]
  },
  deer: {
    name: "Deer",
    rarity: "Common",
    effects: [{ type: "grow_speed", chance: 2 }]
  },
  panda: {
    name: "Panda",
    rarity: "Legendary",
    effects: [{ type: "double_exp", chance: 8 }]
  },
  crab: {
    name: "Crab",
    rarity: "Uncommon",
    effects: [{ type: "bonus_kg", chance: 3 }]
  },
  drake: {
    name: "Drake",
    rarity: "Mythic",
    effects: [{ type: "duplicate_plant", chance: 10 }]
  },
  chimpanzee: {
    name: "Chimpanzee",
    rarity: "Epic",
    effects: [{ type: "double_coins", chance: 6 }]
  },
  iguana: {
    name: "Iguana",
    rarity: "Rare",
    effects: [{ type: "grow_speed", chance: 5 }]
  },
  robin: {
    name: "Robin",
    rarity: "Uncommon",
    effects: [{ type: "double_exp", chance: 3 }]
  },
  parasaurolophus: {
    name: "Parasaurolophus",
    rarity: "Legendary",
    effects: [{ type: "bonus_kg", chance: 8 }]
  },
  lemonLion: {
    name: "Lemon Lion",
    rarity: "Mythic",
    effects: [
      { type: "double_exp", chance: 15 },
      { type: "bonus_kg", chance: 10 }
    ]
  },
  raccoon: {
    name: "Raccoon",
    rarity: "Mythic",
    effects: [
      { type: "double_coins", chance: 15 },
      { type: "duplicate_plant", chance: 5 },
      { type: "double_exp", chance: 25 },
      { type: "bonus_kg", chance: 10 }
    ]
  }
};

function getRandomPetByRarity(rarity) {
    let pool = Object.values(petPool).filter(p => p.rarity.toLowerCase() === rarity.toLowerCase());
    return pool[Math.floor(Math.random() * pool.length)];
}

function getPetEffects(activePet) {
    if (!activePet || !activePet.effects) return {};

    let effects = {
        doubleExp: 0,
        doubleCoins: 0,
        bonusKg: 0,
        duplicate: 0,
        growSpeed: 0
    };

    for (let effect of activePet.effects) {
        switch (effect.type) {
            case "double_exp":
                effects.doubleExp = effect.chance;
                break;
            case "double_coins":
                effects.doubleCoins = effect.chance;
                break;
            case "bonus_kg":
                effects.bonusKg = effect.chance;
                break;
            case "duplicate_plant":
                effects.duplicate = effect.chance;
                break;
            case "grow_speed":
                effects.growSpeed = effect.chance;
                break;
        }
    }

    return effects;
}

const listShopFood = {
  nasiputih:    { price: 100, exp: 10, display: "Nasi Putih" },
  tempegoreng:  { price: 500, exp: 50, display: "Tempe Goreng" },
  bakso:        { price: 5000, exp: 300, display: "Bakso" },
  mieayam:      { price: 20000, exp: 1000, display: "Mie Ayam" },
  sateayam:     { price: 75000, exp: 2500, display: "Sate Ayam" },
  sotobetawi:   { price: 250000, exp: 8000, display: "Soto Betawi" },
  nasigoreng:   { price: 1000000, exp: 20000, display: "Nasi Goreng" },
  rendang:      { price: 5000000, exp: 60000, display: "Rendang" },
  ramensp:      { price: 25000000, exp: 150000, display: "Ramen Spesial" },
  pizzadeluxe:  { price: 100000000, exp: 400000, display: "Pizza Deluxe" },
  steakwagyu:   { price: 500000000, exp: 1200000, display: "Steak Wagyu" },
  suptruffle:   { price: 1000000000, exp: 2500000, display: "Sup Truffle" }
};

switch (command) {
case "menu": {
    reply("menu");
    break;
}

case "resetglobal": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    gardenDB.global = {
        shop: {
            lastRefresh: 0,
            items: []
        }
    };

    saveDB();
    reply("✅ Data global berhasil direset!");
    break;
}

case "deleteitem": {
    let user = gardenDB[senderNumber];
    let lang = user.lang || "id";

    if (!args[0]) {
        return reply(languages[lang].deleteitem_usage);
    }

    let target = args[0].toLowerCase();

    if (target === "all") {
        user.inventory = [];
        saveDB();
        return reply(languages[lang].deleteitem_all);
    }

    if (target === "allname") {
        if (!args[1]) return reply(languages[lang].deleteitem_allname_usage);
        let name = args.slice(1).join(" ").toLowerCase();

        let before = user.inventory.length;
        user.inventory = user.inventory.filter(item => item.name.toLowerCase() !== name);
        let after = user.inventory.length;
        saveDB();

        if (before > after) {
            return reply(languages[lang].deleteitem_allname_success(name));
        } else {
            return reply(languages[lang].deleteitem_not_found(name));
        }
    }

    let index = user.inventory.findIndex(item => String(item.id) === target);
    if (index !== -1) {
        user.inventory.splice(index, 1);
        saveDB();
        return reply(languages[lang].deleteitem_success(target));
    } else {
        return reply(languages[lang].deleteitem_invalid_id(target));
    }
}
break;

case "addverified": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    let username = args[0];
    if (!username) return reply(languages[user.lang || "id"].needUsername);

    let userFound = Object.keys(gardenDB).find(
        id => gardenDB[id].username?.toLowerCase() === username.toLowerCase()
    );
    if (!userFound) return reply(languages[user.lang || "id"].playerNotFound);

    gardenDB[userFound].verified = true;
    saveDB();

    reply(languages[user.lang || "id"].verifiedAdded(username));
    break;
}

case "delverified": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    let username = args[0];
    if (!username) return reply(languages[user.lang || "id"].needUsername);

    let userFound = Object.keys(gardenDB).find(
        id => gardenDB[id].username?.toLowerCase() === username.toLowerCase()
    );
    if (!userFound) return reply(languages[user.lang || "id"].playerNotFound);

    gardenDB[userFound].verified = false;
    saveDB();

    reply(languages[user.lang || "id"].verifiedRemoved(username));
    break;
}

case "resetallpet": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    let totalReset = 0;

    for (let [id, player] of Object.entries(gardenDB)) {
        if (player.pets) {
            player.pets = [];
            totalReset++;
        } else {
            player.pets = [];
            totalReset++;
        }
    }

    saveDB();
    reply(`✅ Semua pet berhasil direset untuk ${totalReset} player.`);
    break;
}

case "resetinventory": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    let target = args[0];
    if (!target) return reply(languages[user.lang || "id"].needUsername);

    let playerFound = null;

    if (/^\d{8}$/.test(target)) {
        playerFound = Object.values(gardenDB).find(u => String(u.id) === target);
    } else {
        playerFound = Object.values(gardenDB).find(
            u => u.username?.toLowerCase() === target.toLowerCase()
        );
    }

    if (!playerFound) return reply(languages[user.lang || "id"].user_not_found);

    playerFound.inventory = [];

    saveDB();
    reply(`✅ Inventory milik *${playerFound.username}* (ID: ${playerFound.id}) berhasil direset.`);
    break;
}

case "listpet": {
    const user = gardenDB[senderNumber];
    const lang = (user && user.lang) || "id";
    const t = languages[lang];

    let text = t.listpet_header;

    const rarityIcons = {
        Common: "⚪",
        Uncommon: "🟢",
        Rare: "🔵",
        Epic: "🟣",
        Legendary: "🟡",
        Mythic: "🔴"
    };

    for (let [id, pet] of Object.entries(petPool)) {
        let rarityIcon = rarityIcons[pet.rarity] || "❔";

        text += `🆔 ${id}\n`;
        text += `${pet.name} (${rarityIcon} ${pet.rarity})\n`;

        if (pet.effects && pet.effects.length > 0) {
            text += `${t.listpet_effects}\n`;
            for (let eff of pet.effects) {
                if (eff.type === "grow_speed") {
                    text += t.listpet_grow_speed(eff.chance) + "\n";
                } else if (eff.type === "double_coins") {
                    text += t.listpet_double_coins(eff.chance) + "\n";
                } else if (eff.type === "double_exp") {
                    text += t.listpet_double_exp(eff.chance) + "\n";
                } else if (eff.type === "bonus_kg") {
                    text += t.listpet_bonus_kg(eff.chance) + "\n";
                } else if (eff.type === "duplicate_plant") {
                    text += t.listpet_duplicate_plant(eff.chance) + "\n";
                }
            }
        }

        text += "\n";
    }

    reply(text.trim());
    break;
}

case "shopfood": {
    const user = gardenDB[senderNumber];
    let lang = user?.lang || "id";

    let text = languages[lang].shopfood_header + "\n\n";
    for (let [foodId, data] of Object.entries(listShopFood)) {
        text += `🆔 ${foodId}\n`;
        text += `🍴 ${data.display}\n`;
        text += `💰 ${data.price.toLocaleString()} coins\n`;
        text += `⭐ EXP: +${data.exp}\n\n`;
    }

    reply(text.trim());
    break;
}

case "buyfood": {
    const user = gardenDB[senderNumber];

    if (args.length < 2) return reply(languages[user.lang || "id"].buyfood_format);

    const foodName = args[0].toLowerCase();
    const amount = parseInt(args[1]);
    const lang = user.lang || "id";

    if (!listShopFood[foodName]) return reply(languages[lang].buyfood_notfound);
    if (isNaN(amount) || amount <= 0) return reply(languages[lang].buyfood_invalid);

    const foodData = listShopFood[foodName];
    const totalPrice = foodData.price * amount;

    if (user.coins < totalPrice) return reply(languages[lang].buyfood_notenough);
    
    if (user.inventory.length >= user.maxInventory) {
              return reply(languages[user.lang || "id"].max_inventory(user.maxInventory));
            }

    user.coins -= totalPrice;

    let invItem = user.inventory.find(i => i.name === foodName && i.type === "food");
    if (invItem) {
        invItem.amount += amount;
    } else {
        user.inventory.push({ name: foodName, type: "food", amount });
    }

    saveDB();
    reply(languages[lang].buyfood_success(amount, foodData.display, totalPrice, user.coins));
    break;
}

case "removepet": {
    let user = gardenDB[senderNumber];
    let lang = user?.lang || "id";

    if (!user.pets || user.pets.length === 0) {
        return reply(languages[lang].noPet);
    }

    if (args.length < 1) {
        return reply(languages[lang].removePetUsage);
    }

    let target = args[0].toLowerCase();

    if (target === "all") {
        let beforeCount = user.pets.length;
        user.pets = user.pets.filter(p => p.equipped);
        let afterCount = user.pets.length;
        let removed = beforeCount - afterCount;

        saveDB();
        return reply(languages[lang].removePetAll.replace("{removed}", removed));
    }

    let petId = target;
    let pet = user.pets.find(p => p.id == petId);
    if (!pet) return reply(languages[lang].petNotFound);

    if (pet.equipped) {
        return reply(languages[lang].removePetEquipped);
    }

    user.pets = user.pets.filter(p => p.id != petId);
    saveDB();

    reply(languages[lang].removePetOne.replace("{name}", pet.name).replace("{id}", pet.id));
    break;
}

case "equip": {
    let user = gardenDB[senderNumber];
    if (!args[0]) return reply(languages[user.lang || "id"].no_args("equip <id>"));

    let petId = args[0];
    let pet = user.pets?.find(p => p.id === petId);

    if (!pet) return reply(languages[user.lang || "id"].equip_not_found);
    if (pet.equipped) return reply(languages[user.lang || "id"].equip_already);

    user.pets.forEach(p => p.equipped = false);

    pet.equipped = true;
    saveDB();

    reply(languages[user.lang || "id"].equip_success(pet.name, pet.rarity));
    break;
}

case "unequip": {
    let user = gardenDB[senderNumber];

    let equippedPet = user.pets?.find(p => p.equipped);
    if (!equippedPet) return reply(languages[user.lang || "id"].unequip_none);

    equippedPet.equipped = false;
    saveDB();

    reply(languages[user.lang || "id"].unequip_success(equippedPet.name));
    break;
}

case "buyegg": {
    let user = gardenDB[senderNumber];
    if (!args[0]) {
        return reply(languages[user.lang || "id"].buyegg_usage);
    }

    let eggType = args[0].toLowerCase().trim();
    let eggInfo = shopEggList[eggType];
    if (!eggInfo) {
        return reply(languages[user.lang || "id"].buyegg_invalid);
    }

    let qty = parseInt(args[1]) || 1;
    if (qty <= 0) return reply(languages[user.lang || "id"].buyegg_invalid_qty);

    let totalPrice = eggInfo.price * qty;
    if (user.coins < totalPrice) {
        return reply(languages[user.lang || "id"].buyegg_not_enough(totalPrice, eggType, qty));
    }
    
    if (user.inventory.length >= user.maxInventory) {
              return reply(languages[user.lang || "id"].max_inventory(user.maxInventory));
            }

    user.coins -= totalPrice;
    user.inventory = user.inventory || [];

    for (let i = 0; i < qty; i++) {
        let id;
        do { id = generateId(); } while (user.inventory.find(item => item.id === id));

        user.inventory.push({
            id,
            type: "egg",
            eggType,
            name: `${eggType.charAt(0).toUpperCase() + eggType.slice(1)} Egg`,
            qty: 1
        });
    }

    reply(languages[user.lang || "id"].buyegg_success(qty, eggType, user.coins));
    saveDB();
    break;
}

case "hatch": {
    let user = gardenDB[senderNumber];
    if (!user.inventory) user.inventory = [];
    if (!user.pendingHatch) user.pendingHatch = [];
    if (!user.pets) user.pets = [];

    let target = args[0];
    if (!target) {
        return reply(languages[user.lang || "id"].hatch_usage);
    }

    let hatched = [];

    const hatchOne = (egg, index) => {
        let hatchId;
        do { hatchId = generateId(); } while (user.pendingHatch.find(h => h.hatchId === hatchId));

        let hatchTime = shopEggList[egg.eggType]?.hatchTime || (1000 * 60 * 5);

        user.pendingHatch.push({
            hatchId,
            eggType: egg.eggType,
            eggName: egg.name,
            rarity: egg.eggType,
            hatchFinish: Date.now() + hatchTime
        });

        user.inventory.splice(index, 1);
        hatched.push(languages[user.lang || "id"].hatch_start(egg.name, hatchId));
    };

    if (target === "all") {
        let rarityFilter = args[1] ? args[1].toLowerCase() : null;
        
        if (user.pendingHatch.length >= user.maxHatch) {
        return reply(languages[user.lang || "id"].max_hatch(user.maxHatch));
      }
        
        for (let i = user.inventory.length - 1; i >= 0; i--) {
            let item = user.inventory[i];
            if (item.type === "egg" && (!rarityFilter || item.eggType === rarityFilter)) {
                hatchOne(item, i);
            }
        }
    } else {
      if (user.pendingHatch.length >= user.maxHatch) {
        return reply(languages[user.lang || "id"].max_hatch(user.maxHatch));
      }
        let index = user.inventory.findIndex(it => it.id === target && it.type === "egg");
        if (index === -1) return reply(languages[user.lang || "id"].hatch_not_found);
        hatchOne(user.inventory[index], index);
    }

    if (hatched.length === 0) {
        reply(languages[user.lang || "id"].hatch_none);
    } else {
        reply(hatched.join("\n"));
    }

    saveDB();
    break;
}

case "collectegg": {
    let user = gardenDB[senderNumber];
    if (!user.pendingHatch) user.pendingHatch = [];
    if (!user.pets) user.pets = [];

    if (user.pendingHatch.length === 0) {
        return reply(languages[user.lang || "id"].collectegg_none);
    }

    let arg = (args[0] || "").toLowerCase();
    let collected = [];
    let toCollect = [];

    let readyEggs = user.pendingHatch.filter(e => Date.now() >= e.hatchFinish);

    if (arg === "all") {
        if (args[1]) {
            let rarityFilter = args[1].toLowerCase();
            toCollect = readyEggs.filter(e => e.rarity.toLowerCase() === rarityFilter);
        } else {
            toCollect = readyEggs;
        }
    } else if (arg) {
        let eggId = args[0];
        let target = readyEggs.find(e => e.hatchId === eggId);
        if (target) toCollect.push(target);
    } else {
        return reply(languages[user.lang || "id"].collectegg_usage);
    }

    if (toCollect.length === 0) {
        return reply(languages[user.lang || "id"].collectegg_no_ready);
    }

    for (let egg of toCollect) {
      if (user.pets.length >= user.maxPet) {
        return reply(languages[user.lang || "id"].max_pet(user.maxPet));
}

        let id;
        do { id = generateId(); } while (user.pets.find(i => i.id === id));

        let petData = getRandomPetByRarity(egg.rarity);

        let newPet = {
            id,
            name: petData.name,
            rarity: petData.rarity,
            level: 1,
            exp: 0,
            expToLevel: 100,
            effects: petData.effects,
            equipped: false,
        };

        user.pets.push(newPet);
        collected.push(`🐾 ${petData.name} (${petData.rarity})`);

        user.pendingHatch = user.pendingHatch.filter(e => e.hatchId !== egg.hatchId);
    }

    saveDB();
    reply(languages[user.lang || "id"].collectegg_success(collected));
    break;
}

case "viewegg": {
    let user = gardenDB[senderNumber];
    if (!user.pendingHatch) user.pendingHatch = [];

    if (user.pendingHatch.length === 0) {
        return reply(languages[user.lang || "id"].viewegg_none);
    }

    let text = languages[user.lang || "id"].viewegg_header + "\n\n";
    for (let egg of user.pendingHatch) {
        let timeLeft = egg.hatchFinish - Date.now();

        if (timeLeft <= 0) {
            text += `🆔 ${egg.hatchId}\n`;
            text += `📛 ${egg.eggName} (${egg.rarity})\n`;
            text += languages[user.lang || "id"].viewegg_ready(egg.hatchId) + "\n\n";
        } else {
            let minutes = Math.floor(timeLeft / 60000);
            let seconds = Math.floor((timeLeft % 60000) / 1000);

            text += `🆔 ${egg.hatchId}\n`;
            text += `📛 ${egg.eggName} (${egg.rarity})\n`;
            text += languages[user.lang || "id"].viewegg_timeleft(minutes, seconds) + "\n\n";
        }
    }

    reply(text.trim());
    break;
}

case "feed": {
    const user = gardenDB[senderNumber];
    const lang = (user && user.lang) || "id";
    const t = languages[lang];

    if (!user) return reply(t.feed_not_registered);
    if (!args[0]) return reply(t.feed_format);

    if (!user.pets || user.pets.length === 0) {
        return reply(t.feed_pet_not_found);
    }

    if (!user.inventory) user.inventory = [];

    let pet = null;
    let foodName = null;
    let amount = 1;

    if (!isNaN(args[args.length - 1])) {
        amount = parseInt(args[args.length - 1]);
        if (amount < 1) amount = 1;

        if (args.length === 2) {
            foodName = args[0].toLowerCase();
            pet = user.pets.find(p => p.equipped);
        } else if (args.length === 3) {
            const petId = args[0];
            foodName = args[1].toLowerCase();
            pet = user.pets.find(p => String(p.id) === String(petId));
        }
    } else if (args[args.length - 1].toLowerCase() === "all") {
        foodName = args[0].toLowerCase();
        pet = user.pets.find(p => p.equipped);

        let invFood = user.inventory.find(i => 
            i.type === "food" && i.name.toLowerCase() === foodName
        );
        if (!invFood || invFood.amount <= 0) return reply(t.feed_no_food(foodName));
        amount = invFood.amount;
    } else if (args.length === 2) {
        const petId = args[0];
        foodName = args[1].toLowerCase();
        pet = user.pets.find(p => String(p.id) === String(petId));
    } else {
        return reply(t.feed_format);
    }

    if (!pet) return reply(t.feed_pet_not_found);

    const food = listShopFood[foodName];
    if (!food) return reply(t.feed_invalid_food);

    const invFood = user.inventory.find(i =>
        i.type === "food" && i.name.toLowerCase() === foodName
    );

    if (!invFood || invFood.amount <= 0) {
        return reply(t.feed_no_food(food.display));
    }

    if (amount > invFood.amount) amount = invFood.amount;

    invFood.amount -= amount;
    if (invFood.amount <= 0) {
        user.inventory = user.inventory.filter(i => !(i.type === "food" && i.name.toLowerCase() === foodName));
    }

    pet.exp += food.exp * amount;
    let levelUps = 0;

    while (pet.exp >= pet.expToLevel && levelUps < 100) { 
        pet.exp -= pet.expToLevel;
        pet.level++;
        levelUps++;

        if (pet.level >= user.maxLevelPet) {
            pet.level = user.maxLevelPet;
            pet.exp = 0;
            break;
        }

        pet.expToLevel = Math.round(pet.expToLevel * 1.5);

        if (pet.level % 5 === 0) {
            pet.effects = pet.effects.map(effect => {
                return {
                    ...effect,
                    chance: effect.chance + 1
                };
            });
        }
    }

    saveDB();

    let msg = t.feed_success(pet.name, food.display, food.exp * amount);
    if (levelUps > 0) {
        if (pet.level >= user.maxLevelPet) {
            msg += "\n" + t.feed_max_level(pet.name, user.maxLevelPet);
        } else {
            msg += "\n" + t.feed_levelup(pet.name, levelUps, pet.level);
        }
    }

    reply(msg);
    break;
}

case "renamepet": {
    const user = gardenDB[senderNumber];
    const lang = (user && user.lang) || "id";
    const t = languages[lang];

    let id = args[0];
    let newName = args.slice(1).join(" ");
    let pet = user.pets.find(p => p.id == id);

    if (!pet) return reply(t.rename_pet_not_found);
    if (!newName) return reply(t.rename_no_name);

    pet.name = newName;
    saveDB();
    reply(t.rename_pet_success(newName));
    break;
}

case "shopegg": {
    let user = gardenDB[senderNumber];
    let lang = user?.lang || "id";

    let text = `${languages[lang].eggShopTitle}\n\n`;
    for (let [egg, data] of Object.entries(shopEggList)) {
        text += `🆔 ${egg}\n💰 ${data.price} coins\n\n`;
    }
    reply(text.trim());
    break;
}

case "mypet": {
    let user = gardenDB[senderNumber];
    let lang = user?.lang || "id";

    if (!user.pets || user.pets.length === 0) {
        return reply(languages[lang].noPet);
    }

    const rarityIcons = {
        common: "⚪",
        uncommon: "🟢",
        rare: "🔵",
        epic: "🟣",
        legendary: "🟡",
        mythic: "🔴"
    };

    function makeExpBar(current, max, length = 10) {
        let filled = Math.round((current / max) * length);
        let empty = length - filled;
        return "█".repeat(filled) + "░".repeat(empty);
    }

    let text = `${languages[lang].myPetTitle}\n\n`;
    for (let p of user.pets) {
        let rarityIcon = rarityIcons[p.rarity?.toLowerCase()] || "❔";
        let expBar = makeExpBar(p.exp, p.expToLevel);

        text += `🆔 ${p.id}\n`;
        text += `${p.name} (${rarityIcon} ${p.rarity}) Lv.${p.level}\n`;
        text += `⭐ EXP [${expBar}] ${p.exp}/${p.expToLevel}\n`;
        
        if (p.effects && p.effects.length > 0) {  
            text += `${languages[lang].petEffects}\n`;  
            for (let eff of p.effects) {  
                let val = eff.chance;
                if (eff.type === "grow_speed") {  
                    text += `🌱 ${languages[lang].effectGrowSpeed.replace("{val}", val)}\n`;  
                } else if (eff.type === "double_coins") {  
                    text += `💰 ${languages[lang].effectDoubleCoins.replace("{val}", val)}\n`;  
                } else if (eff.type === "double_exp") {  
                    text += `⭐ ${languages[lang].effectDoubleExp.replace("{val}", val)}\n`;  
                } else if (eff.type === "bonus_kg") {  
                    text += `⚖️ ${languages[lang].effectBonusKg.replace("{val}", val)}\n`;  
                } else if (eff.type === "duplicate_plant") {  
                    text += `🌿 ${languages[lang].effectDuplicatePlant.replace("{val}", val)}\n`;  
                }  
            }  
        }
        text += p.equipped ? `✅ ${languages[lang].active}` : `❌ ${languages[lang].inactive}`;
        text += `\n\n`;
    }

    reply(text.trim());
    break;
}

case "quest": {
    let user = gardenDB[senderNumber];
    let lang = user.lang || "id";

    checkOrGenerateQuest(user);

    if (!user.activeQuest) {
        return reply(languages[lang].quest_no_active);
    }

    let q = user.activeQuest;
    let text = languages[lang].quest_progress(q.text, q.progress, q.target);

    if (q.completed) {
        text += `\n${languages[lang].quest_completed}`;
        let nextQuest = Math.max(0, Math.floor((user.questExpire - Date.now()) / 60000));
        if (nextQuest > 0) {
            text += `\n${languages[lang].quest_next_in(nextQuest)}`;
        }
    } else {
        let remaining = Math.max(0, Math.floor((user.questExpire - Date.now()) / 60000));
        text += `\n${languages[lang].quest_timeleft(remaining)}`;
    }

    reply(text);
    break;
}

case "claim": {
    let user = gardenDB[senderNumber];
    let lang = user.lang || "id";

    if (!user.activeQuest) return reply(languages[lang].quest_no_active);
    if (!user.activeQuest.completed) return reply(languages[lang].quest_not_done);
    if (user.activeQuest.rewardClaimed) return reply(languages[lang].quest_already_claimed);

    user.activeQuest.rewardClaimed = true;

    let id;
    do { id = generateId(); } while (user.inventory.find(i => i.id === id));
    user.inventory.push({ id, name: "mysterybox", type: "box" });

    saveDB();
    reply(languages[lang].quest_claim_success);
    break;
}

case "open": {
    let user = gardenDB[senderNumber];
    let lang = user.lang || "id";
    let t = languages[lang];

    if (!args[0]) return reply(t.open_invalid);
    let boxName = args[0].toLowerCase();
    let count = parseInt(args[1]) || 1;

    let boxes = user.inventory.filter(i => i.type === "box" && i.name === boxName);
    if (boxes.length < count) return reply(t.open_not_enough(boxName));

    let totalCoins = 0;
    let seedRewards = [];
    let eggRewards = [];

    const generateUniqueId = () => {
        let id;
        do { id = generateId(); } while (user.inventory.find(i => i.id === id));
        return id;
    };

    const seedPackSeeds = ["strawberry", "blueberry", "melon", "pumpkin", "coconut", "apple"];
    const defaultSeeds = ["apple", "coconut", "dragonfruit"];

    for (let i = 0; i < count; i++) {
        let item = boxes[i];
        let rewardType = item.boxType || "default";

        let rewardId = generateUniqueId();

        if (rewardType === "seedpack") {
            // 🎁 Seed Pack Box: dapat 1 seed random
            let seedName = seedPackSeeds[Math.floor(Math.random() * seedPackSeeds.length)];
            user.inventory.push({
                id: rewardId,
                type: "seed",
                name: seedName,
                qty: 1
            });
            seedRewards.push(seedName);
        } else {
            let rand = Math.random();
            if (rand < 0.7) {
                let earned = Math.round(Math.random() * 12000 + 40000);
                user.coins = (user.coins || 0) + earned;
                totalCoins += earned;
                updateQuestProgress(user, "coins", earned);
            } else if (rand < 0.9) {
                user.inventory.push({
                    id: rewardId,
                    type: "egg",
                    name: "mythic",
                    eggType: "mythic",
                    qty: 1
                });
                eggRewards.push("Mythic Egg");
            } else {
                let seedName = defaultSeeds[Math.floor(Math.random() * defaultSeeds.length)];
                user.inventory.push({
                    id: rewardId,
                    type: "seed",
                    name: seedName,
                    qty: 1
                });
                seedRewards.push(seedName);
            }
        }

        let idx = user.inventory.findIndex(it => it.id === item.id);
        if (idx !== -1) user.inventory.splice(idx, 1);
    }

    saveDB();

    let messages = [];
    if (totalCoins > 0) messages.push(t.mysterybox_coins(totalCoins));
    seedRewards.forEach(seed => messages.push(t.mysterybox_seed(seed)));
    eggRewards.forEach(egg => messages.push(t.mysterybox_egg(egg)));
    if (messages.length === 0) messages.push(t.mysterybox_empty);

    reply(messages.join("\n"));
    break;
}

case "database": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);
        
    const fs = require("fs");
    const path = require("path");

    let dbPath = path.join(__dirname, "garden.json");

    if (!fs.existsSync(dbPath)) {
        return reply("❌");
    }

    client.sendMessage(m.chat, { 
        document: fs.readFileSync(dbPath), 
        mimetype: "application/json", 
        fileName: "garden.json" 
    }, { quoted: m });

    break;
}

case "refreshglobal": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    gardenDB.global = {
        shop: {
            lastRefresh: 0,
            items: [],
        }
    };
    saveDB();

    reply("✅ Global data berhasil direfresh & direset ke default.");
    break;
}

case "refreshplayer": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    let lang = "en";
    reply(languages[lang].refreshplayer_start);

    let newDB = {};
    let refreshedCount = 0;

    for (let [num, u] of Object.entries(gardenDB)) {
        newDB[num] = {
            id: u.id || generatePlayerId(),
            username: u.username || generateUniqueUsername(),
            coins: u.coins ?? 200,
            garden: u.garden || {},
            inventory: u.inventory || [],
            friends: u.friends || [],
            pendingFriends: u.pendingFriends || [],
            lang: u.lang || "en",
            gardenSlots: u.gardenSlots || 3,
            slotLevel: u.slotLevel || 0,
            mutationsFound: u.mutationsFound || [],
            level: u.level || 1,
            exp: u.exp || 0,
            expToNext: u.expToNext || 100,
            activeQuest: u.activeQuest || null,
            questExpire: u.questExpire || 0,
            lastQuestTime: u.lastQuestTime || 0,
            pets: u.pets || [],
            pendingHatch: u.pendingHatch || [],
            maxPet: u.maxPet || 8,
            maxInventory: u.maxInventory || 120,
            maxHatch: u.maxHatch || 5,
            maxSlotsGarden: u.maxSlotsGarden || 60,
            maxLevel: u.maxLevel || 100,
            maxLevelPet: u.maxLevelPet || 100,
            verified: u.verified || false,
        };
        refreshedCount++;
    }

    gardenDB = newDB;
    saveDB();

    reply(`${languages[lang].refreshplayer_done}\n👥 ${refreshedCount} player berhasil di-refresh.`);
    break;
}

case "setlevel": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);
        
    if (args.length < 2) return reply(languages[user.lang || "id"].setcoins_usage);

    let targetUsername = args[0].toLowerCase();
    let newLevel = parseInt(args[1]);
    if (isNaN(newLevel) || newLevel < 1) newLevel = 1;

    let targetUser = Object.values(gardenDB).find(
        u => u.username.toLowerCase() === targetUsername
    );

    if (!targetUser) {
        return reply(languages["id"].setlevel_not_found(args[0]));
    }

    targetUser.level = newLevel;
    saveDB();

    reply(languages[targetUser.lang || "id"].setlevel_success(targetUser.username, newLevel));
    break;
}

case "delitems": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    let username = args[0];
    let item = args[1]?.toLowerCase();
    let qty = parseInt(args[2]) || 1;
    let lang = user.lang || "id";

    if (!username || !item) 
        return reply(languages[lang].delitems_usage);

    let targetUser = Object.values(gardenDB).find(
        u => u.username?.toLowerCase() === username.toLowerCase()
    );
    if (!targetUser) return reply(languages[lang].delitems_not_found);

    let removed = 0;
    for (let i = 0; i < qty; i++) {
        let idx = targetUser.inventory.findIndex(it => it.name === item && it.type === "seed");
        if (idx !== -1) {
            targetUser.inventory.splice(idx, 1);
            removed++;
        }
    }

    saveDB();
    if (removed > 0) {
        reply(languages[lang].delitems_success(username, item, removed));
    } else {
        reply(languages[lang].delitems_none(username, item));
    }
    break;
}

case "delcoins": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    let username = args[0];
    let amount = parseInt(args[1]) || 0;
    let lang = user.lang || "id";

    if (!username || amount <= 0) 
        return reply(languages[lang].delcoins_usage);

    let targetUser = Object.values(gardenDB).find(
        u => u.username?.toLowerCase() === username.toLowerCase()
    );
    if (!targetUser) return reply(languages[lang].delcoins_not_found);

    targetUser.coins = Math.max(0, targetUser.coins - amount);
    saveDB();

    reply(languages[lang].delcoins_success(username, amount, targetUser.coins));
    break;
}

case "setcoins": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    let [username, amount] = args;

    if (!username || !amount) {
        return reply(languages[user.lang].setcoins_usage);
    }

    amount = parseInt(amount);
    if (isNaN(amount) || amount < 0) {
        return reply(languages[user.lang].setcoins_invalid);
    }

    let targetUser = Object.values(gardenDB).find(
        u => u.username?.toLowerCase() === username.toLowerCase()
    );

    if (!targetUser) {
        return reply(languages[user.lang].setcoins_notfound);
    }

    targetUser.coins = amount;
    updateQuestProgress(targetUser, "coins", amount);
    saveDB();

    reply(languages[user.lang].setcoins_success(username, amount));
    break;
}

case "maintenance": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    let option = args[0]?.toLowerCase();
    if (option === "on") {
        config.isMaintenance = true;
    } else if (option === "off") {
        config.isMaintenance = false;
    } else {
        return reply("❌ Usage: .maintenance on/off");
    }

    reply(languages[user.lang || "id"].maintenance_toggled(config.isMaintenance));
    break;
}

case "addcoins": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    let username = args[0];
    let amount = parseInt(args[1]);
    let lang = user.lang || "id";

    if (!username || isNaN(amount)) 
        return reply(languages[lang].addcoins_usage);

    let targetUser = Object.values(gardenDB).find(u => u.username?.toLowerCase() === username.toLowerCase());
    if (!targetUser) 
        return reply(languages[lang].addcoins_not_found);

    targetUser.coins = (targetUser.coins || 0) + amount;
    updateQuestProgress(targetUser, "coins", amount);
    saveDB();

    reply(languages[lang].addcoins_success(username, formatCoins(amount)));
    break;
}

case "additems": {
    if (!botAdmins.includes(senderNumber)) 
        return reply(languages[user.lang || "id"].not_admin);

    let username = args[0];
    let item = args[1]?.toLowerCase();
    let qty = parseInt(args[2]) || 1;
    let lang = user.lang || "id";

    if (!username || !item) 
        return reply(languages[lang].additems_usage);

    let targetUser = Object.values(gardenDB).find(
        u => u.username?.toLowerCase() === username.toLowerCase()
    );
    if (!targetUser) 
        return reply(languages[lang].additems_not_found);

    if (!shopList[item]) 
        return reply(languages[lang].additems_invalid);

    for (let i = 0; i < qty; i++) {
        let id;
        do { id = generateId(); } while (targetUser.inventory.find(i => i.id === id));

        let isMutation = shopList[item]?.isMutated ? true : false;

        targetUser.inventory.push({
            id,
            name: item,
            type: "seed",
            mutated: isMutation
        });
    }

    saveDB();
    reply(languages[lang].additems_success(username, item, qty));
    break;
}

case "me": {
    let user = gardenDB[senderNumber];
    let lang = user?.lang || "id";
    if (!user) return reply(languages[lang].user_not_found);

    let totalItems = 0;
    if (user.inventory) {
        totalItems = Object.keys(user.inventory).length;
    }
    
    let verifiedMark = user.verified ? " ☑️" : "";

    let profileText = `👤 ${languages[lang].profile_title}\n\n`;
    profileText += `🆔 ID: ${user.id}\n`;
    profileText += `📛 Username: ${user.username + verifiedMark}\n`;
    profileText += `💰 Coins: ${user.coins || 0}\n`;
    profileText += `⭐ Level: ${user.level || 1}\n`;
    profileText += `🌱 Garden Slots: ${user.gardenSlots}\n`;
    profileText += `👥 Friends: ${user.friends ? user.friends.length : 0}\n`;
    profileText += `🎒 Inventory Items: ${totalItems}\n`;
    profileText += `🌍 Language: ${user.lang || "id"}\n`;

    reply(profileText);
    break;
}

case "resetme": {
    let user = gardenDB[senderNumber];
    let lang = user?.lang || "id";

    if (!args[0]) {
        return reply(languages[lang].resetme_confirm);
    }

    if (args[0].toLowerCase() === "yes") {
        const oldId = user.id;
        const oldLang = user.lang;

        for (let u of Object.values(gardenDB)) {
            if (u.friends) {
                u.friends = u.friends.filter(fid => fid !== oldId);
            }
            if (u.pendingFriends) {
                u.pendingFriends = u.pendingFriends.filter(fid => fid !== oldId);
            }
        }

        gardenDB[senderNumber] = {
            id: oldId,
            username: generateUniqueUsername(),
            coins: 200,
            garden: {},
            inventory: [],
            friends: [],
            pendingFriends: [],
            lang: oldLang,
            gardenSlots: 3,
            slotLevel: 0,
            mutationsFound: [],
            level: 1,
            exp: 0,
            expToNext: 100,
            activeQuest: null,
            questExpire: 0,
            lastQuestTime: 0,
            pets: [],
            pendingHatch: [],
            maxPet: 8,
            maxInventory: 120,
            maxHatch: 5,
            maxSlotsGarden: 60,
            maxLevel: 100,
            maxLevelPet: 100,
            verified: false,
        };

        saveDB();
        return reply(languages[lang].resetme_success);
    } else {
        return reply(languages[lang].resetme_cancelled);
    }
}

case "id": {
    let user = gardenDB[senderNumber];
    let lang = user?.lang || "id";

    if (!user) {
        return reply(languages[lang].user_not_found);
    }
    
    let verifiedMark = user.verified ? " ☑️" : "";

    let text = `👤 ${user.username + verifiedMark}\n🆔 ID: ${user.id}`;
    reply(text);
    break;
}

case "requestfriends": case "rfriends": {
    let user = gardenDB[senderNumber];
    let lang = user?.lang || "id";

    if (!user.pendingFriends || user.pendingFriends.length === 0) {
        return reply(languages[lang].no_pending_requests);
    }

    let text = languages[lang].pending_requests_title;
    for (let pid of user.pendingFriends) {
        let p = Object.values(gardenDB).find(u => u.id === pid);
        if (p) {
          let verifiedMark = p.verified ? " ☑️" : "";
            text += languages[lang].pending_requests_entry(p.username + verifiedMark, p.id, p.coins);
        }
    }

    reply(text.trim());
    break;
}

case "addfriend": {
    let user = gardenDB[senderNumber];
    let lang = user.lang || "id";

    if (!args[0]) return reply(languages[lang].friend_add_usage);

    let target = findUserByIdOrName(args[0]);
    if (!target) return reply(languages[lang].friend_not_found);

    if (target.id === user.id) 
        return reply(languages[lang].friend_self);

    user.friends = user.friends || [];
    target.friends = target.friends || [];
    target.pendingFriends = target.pendingFriends || [];

    if (user.friends.includes(target.id)) {
        return reply(languages[lang].friend_already(target.username));
    }

    if (target.pendingFriends.includes(user.id)) {
        return reply(languages[lang].friend_already_request(target.username));
    }

    target.pendingFriends.push(user.id);
    saveDB();

    return reply(languages[lang].friend_request_sent(target.username));
}

case "f-accept": {
    let user = gardenDB[senderNumber];
    let lang = user?.lang || "id";

    if (!args[0]) return reply(languages[lang].faccept_usage);

    let target = findUserByIdOrName(args[0]);
    if (!target) return reply(languages[lang].user_not_found);

    user.pendingFriends = user.pendingFriends || [];
    user.friends = user.friends || [];
    target.friends = target.friends || [];

    if (!user.pendingFriends.includes(target.id)) {
        return reply(languages[lang].friend_request_not_found);
    }

    user.pendingFriends = user.pendingFriends.filter(fid => fid !== target.id);

    if (!user.friends.includes(target.id)) user.friends.push(target.id);
    if (!target.friends.includes(user.id)) target.friends.push(user.id);

    saveDB();

    return reply(languages[lang].friend_accept_success(target.username));
}

case "f-decline": {
    let user = gardenDB[senderNumber];
    let lang = user?.lang || "id";
    if (!args[0]) return reply(languages[lang].fdecline_usage);

    let target = findUserByIdOrName(args[0]);
    if (!target) return reply(languages[lang].user_not_found);

    if (!user.pendingFriends || !user.pendingFriends.includes(target.id)) {
        return reply(languages[lang].friend_request_not_found);
    }

    user.pendingFriends = user.pendingFriends.filter(fid => fid !== target.id);
    saveDB();

    reply(languages[lang].friend_decline_success(target.username));
    break;
}

case "delfriend": {
    let lang = user.lang || "id";
    if (!args[0]) return reply(languages[lang].delfriend_usage);

    let query = args.join(" ").toLowerCase();
    let target = Object.values(gardenDB).find(u =>
        u.id.toString() === query || u.username.toLowerCase() === query
    );

    if (!target) return reply(languages[lang].player_not_found);
    if (!user.friends.includes(target.id)) return reply(languages[lang].not_friend);

    user.friends = user.friends.filter(id => id !== target.id);
    saveDB();

    reply(languages[lang].delfriend_success(target.username));
    break;
}

case "listfriend": {
    let lang = user.lang || "id";
    if (!user.friends || user.friends.length === 0) {
        return reply(languages[lang].no_friends);
    }

    let text = languages[lang].listfriend_title;
    for (let fid of user.friends) {
        let f = Object.values(gardenDB).find(u => u.id === fid);
        if (f) {
          let verifiedMark = f.verified ? " ☑️" : "";
            text += languages[lang].listfriend_entry(
                f.username + verifiedMark,
                f.id,
                f.coins,
                f.level || 1
            );
        }
    }

    reply(text.trim());
    break;
}

case "player": {
    if (!args[0]) return reply(languages["id"].player_usage);

    let query = args.join(" ").toLowerCase();
    let foundUsers = [];

    if (/^\d{8}$/.test(query)) {
        let found = Object.values(gardenDB).find(u => u.id.toString() === query);
        if (found) foundUsers.push(found);
    } else {
        foundUsers = Object.values(gardenDB).filter(u =>
            u.username.toLowerCase().includes(query)
        );
    }

    if (foundUsers.length === 0) {
        let candidates = Object.values(gardenDB)
            .map(u => ({
                user: u,
                score: similarity(u.username.toLowerCase(), query)
            }))
            .sort((a, b) => b.score - a.score);

        if (candidates[0] && candidates[0].score > 0.4) {
            foundUsers.push(candidates[0].user);
        }
    }

    if (foundUsers.length === 0) {
        return reply(languages["id"].player_not_found);
    }

    let text = "";
    for (let u of foundUsers) {
        let lang = u.lang || "en";
        let verifiedMark = u.verified ? " ☑️" : "";
        text += languages[lang].player_info(
            u.username + verifiedMark,
            u.id,
            u.coins,
            u.gardenSlots,
            u.level || 1
        ) + "\n\n";
    }

    reply(text.trim());
    break;
}

case "upgradeslot":
case "tambahslot": {
    let user = gardenDB[senderNumber];
    let lang = user.lang || "id";

    user.slotLevel = user.slotLevel || 0;
    user.gardenSlots = user.gardenSlots || 3;

    let amount = parseInt(args[0]) || 1;
    if (![1, 3, 5, 10].includes(amount)) {
        return reply(languages[lang].invalid_slot_amount);
    }
    
    if (user.garden.length >= user.maxSlotsGarden) {
    return reply(languages[user.lang || "id"].max_garden(user.maxSlotsGarden));
    }

    let totalCost = 0;
    let tempLevel = user.slotLevel;
    let tempSlots = user.gardenSlots;

    for (let i = 0; i < amount; i++) {
        totalCost += Math.floor(500 * Math.pow(3, tempLevel));
        tempLevel += 1;
        tempSlots += 1;
    }

    if (user.coins < totalCost) {
        return reply(languages[lang].slots_remaining_coins(formatCoins(totalCost), formatCoins(user.coins)));
    }

    user.coins -= totalCost;
    user.slotLevel = tempLevel;
    user.gardenSlots = tempSlots;

    saveDB();

    reply(languages[lang].upgrade_slot_success_multi(amount, user.gardenSlots, formatCoins(totalCost), formatCoins(user.coins)));
    break;
}

case "leaderboard": case "lb": {
    let lang = user.lang || "id";

    let leadersLevel = getLevelLeaderboard(10);
    let text = `${languages[lang].leaderboard_level_title}\n\n`;
    if (leadersLevel.length === 0) {
        text += languages[lang].leaderboard_empty + "\n\n";
    } else {
        leadersLevel.forEach((p, i) => {
          let verifiedMark = p.verified ? " ☑️" : "";
            text += languages[lang].leaderboard_level_entry(
                i + 1,
                p.username + verifiedMark || "Unknown",
                p.level
            ) + "\n";
        });
        text += "\n";
    }

    let leadersCoins = getCoinsLeaderboard(10);
    text += `${languages[lang].leaderboard_coins_title}\n\n`;
    if (leadersCoins.length === 0) {
        text += languages[lang].leaderboard_empty;
    } else {
        leadersCoins.forEach((p, i) => {
          let verifiedMark = p.verified ? " ☑️" : "";
            text += languages[lang].leaderboard_coins_entry(
                i + 1,
                p.username + verifiedMark || "Unknown",
                p.coins
            ) + "\n";
        });
    }

    reply(text.trim());
    break;
}

case "transfer": case "kirim": {
    let user = gardenDB[senderNumber];
    const lang = user.lang || "id";

    if (args.length < 2) return reply(languages[lang].transfer_format);

    let query = args[0].toLowerCase();
    let targetUser;

    targetUser = Object.values(gardenDB).find(u => u.id && u.id.toString() === args[0]);

    if (!targetUser) {
        targetUser = Object.values(gardenDB).find(u =>
            u.username && u.username.toLowerCase() === query
        );
    }

    if (!targetUser) return reply(languages[lang].transfer_user_not_found);

    if ((targetUser.username && targetUser.username.toLowerCase() === (user.username || "").toLowerCase()) 
        || (targetUser.id && targetUser.id === user.id)) {
        return reply(languages[lang].transfer_self);
    }

    let amount = parseInt(args[1]);
    if (isNaN(amount) || amount <= 0) return reply(languages[lang].transfer_invalid_amount);

    if (user.coins < amount) return reply(languages[lang].transfer_not_enough);

    user.coins -= amount;
    targetUser.coins = (targetUser.coins || 0) + amount;

    saveDB();

    reply(
        languages[lang].transfer_success(
            amount, 
            targetUser.username || targetUser.id, 
            formatCoins(user.coins)
        )
    );
    break;
}

case "coins": case "koin": {
    let user = gardenDB[senderNumber];

    const lang = user.lang || "en";
    const text = languages[lang].coins_text(user.username, formatCoins(user.coins) || 0);

    reply(text);
}
    break;

case "language":
case "bahasa": {
    const newLang = args[0]?.toLowerCase();
    if (newLang !== "id" && newLang !== "en") {
        return reply("lang_invalid");
    }

    user.lang = newLang;
    saveDB();

    return reply("lang_success");
}

case "tanam":
case "plant": {
    if (args.length === 0) {
        return reply("tanam_invalid");
    }

    if (args[0] !== "all") {
        let id = args[0];
        let seedIndex = user.inventory.findIndex(i => i.id === id && i.type === "seed");
        if (seedIndex === -1) {
            return reply("tanam_not_found_seed");
        }

        if (Object.keys(user.garden).length >= user.gardenSlots) {
            return reply(languages[user.lang].no_garden_slot(user.gardenSlots));
        }

        let seed = user.inventory.splice(seedIndex, 1)[0];
        let data = shopList[seed.name];
        let now = Date.now();

        user.garden[id] = {
            id,
            name: seed.name,
            plantedAt: now,
            growTime: data.growTime,
            baseSell: data.baseSell,
            bonusSell: data.bonusSell,
            kg: 0,
            lastUpdate: now,
            mutated: false,
            nextStepAt: now + getRandomInt(data.minStep, data.maxStep),
            mutationChecked: false,
        };

        let status = getPlantStatus(user.garden[id], user);
        updateQuestProgress(user, "plant");
        saveDB();

        return reply("tanam_success", seed.name, id, status.progress, status.kg, status.totalValue);
    }

    if (args[0] === "all") {
        if (!args[1]) {
            return reply("tanam_all_need_name");
        }

        let targetName = args[1];
        let planted = 0;

        for (let i = user.inventory.length - 1; i >= 0; i--) {
            let item = user.inventory[i];
            if (item.type === "seed" && item.name === targetName) {
                if (Object.keys(user.garden).length >= user.gardenSlots) break;

                let data = shopList[item.name];
                let now = Date.now();

                user.garden[item.id] = {
                    id: item.id,
                    name: item.name,
                    plantedAt: now,
                    growTime: data.growTime,
                    baseSell: data.baseSell,
                    bonusSell: data.bonusSell,
                    kg: 0,
                    lastUpdate: now,
                    mutated: false,
                    nextStepAt: now + getRandomInt(data.minStep, data.maxStep),
                    mutationChecked: false,
                };

                user.inventory.splice(i, 1);
                planted++;
            }
        }
        
        updateQuestProgress(user, "plant", planted);
        saveDB();
        return planted > 0
            ? reply("tanam_all_success", targetName, planted)
            : reply("tanam_all_none", targetName);
    }

    break;
}

case "rename": {
    const user = gardenDB[senderNumber];
    if (!args[0]) return reply(languages[user.lang].rename_invalid);

    const newName = args.join(" ").trim();

    if (newName.length < 3 || newName.length > 20) {
        return reply(languages[user.lang].rename_invalid_length);
    }

    const isTaken = Object.values(gardenDB).some(
        u => u.username?.toLowerCase() === newName.toLowerCase()
    );
    if (isTaken) return reply(languages[user.lang].rename_taken);

    const oldName = user.username;
    user.username = newName;
    saveDB();

    reply(languages[user.lang].rename_success(oldName, newName));
    break;
}

case "resetall": {
    let lang = gardenDB[senderNumber]?.lang || "id";

    if (!botAdmins.includes(senderNumber)) {
        return reply("not_admin");
    }

    gardenDB = {};

    if (fs.existsSync(dbFile)) {
        fs.unlinkSync(dbFile);
    }

    fs.writeFileSync(dbFile, JSON.stringify({}, null, 2));

    reply("reset_success");

    setTimeout(() => {
        process.exit(0);
    }, 1500);

    break;
}
          
case "shop": case "toko": {
    const user = gardenDB[senderNumber];
    const lang = user.lang || "id";

    const now = Date.now();
    const refreshInterval = 5 * 60 * 1000;
    const shopData = gardenDB.global.shop;

    if (now - shopData.lastRefresh >= refreshInterval) {
        shopData.items = Object.entries(shopList)
            .filter(([_, data]) => !data.isMutated && data.price > 0)
            .map(([name, data]) => ({
                name,
                price: data.price,
                growTime: data.growTime,
                stock: Math.floor(Math.random() * 51)
            }));

        shopData.lastRefresh = now;
        saveDB();
    }

    let remaining = Math.max(0, Math.floor((shopData.lastRefresh + refreshInterval - now) / 60000));

    if (!shopData.items || shopData.items.length === 0) {
        return reply(languages[lang].shop_empty + "\n" + languages[lang].shop_refresh_in(remaining));
    }

    let list = shopData.items
        .map(item => languages[lang].shop_item(item.name, formatCoins(item.price), item.growTime / 60000, item.stock))
        .join("");

    reply(languages[lang].shop_list + list + "\n" + languages[lang].shop_refresh_in(remaining));
    break;
}
        
case "buy": case "beli": {
    let user = gardenDB[senderNumber];
    let lang = user.lang || "id";

    if (args.length === 0) {
        if (gardenDB.global.shop.items.length === 0) {
            return reply(languages[lang].shop_empty);
        }

        let shopListStr = gardenDB.global.shop.items
    .map((item, idx) => {
        return languages[lang].shop_item(
            `${idx + 1}. ${item.name}`,
            formatCoins(item.price),
            item.growTime / 60000,
            item.stock
        );
    })
    .join("");

        return reply(languages[lang].shop_list + shopListStr);
    }

let input = args[0].toLowerCase();
let quantity = parseInt(args[1]) || 1;

let data;
if (!isNaN(parseInt(input))) {
    let index = parseInt(input) - 1;
    data = gardenDB.global.shop.items[index];
} else {
    data = gardenDB.global.shop.items.find(i => i.name.toLowerCase() === input);
}

if (!data) {
    return reply(languages[lang].not_found_item);
}

    if (data.price === 0) {
        return reply(languages[lang].cannot_buy_mutation(data.name));
    }

    if (user.inventory.length + quantity > user.maxInventory) {
        return reply(languages[lang].max_inventory(user.maxInventory));
    }

    let totalCost = data.price * quantity;
    if (user.coins < totalCost) {
        return reply(languages[lang].insufficient_coins(data.name, formatCoins(totalCost)));
    }

if (data.stock <= 0) {
    return reply(languages[lang].out_of_stock(data.name));
}

if (quantity > data.stock) {
    return reply(languages[lang].not_enough_stock(data.name, data.stock));
}


    user.coins -= totalCost;
    data.stock -= quantity;
    
    let ids = [];
    for (let i = 0; i < quantity; i++) {
        let id;
        do {
            id = generateId();
        } while (user.inventory.some(inv => inv.id === id));
        
        user.inventory.push({
            id,
            name: data.name,
            type: "seed"
        });
        ids.push(id);
    }

saveDB();
return reply(
    languages[lang].buy_success_multi(
        data.name,
        quantity,
        formatCoins(totalCost),
        ids.join(", "),
        formatCoins(user.coins),
        data.stock
    )
);
    break;
}

case "inventory": case "inv": case "inventori": {
        let user = gardenDB[senderNumber];
        if (!user || !user.inventory || user.inventory.length === 0) {
            return reply(languages[user.lang || "id"].inventory_empty);
        }

        let lang = user.lang || "id";
        let text = languages[lang].inventory_title(user.username);

for (let item of user.inventory) {
    let itemName = item.mutated ? `✨ ${item.name} [MUTATED]` : item.name;
    text += `🌱 ${itemName} (ID: ${item.id})\n`;
    if (item.type === "harvest") {
        text += `${languages[lang].weight_label}: ${item.kg}\n`;
        text += `${languages[lang].value_label}: ${item.totalValue.toFixed(0)} ${languages[lang].coins_label}\n\n`;
    } else {
        text += `${languages[lang].type_label}: ${item.type}\n\n`;
    }
}

        text += `${languages[lang].coins_label}: ${formatCoins(user.coins)} ${languages[lang].coins_label}`;

        reply(text);
        break;
    }
    
case "garden": case "kebun": {
    let user = gardenDB[senderNumber];

    user.gardenSlots = user.gardenSlots || 3;
    let usedSlots = Object.keys(user.garden || {}).length;

    if (!user.garden || usedSlots === 0) {
        let lang = user.lang || "id";
        let seedCount = user.inventory?.filter(i => i.type === "seed").length || 0;

        if (seedCount > 0) {
            return reply(
                `${languages[lang].garden_empty_with_seed(seedCount)}\n\n`
            );
        } else {
            return reply(languages[lang].garden_empty);
        }
    }

    let text = "";
    let boostPercent = 0;

    for (let [id, plant] of Object.entries(user.garden)) {    
        let status = getPlantStatus(plant, user);    
        text += languages[user.lang || "id"].garden_info(status, id);

        if (status.bonusPercent && status.bonusPercent > 0) {
            boostPercent = status.bonusPercent;
        }
    }    

    if (boostPercent > 0) {
        text += `\n👥 Friend Boost: +${boostPercent}%\n`;
    }
    
    text += `\n📦 Slots: ${usedSlots}/${user.gardenSlots}\n`;
    text += `💰 ${formatCoins(user.coins)} ${user.lang === "id" ? "koin" : "coins"}`;

    reply(text);    
    break;
}

case "sell": case "jual": {
    const user = gardenDB[senderNumber];
    if (!user.inventory || user.inventory.length === 0) 
        return reply("inventory_empty");

    if (args[0]?.toLowerCase() === "all") {
        let totalCoin = 0;
        user.inventory = user.inventory.filter(item => {
            if (item.type === "harvest") {
                totalCoin += Math.round(item.totalValue);
                return false;
            }
            return true;
        });

        user.coins = Math.round((user.coins || 0) + totalCoin);
        updateQuestProgress(user, "coins", totalCoin);
        saveDB();

        return reply("sell_success_all", formatCoins(totalCoin), formatCoins(user.coins));
    }

    const id = args[0];
    const index = user.inventory.findIndex(i => i.id === id && i.type === "harvest");
    if (index === -1) return reply("sell_not_found");

    const plant = user.inventory.splice(index, 1)[0];
    const earned = Math.round(plant.totalValue);
    
    user.coins = Math.round((user.coins || 0) + earned);
    updateQuestProgress(user, "coins", earned);
    saveDB();
    
    let extraNote = plant.mutated ? " (✨ Mutated!)" : "";
    
    reply("sell_success", plant.name + extraNote, id, formatCoins(earned), formatCoins(user.coins));
    break;
}

case "collect": case "panen": {
    const user = gardenDB[senderNumber];
    if (!user || !user.garden) return reply("collect_no_garden");
    
    let doubleExpPlants = [];
    let doubleCoinPlants = [];
    let duplicatePlants = [];
    let bonusKgPlants = [];
    
    let activePet = user.pets ? user.pets.find(p => p.equipped) : null;
    let petEffects = getPetEffects(activePet);

    if (args[0] && args[0].toLowerCase() === "all" && args[1]) {
        const targetPlant = args[1].toLowerCase();
        let harvested = [];

        for (let [id, plant] of Object.entries(user.garden)) {
            const status = getPlantStatus(plant, user);
            if (!status || !status.readyEmoji) continue;
            if (status.name.toLowerCase() !== targetPlant) continue;

            let kg = Number(status.kg.toFixed(2));
            let value = status.totalValue;

            if (petEffects.bonusKg && Math.random() * 100 < petEffects.bonusKg) {
              let extraKg = kg * 0.80;
              kg += extraKg;
              bonusKgPlants.push(status.name);
            }

            let expGain = Math.round(kg * 2);
            if (petEffects.doubleExp && Math.random() * 100 < petEffects.doubleExp) {
              expGain *= 2;
              doubleExpPlants.push(status.name);
            }

            let result = addExp(user, expGain);
            if (result.leveledUp) {
                reply(languages[user.lang || "id"].level_up(user.level, result.rewards));
            }

            if (petEffects.doubleCoins && Math.random() * 100 < petEffects.doubleCoins) {
              value *= 2;
              doubleCoinPlants.push(status.name);
            }

            if (!user.inventory) user.inventory = [];
            let harvestId;
            do { harvestId = generateId(); } while (user.inventory.find(i => i.id === harvestId));
            
            if (user.inventory.length >= user.maxInventory) {
              return reply(languages[user.lang || "id"].max_inventory(user.maxInventory));
            }

            user.inventory.push({
                id: harvestId,
                name: status.name,
                type: "harvest",
                kg,
                totalValue: Math.round(value),
                mutated: status.mutated || false
            });

            if (petEffects.duplicate && Math.random() * 100 < petEffects.duplicate) {
              let dupId;
              do { dupId = generateId(); } while (user.inventory.find(i => i.id === dupId));
              user.inventory.push({
                id: dupId,
                name: status.name,
                type: "harvest",
                kg,
                totalValue: Math.round(value),
                mutated: status.mutated || false
              });
              duplicatePlants.push(status.name);
            }

            if (status.mutated) {
                if (!user.mutationsFound.map(m => m.toLowerCase()).includes(status.name.toLowerCase())) {
                    user.mutationsFound.push(status.name);
                    saveDB();
                }
                harvested.push(`🎉 *${status.name}* (mutated) [${id}]`);
            } else {
                harvested.push(`✅ ${status.name} [${id}]`);
            }

            delete user.garden[id];
        }
        
        let effectMessages = [];

if (bonusKgPlants.length > 0) {
  effectMessages.push(
    `⚖️ Pet Effect! Berat panen ${[...new Set(bonusKgPlants)].join(", ")} bertambah +80%`
  );
}
if (doubleExpPlants.length > 0) {
  effectMessages.push(
    `⭐ Pet Effect! Exp panen ${[...new Set(doubleExpPlants)].join(", ")} jadi dobel!`
  );
}
if (doubleCoinPlants.length > 0) {
  effectMessages.push(
    `💰 Pet Effect! Value panen ${[...new Set(doubleCoinPlants)].join(", ")} jadi dobel!`
  );
}
if (duplicatePlants.length > 0) {
  effectMessages.push(
    `🌿 Pet Effect! Duplicate ${[...new Set(duplicatePlants)].join(", ")} berhasil!`
  );
}

if (effectMessages.length > 0) {
  reply(effectMessages.join("\n"));
}
        
        saveDB();
        if (harvested.length === 0) return reply("collect_none_ready");
        
        updateQuestProgress(user, "harvest", harvested.length);
        return reply("collect_all_success", harvested.join("\n"));
    }

    if (args[0] && args[0].toLowerCase() === "all") {
        let harvested = [];
        for (let [id, plant] of Object.entries(user.garden)) {
            const status = getPlantStatus(plant, user);
            if (!status || !status.readyEmoji) continue;

            let kg = Number(status.kg.toFixed(2));
            let value = status.totalValue;
            
            if (petEffects.bonusKg && Math.random() * 100 < petEffects.bonusKg) {
              let extraKg = kg * 0.25;
              kg += extraKg;
              bonusKgPlants.push(status.name);
            }

            let expGain = Math.round(kg * 2);
            if (petEffects.doubleExp && Math.random() * 100 < petEffects.doubleExp) {
              expGain *= 2;
              doubleExpPlants.push(status.name);
            }

            let result = addExp(user, expGain);
            if (result.leveledUp) {
                reply(languages[user.lang || "id"].level_up(user.level, result.rewards));
            }

            if (petEffects.doubleCoins && Math.random() * 100 < petEffects.doubleCoins) {
              value *= 2;
              doubleCoinPlants.push(status.name);
            }

            if (!user.inventory) user.inventory = [];
            let harvestId;
            do { harvestId = generateId(); } while (user.inventory.find(i => i.id === harvestId));
            
            if (user.inventory.length >= user.maxInventory) {
              return reply(languages[user.lang || "id"].max_inventory(user.maxInventory));
            }
            
            user.inventory.push({
                id: harvestId,
                name: status.name,
                type: "harvest",
                kg,
                totalValue: Math.round(value),
                mutated: status.mutated || false
            });
            
            if (petEffects.duplicate && Math.random() * 100 < petEffects.duplicate) {
              let dupId;
              do { dupId = generateId(); } while (user.inventory.find(i => i.id === dupId));
              user.inventory.push({
                id: dupId,
                name: status.name,
                type: "harvest",
                kg,
                totalValue: Math.round(value),
                mutated: status.mutated || false
              });
              duplicatePlants.push(status.name);
            }


            if (status.mutated) {
                if (!user.mutationsFound.map(m => m.toLowerCase()).includes(status.name.toLowerCase())) {
                    user.mutationsFound.push(status.name);
                    saveDB();
                }
                harvested.push(`🎉 *${status.name}* (mutated) [${id}]`);
            } else {
                harvested.push(`✅ ${status.name} [${id}]`);
            }

            delete user.garden[id];
        }
        
        let effectMessages = [];

if (bonusKgPlants.length > 0) {
  effectMessages.push(
    `⚖️ Pet Effect! Berat panen ${[...new Set(bonusKgPlants)].join(", ")} bertambah +80%`
  );
}
if (doubleExpPlants.length > 0) {
  effectMessages.push(
    `⭐ Pet Effect! Exp panen ${[...new Set(doubleExpPlants)].join(", ")} jadi dobel!`
  );
}
if (doubleCoinPlants.length > 0) {
  effectMessages.push(
    `💰 Pet Effect! Value panen ${[...new Set(doubleCoinPlants)].join(", ")} jadi dobel!`
  );
}
if (duplicatePlants.length > 0) {
  effectMessages.push(
    `🌿 Pet Effect! Duplicate ${[...new Set(duplicatePlants)].join(", ")} berhasil!`
  );
}

if (effectMessages.length > 0) {
  reply(effectMessages.join("\n"));
}
        
        saveDB();
        if (harvested.length === 0) return reply("collect_none_ready");

        updateQuestProgress(user, "harvest", harvested.length);
        return reply("collect_all_success", harvested.join("\n"));
    }

    if (args.length === 0) return reply("collect_invalid");
    const id = args[0];
    if (!user.garden[id]) return reply("collect_not_found", id);

    const plant = user.garden[id];
    const status = getPlantStatus(plant, user);

    if (!status) return reply("collect_not_found", id);
    if (!status.readyEmoji)
        return reply("collect_not_ready", status.name, id, status.progress);

    let kg = Number(status.kg.toFixed(2));
    let value = status.totalValue;

    if (petEffects.bonusKg && Math.random() * 100 < petEffects.bonusKg) {
              let extraKg = kg * 0.25;
              kg += extraKg;
              Berat.push(status.name);
            }

    let expGain = Math.round(kg * 2);
    if (petEffects.doubleExp && Math.random() * 100 < petEffects.doubleExp) {
              expGain *= 2;
              doubleExpPlants.push(status.name);
            }

    let result = addExp(user, expGain);
    if (result.leveledUp) {
        reply(languages[user.lang || "id"].level_up(user.level, result.rewards));
    }

    if (petEffects.doubleCoins && Math.random() * 100 < petEffects.doubleCoins) {
              value *= 2;
              doubleCoinPlants.push(status.name);
            }

    if (!user.inventory) user.inventory = [];
    let harvestId;
    do { harvestId = generateId(); } while (user.inventory.find(i => i.id === harvestId));
    
   if (user.inventory.length >= user.maxInventory) {
    return reply(languages[user.lang || "id"].max_inventory(user.maxInventory));
} 

    user.inventory.push({
        id: harvestId,
        name: status.name,
        type: "harvest",
        kg,
        totalValue: Math.round(value),
        mutated: status.mutated || false
    });

    if (petEffects.duplicate && Math.random() * 100 < petEffects.duplicate) {
              let dupId;
              do { dupId = generateId(); } while (user.inventory.find(i => i.id === dupId));
              user.inventory.push({
                id: dupId,
                name: status.name,
                type: "harvest",
                kg,
                totalValue: Math.round(value),
                mutated: status.mutated || false
              });
              duplicatePlants.push(status.name);
            }
            
let effectMessages = [];

if (bonusKgPlants.length > 0) {
  effectMessages.push(`⚖️ Pet Effect! Berat panen ${status.name} bertambah +25%`);
}
if (doubleExpPlants.length > 0) {
  effectMessages.push(`⭐ Pet Effect! Exp panen ${status.name} jadi dobel!`);
}
if (doubleCoinPlants.length > 0) {
  effectMessages.push(`💰 Pet Effect! Value panen ${status.name} jadi dobel!`);
}
if (duplicatePlants.length > 0) {
  effectMessages.push(`🌿 Pet Effect! Duplicate ${status.name} berhasil!`);
}

if (effectMessages.length > 0) {
  reply(effectMessages.join("\n"));
}

    delete user.garden[id];
    updateQuestProgress(user, "harvest");
    saveDB();

    if (status.mutated) {
        if (!user.mutationsFound.map(m => m.toLowerCase()).includes(status.name.toLowerCase())) {
            user.mutationsFound.push(status.name);
            saveDB();
        }
        reply(languages[user.lang || "id"].mutate_success(status.name, harvestId));
    }

    reply("collect_success", status.name, id, kg, formatCoins(value));
    break;
}

case "mutations": {
    let user = gardenDB[senderNumber];
    let lang = user.lang || "id";

    user.mutationsFound = user.mutationsFound || [];

    let totalMutations = 0;
    for (let [fruit, data] of Object.entries(shopList)) {
        if (data.mutations) {
            totalMutations += data.mutations.length;
        }
    }

    let discovered = user.mutationsFound.length;
    let text = `🌱 Mutation Progress: ${discovered}/${totalMutations}\n\n`;

    for (let [fruit, data] of Object.entries(shopList)) {
        if (!data.mutations) continue;
        for (let mut of data.mutations) {
            let target = mut.fruit;
            let found = user.mutationsFound.includes(target) ? "✅" : "❌";
            text += `${capitalize(fruit)} → ${capitalize(target)} ${found}\n`;
        }
    }

    reply(text);
    break;
}
            default:
        }
    } catch (err) {
        console.log(require("util").format(err));
    }
};

let file = require.resolve(__filename)
require('fs').watchFile(file, () => {
  require('fs').unwatchFile(file)
  console.log('\x1b[0;32m'+__filename+' \x1b[1;32mupdated!\x1b[0m')
  delete require.cache[file]
  require(file)
})
