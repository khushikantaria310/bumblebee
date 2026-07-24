const { EmbedBuilder } = require("discord.js");
const { validateHandle } = require("../cf-api");
const { upsertUser } = require("../db");

async function handleRegisterModal(interaction) {
  const handle = interaction.fields.getTextInputValue("handle");

  await interaction.deferReply({ ephemeral: true });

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
  } catch {
    await interaction.editReply({
      content: `❌ Could not find handle **${handle}** on Codeforces. Make sure it's spelled correctly.`,
    });
  }
}

module.exports = { handleRegisterModal };
