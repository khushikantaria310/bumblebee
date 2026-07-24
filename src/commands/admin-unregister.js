const { EmbedBuilder, MessageFlags, PermissionFlagsBits } = require("discord.js");
const { getUser, deleteUser } = require("../db");

async function handleAdminUnregister(interaction) {
  if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({ content: "❌ Only admins can use this command.", flags: MessageFlags.Ephemeral });
  }

  const target = interaction.options.getUser("user");
  if (!target) {
    return interaction.reply({ content: "❌ Mention a user to unregister.", flags: MessageFlags.Ephemeral });
  }

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const user = await getUser(target.id);
  if (!user) {
    return interaction.editReply({ content: `❌ <@${target.id}> doesn't have a registered handle.` });
  }

  await deleteUser(target.id);

  const embed = new EmbedBuilder()
    .setTitle("✅ Force Unregistered!")
    .setDescription(`<@${target.id}>'s handle **${user.cf_handle}** has been unlinked.`)
    .setColor(5814783);

  await interaction.editReply({ embeds: [embed] });
}

module.exports = { handleAdminUnregister };
