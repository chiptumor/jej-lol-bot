import * as Discord from "discord.js";
import * as Dotenv from "dotenv";
import { getPost } from "./get-post.js";
import { commands } from "./commands.js";

Dotenv.config();

// client

const client = new Discord.Client({ intents: [
    Discord.GatewayIntentBits.Guilds,
    Discord.GatewayIntentBits.GuildMessages,
    Discord.GatewayIntentBits.MessageContent
]});

client.on(Discord.Events.InteractionCreate, function onCommand(interaction) {
    commands[interaction.commandName](interaction);
});
client.on(Discord.Events.MessageCreate, function onMessage(message) {
    if (!message.content.match(/^::/m)) return;

    getPost(message.content.match(/^::+(.*)/m)[1])
    .then(response => message.channel.send(response))
    .catch(() => console.info("couldn't reply:", message.channelId));
});

client.login(process.env.TOKEN);
