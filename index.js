require("dotenv").config();

const {
    Client,
    GatewayIntentBits,
    SlashCommandBuilder,
    REST,
    Routes
} = require("discord.js");

const {
    joinVoiceChannel,
    getVoiceConnection
} = require("@discordjs/voice");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates
    ]
});

client.once("ready", async () => {
    console.log(`Logged in as ${client.user.tag}`);

    const commands = [
        new SlashCommandBuilder()
            .setName("join")
            .setDescription("Join your voice channel"),

        new SlashCommandBuilder()
            .setName("leave")
            .setDescription("Leave voice channel")
    ];

    const rest = new REST({ version: "10" })
        .setToken(process.env.TOKEN);

    await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        { body: commands }
    );

    console.log("Commands registered.");
});

client.on("interactionCreate", async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === "join") {
        const channel = interaction.member.voice.channel;

        if (!channel) {
            return interaction.reply({
                content: "Join a voice channel first.",
                ephemeral: true
            });
        }

        joinVoiceChannel({
            channelId: channel.id,
            guildId: channel.guild.id,
            adapterCreator: channel.guild.voiceAdapterCreator,
            selfDeaf: true
        });

        await interaction.reply(
            `Joined ${channel.name}`
        );
    }

    if (interaction.commandName === "leave") {
        const connection = getVoiceConnection(
            interaction.guild.id
        );

        if (connection) {
            connection.destroy();
        }

        await interaction.reply("Disconnected.");
    }
});

client.login(process.env.TOKEN);