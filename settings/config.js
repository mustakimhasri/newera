const fs = require('fs')

const config = {
    owner: "-",
    botNumber: "-",
    setPair: "K1UU1212",
    thumbUrl: "https://github.com/kiuur.png",
    session: "sessions",
    version: "v1.0",
    status: {
        public: true,
        terminal: true,
        reactsw: false
    },
    isMaintenance: false,
    message: {
        owner: "no, this is for owners only",
        group: "this is for groups only",
        admin: "this command is for admin only",
        private: "this is specifically for private chat"
    },
    settings: {
        title: "-!!",
        packname: 'Grow A Garden',
        description: "this script was created by -",
        author: '-',
        footer: "wait what?!"
    },
    newsletter: {
        name: "Hann Universe!!",
        id: "-"
    },
    socialMedia: {
        YouTube: "https://youtube.com/@-",
        GitHub: "https://github.com/-",
        Telegram: "https://t.me/-",
        ChannelWA: "https://whatsapp.com/channel/-"
    }
}

module.exports = config;

let file = require.resolve(__filename)
require('fs').watchFile(file, () => {
  require('fs').unwatchFile(file)
  console.log('\x1b[0;32m'+__filename+' \x1b[1;32mupdated!\x1b[0m')
  delete require.cache[file]
  require(file)
})
