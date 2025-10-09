const chalk = require("chalk");

exports.konek = async ({ client, update, clientstart, DisconnectReason, Boom }) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
        let reason = new Boom(lastDisconnect?.error)?.output.statusCode;
        if (reason === DisconnectReason.badSession) {
            console.log(`bad session file, please delete session and scan again`);
            process.exit();
        } else if (reason === DisconnectReason.connectionClosed) {
            console.log("connection closed, reconnecting....");
            clientstart();
        } else if (reason === DisconnectReason.connectionLost) {
            console.log("connection lost from server, reconnecting...");
            clientstart();
        } else if (reason === DisconnectReason.connectionReplaced) {
            console.log("connection replaced, another new session opened, please restart bot");
            process.exit();
        } else if (reason === DisconnectReason.loggedOut) {
            console.log(`device loggedout, please delete folder session and scan again.`);
            process.exit();
        } else if (reason === DisconnectReason.restartRequired) {
            console.log("restart required, restarting...");
            clientstart();
        } else if (reason === DisconnectReason.timedOut) {
            console.log("connection timedout, reconnecting...");
            clientstart();
        } else {
            console.log(`unknown disconnectReason: ${reason}|${connection}`);
            clientstart();
        }
    } else if (connection === "open") {
        client.newsletterFollow("120363280576631666@newsletter")
const spinnerFrames = ["⠋","⠙","⠹","⠸","⠼","⠴","⠦","⠧","⠇","⠏"];
const colors = [chalk.cyan, chalk.green, chalk.yellow, chalk.magenta, chalk.red, chalk.blue];
let i = 0;
let colorIndex = 0;

setInterval(() => {
  const frame = spinnerFrames[i];
  const color = colors[colorIndex];
  
  process.stdout.write(
    "\r" + color.bold(`${frame} Michelle RPG dibuat oleh Hann Universe!!`)
  );

  i = (i + 1) % spinnerFrames.length;

  if (i === 0) {
    colorIndex = (colorIndex + 1) % colors.length;
  }
}, 100);
    }
}
