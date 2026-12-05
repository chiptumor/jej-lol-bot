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

await client.login(process.env.TOKEN);

client.on(Discord.Events.InteractionCreate, function onCommand(interaction) {
  try {
    commands[interaction.commandName](interaction);
  } catch (error) {
    console.warn("uncaught interaction error:", error);
  }
});
client.on(Discord.Events.MessageCreate, function onMessage(message) {
  try {
    if (!message.content.match(/^::/m)) return;

    if (message.author.id === "617890440146059268") {
      const ids = [
        "36596", "36722", "36786", "36788", "36792", "36820", "36696", "36997",
      ];
      const id = ids[Math.floor(Math.random() * ids.length)];
      message.channel.send(await getPost(`id:${id}`);
      return;
    }

    await getPost(message.content.match(/^::+(.*)/m)[1])
      .then(response => message.channel.send(response)
        .catch(() => null)
      );
  } catch (error) {
    console.warn("uncaught message error:", error);
  }
});

const chiptumor = await client.users.fetch("1346147093584019467");
client.on(Discord.Events.Error, function onError(error) {
  console.error(error);
  chiptumor.send(
`error caught:
\`\`\`json
${JSON.stringify(error, null, 2)}
\`\`\``
  );
});
