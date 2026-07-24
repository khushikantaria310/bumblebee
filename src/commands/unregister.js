const { EmbedBuilder, MessageFlags } = require("discord.js");
const { getUser, deleteUser } = require("../db");

async function handleUnregister(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const user = await getUser(interaction.user.id);
  if (!user) {
    return interaction.editReply({ content: "❌ You don't have a registered handle." });
  }

  await deleteUser(interaction.user.id);

  const embed = new EmbedBuilder()
    .setTitle("✅ Unregistered!")
    .setDescription(`Your handle **${user.cf_handle}** has been unlinked from your Discord account.`)
    .setColor(5814783);

  await interaction.editReply({ embeds: [embed] });
}

module.exports = { handleUnregister };
