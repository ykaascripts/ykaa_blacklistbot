const { Client, GatewayIntentBits, EmbedBuilder, REST, Routes, SlashCommandBuilder } = require('discord.js');

const TOKEN = 'BOTTOKEN'; 
const CLIENT_ID = 'CLIENTID'; 
const BLACKLIST_CHANNEL_ID = 'BLACKLISTCHANNEL'; 
const BLACKLIST_ROLE_ID = 'BLACKLISTROLE';

const client = new Client({ 
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] 
});

const commands = [
    new SlashCommandBuilder()
        .setName('blacklist')
        .setDescription('Adds the blacklist role to the user.')
        .addUserOption(option => option.setName('player').setDescription('Who do you want to blacklist?').setRequired(true))
        .addStringOption(option => option.setName('reason').setDescription('The reason for the blacklist')),
].map(command => command.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
    try {
        console.log('🔄 Registering slash commands...');
        await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
        console.log('✅ Commands registered!');
    } catch (error) {
        console.error(error);
    }
})();

client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    if (interaction.commandName === 'blacklist') {
        if (!interaction.member.permissions.has('Administrator')) {
            return interaction.reply({ content: 'You do not have permission to perform this command.!', ephemeral: true });
        }

        const target = interaction.options.getMember('target');
        const reason = interaction.options.getString('reason') || 'One day Ill realy fuck your sister';
        const logChannel = interaction.guild.channels.cache.get(BLACKLIST_CHANNEL_ID);

        if (!target) return interaction.reply({ content: 'User not found on the server.', ephemeral: true });
        if (!logChannel) return interaction.reply({ content: 'Error: Cant find the login room!', ephemeral: true });

        const blacklistEmbed = new EmbedBuilder()
            .setColor(0xff0000) 
            .setDescription(`<@${target.id}> has been successfully added to our **blacklist**! 🚫`)
            .addFields(
                { name: 'Reason', value: `\`\`\`${reason}\`\`\`` },
                { name: 'Bonus', value: 'Congratulations, you ve made it this far to be **Retard of the Day**! 🤡' }
            )
            .setFooter({ 
                text: `! ${interaction.user.username} | Admin • ${interaction.user.id}`, 
                iconURL: interaction.user.displayAvatarURL() 
            });

        try {
            await target.roles.add(BLACKLIST_ROLE_ID); 
            
            await logChannel.send({ embeds: [blacklistEmbed] });
            await interaction.reply({ content: `User ${target.user.tag} Got role Blacklist.`, ephemeral: true });
        } catch (err) {
            console.error(err);
            await interaction.reply({ content: 'Error: Unable to edit roles for this user. Does the bot have a higher role than the target?', ephemeral: true });
        }
    }
});

client.login(TOKEN);