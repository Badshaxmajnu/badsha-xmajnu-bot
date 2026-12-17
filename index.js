const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const sock = makeWASocket({
    logger: pino({ level: 'silent' }),
    auth: state,
    printQRInTerminal: true
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) startBot();
    } else if (connection === 'open') {
      console.log('BADSHA X MAJNU BOT ON HO GAYA');
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    const from = msg.key.remoteJid;

    if (text === '.menu') {
      await sock.sendMessage(from, { text: '*BADSHA X MAJNU BOT*\n\n.menu - ye list\n.alive - bot zinda hai?\n.owner - malik ka naam\n.ping - bot tez hai?' });
    }
    if (text === '.alive') {
      await sock.sendMessage(from, { text: 'Main zinda hon! BADSHA X MAJNU BOT on hai' });
    }
    if (text === '.owner') {
      await sock.sendMessage(from, { text: 'Mera Malik: BADSHA X MAJNU' });
    }
    if (text === '.ping') {
      await sock.sendMessage(from, { text: 'Pong! Bot tez chal raha hai' });
    }
  });

  if (!sock.authState.creds.registered) {
    const number = process.env.NUMBER || '923000000000';
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(number);
        console.log('TUMHARA PAIR CODE: ' + code);
      } catch (e) { console.log('Pair code nahi mila'); }
    }, 3000);
  }
}
startBot();
