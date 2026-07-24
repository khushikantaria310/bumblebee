const { EmbedBuilder } = require("discord.js");
const { getUser } = require("../db");
const { getRating } = require("../cf-api");

async function handleRating(interaction) {
  await interaction.deferReply();

  const userRecord = await getUser(interaction.user.id);
  if (!userRecord) {
    return interaction.editReply("You haven't registered yet. Use `/register` first.");
  }

  try {
    const r = await getRating(userRecord.cf_handle);
    const embed = new EmbedBuilder()
      .setTitle(`📈 ${userRecord.cf_handle}`)
      .setColor(r.rating >= 2400 ? 16711680 : r.rating >= 1600 ? 5814783 : 15105570)
      .addFields(
        { name: "Current Rating", value: r.rating.toString(), inline: true },
        { name: "Max Rating", value: `${r.maxRating} (${r.maxRank})`, inline: true },
        { name: "Rank", value: r.rank, inline: true },
      );

    await interaction.editReply({ embeds: [embed] });
  } catch {
    await interaction.editReply("Error fetching rating from Codeforces.");
  }
}

module.exports = { handleRating };
