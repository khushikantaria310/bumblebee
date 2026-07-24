const { EmbedBuilder, MessageFlags } = require("discord.js");
const { validateHandle } = require("../cf-api");
const { upsertUser } = require("../db");

async function handleRegisterModal(interaction) {
  const handle = interaction.fields.getTextInputValue("handle");

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  try {
    await validateHandle(handle);
    await upsertUser(interaction.user.id, handle);

    const embed = new EmbedBuilder()
      .setTitle("✅ Registered!")
      .setDescription(
        `Your Codeforces handle **${handle}** has been linked to your Discord account.`
      )
      .setColor(5814783);

    await interaction.editReply({ embeds: [embed] });
  } catch (e) {
    await interaction.editReply({
      content: `❌ ${e.message.includes("not found") || e.message.includes("handle") ? "Handle **" + handle + "** does not exist on Codeforces." : e.message}`,
    });
  }
}

module.exports = { handleRegisterModal };
