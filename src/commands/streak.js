const { EmbedBuilder } = require("discord.js");
const { getUser } = require("../db");
const { getStreak } = require("../cf-api");

async function handleStreak(interaction) {
  await interaction.deferReply();

  const userRecord = await getUser(interaction.user.id);
  if (!userRecord) {
    return interaction.editReply("You haven't registered yet. Use `/register` first.");
  }

  try {
    const s = await getStreak(userRecord.cf_handle);
    const embed = new EmbedBuilder()
      .setTitle(`🔥 ${userRecord.cf_handle}'s Streak`)
      .setColor(15105570)
      .addFields(
        { name: "Current Streak", value: `${s.current} day${s.current !== 1 ? "s" : ""}`, inline: true },
        { name: "Longest Streak", value: `${s.longest} day${s.longest !== 1 ? "s" : ""}`, inline: true },
        { name: "Last Solved", value: s.lastActive, inline: true },
      );

    await interaction.editReply({ embeds: [embed] });
  } catch {
    await interaction.editReply("Error fetching streak from Codeforces.");
  }
}

module.exports = { handleStreak };
