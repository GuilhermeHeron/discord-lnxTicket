require('dotenv').config();
const discord = require('discord.js');
const { ticketChannelId, adminChannelId, ticketPrefix } = require('./config.json');


const bot = new discord.Client({
	intents: [
		discord.GatewayIntentBits.DirectMessages,
		discord.GatewayIntentBits.Guilds,
		discord.GatewayIntentBits.GuildBans,
		discord.GatewayIntentBits.GuildMessages,
		discord.GatewayIntentBits.MessageContent,
	],
	partials: [discord.Partials.Channel],
});

bot.on('ready', () => {
	const status = [
		''];
	i = 0;
	bot.user.setActivity(status[0]);
	setInterval(() => bot.user.setActivity(`${status[i++ % status.length]}`, {
		type: 'PLAYING',
	}), 1000 * 60 * 15);
	bot.user.setStatus('online');
	console.log('😍 ' + bot.user.username + ' started working!');
});

bot.on('messageCreate', async (msg) => {
	if (msg.author.bot) return;
	if (!msg.member.permissions.has('Administrator')) return;
	if (msg.channel.type === 'dm') return;

	const prefix = ticketPrefix;

	if (!msg.content.startsWith(prefix)) return;
	const ticketChannel = bot.channels.cache.find(channel => channel.id === ticketChannelId);
	msg.delete();
	const row = new discord.ActionRowBuilder()
		.addComponents(
			new discord.ButtonBuilder()
				.setCustomId('ticket')
				.setLabel('Criar Ticket')
				.setStyle('Success'),
		);

	const embed = new discord.EmbedBuilder()
		.setColor('#993399')
		.setImage('https://media.discordapp.net/attachments/1125258967686324274/1125858148591353996/Ticket1.png?width=1020&height=430')
		.setAuthor({ name: 'Criar ticket', iconURL: 'https://cdn.discordapp.com/attachments/1125258967686324274/1125858301373063188/Logo_LnX.png', url: 'https://discord.gg/RrRpDfvpUn' })
		.setURL('https://discord.com/invite/dX5RtYepjp')
		.setDescription('Para dúvidas, suporte, contato profissional, orçamentos e compras.')
		.setFooter({ text: 'LnX © 2023', iconURL: 'https://cdn.discordapp.com/attachments/1125258967686324274/1125858301373063188/Logo_LnX.png' });

	ticketChannel.send({ ephemeral: true, embeds: [embed], components: [row] });
});

bot.on('interactionCreate', async interaction => {
	if (interaction.customId === 'ticket') {
		if (!interaction.isButton()) return;
		const guild = bot.guilds.cache.get(interaction.guild.id);
		const guildChannels = guild.channels.cache;
		const userFirstName = interaction.user.username.split(' ')[0].toLowerCase();
		const interactionChannelName = `ticket-${userFirstName}`;
		const adminAlertChannel = bot.channels.cache.find(channel => channel.id === adminChannelId);
		const errorEmbed = new discord.EmbedBuilder()
			.setDescription('❌ Você já possui um ticket aberto! Encerre o ticket atual para poder abrir um novo.')
			.setColor('#993399')
			.setFooter({ text: 'LnX © 2023', iconURL: 'https://cdn.discordapp.com/attachments/1125258967686324274/1125858301373063188/Logo_LnX.png' });

		const sucessEmbed = new discord.EmbedBuilder()
			.setDescription('✅ Você foi mencionado no canal correspondente ao seu ticket.')
			.setColor('#993399')
			.setFooter({ text: 'LnX © 2023', iconURL: 'https://cdn.discordapp.com/attachments/1125258967686324274/1125858301373063188/Logo_LnX.png' });

		const adminMessage = new discord.EmbedBuilder()
			.setDescription(`🌹 Um ticket foi aberto! ${interaction.user.id}`)
			.addFields([
				{
					name: '😀 Usuário:',
					value: `${interaction.user.username}`,
					inline: true
				}
			])
			.setColor('#993399')
			.setFooter({ text: 'LnX © 2023', iconURL: 'https://cdn.discordapp.com/attachments/1125258967686324274/1125858301373063188/Logo_LnX.png' });

		for (const channel of guildChannels.values()) {
			if(channel.name.startsWith('ticket')) {
				if(channel.topic === interaction.user.id) {
					return interaction.reply({ ephemeral: true, embeds: [errorEmbed] });
				}
			}
		}

		adminAlertChannel.send({ ephemeral: true, embeds: [adminMessage] });

		guild.channels.create({
			name: interactionChannelName,
			type: discord.ChannelType.GuildText,
			parent: '1124809818608259122', // id da categoria que você quer que seje criado o seu ticket
			permissionOverwrites: [
				{
					id: interaction.user.id,
					allow: [discord.PermissionFlagsBits.SendMessages, discord.PermissionFlagsBits.ViewChannel],
				},
				{
					id: interaction.guild.roles.everyone,
					deny: [discord.PermissionFlagsBits.ViewChannel],
				}
			],
			//parent: 'xxx',
		}).then(async channel => {
			channel.setTopic(interaction.user.id);
			const embed = new discord.EmbedBuilder()
				.setDescription('📢 **Você solicitou um ticket. Entraremos em contato o mais rápido possível, aguarde um momento.**')
				.setImage('https://cdn.discordapp.com/attachments/1125258967686324274/1125858148817838170/Atendimento.png')
				.setColor('#993399')
				.setFooter({ text: 'LnX © 2023', iconURL: 'https://cdn.discordapp.com/attachments/1125258967686324274/1125858301373063188/Logo_LnX.png' });
			
			const deleteButton = new discord.ActionRowBuilder()
				.addComponents(
					new discord.ButtonBuilder()
						.setCustomId('delete')
						.setLabel('Cancelar Ticket')
						.setStyle('Danger'),
				);

			await channel.send({ ephemeral: true, embeds: [embed], components: [deleteButton], content: `||<@${interaction.user.id}>||` });
			interaction.reply({ ephemeral: true, embeds: [sucessEmbed] });
		})
	}
	if (interaction.customId === 'delete') {
		if (interaction.member.permissions.has('Administrator')) {
		interaction.channel.delete();
		const adminAlertChannel = bot.channels.cache.find(channel => channel.id === adminChannelId);
		const deleteMessage = new discord.EmbedBuilder()
			.setDescription(`❌ Ticket encerrado! ${interaction.user.id}`)
			.addFields([
				{
					name: '😀 Usuário:',
					value: `${interaction.user.username}`,
					inline: true
				}
			])
			.setColor('#993399')
			.setFooter({ text: 'LnX © 2023', iconURL: 'https://cdn.discordapp.com/attachments/1125258967686324274/1125858301373063188/Logo_LnX.png' });

		await interaction.user.send({ ephemeral: true, embeds: [deleteMessage] }).catch(() => {
			adminAlertChannel.send({ ephemeral: true, embeds: [deleteMessage] });
			return false;
		});
		adminAlertChannel.send({ ephemeral: true, embeds: [deleteMessage] });
		} else {
			interaction.reply({ content: 'Você não tem permissão para cancelar o ticket.', ephemeral: true });
		}	
	}
});
bot.login(process.env.TOKEN);
