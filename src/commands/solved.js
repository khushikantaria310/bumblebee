const { EmbedBuilder } = require("discord.js");
const { getUser } = require("../db");
const { getSolvedCount } = require("../cf-api");

async function handleSolved(interaction) {
  const targetUser = interaction.options.getUser("user") || interaction.user;
  await interaction.deferReply();

  const userRecord = await getUser(targetUser.id);
  if (!userRecord) {
    return interaction.editReply(
      targetUser.id === interaction.user.id
        ? "You haven't registered yet. Use `/register <handle>` first."
        : `<@${targetUser.id}> hasn't registered yet.`
    );
  }

  try {
    const count = await getSolvedCount(userRecord.cf_handle);
    const embed = new EmbedBuilder()
      .setTitle("📊 Solved Problems")
      .setDescription(
        `<@${targetUser.id}> (**${userRecord.cf_handle}**) has solved **${count}** problems.`
      )
      .setColor(5814783);
    await interaction.editReply({ embeds: [embed] });
  } catch {
    await interaction.editReply("Error fetching data from Codeforces API.");
  }
}

module.exports = { handleSolved };
