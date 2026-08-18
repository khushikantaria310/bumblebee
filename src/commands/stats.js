const { EmbedBuilder } = require("discord.js");
const { getUser } = require("../db");
const { getStats } = require("../cf-api");

async function handleStats(interaction) {
  const target = interaction.options.getUser("user") || interaction.user;
  await interaction.deferReply();

  const record = await getUser(target.id);
  if (!record) {
    return interaction.editReply(
      target.id === interaction.user.id
        ? "You haven't registered yet. Use `/register` first."
        : `<@${target.id}> hasn't registered yet.`
    );
  }

  try {
    const s = await getStats(record.cf_handle);
    const embed = new EmbedBuilder()
      .setTitle(`📊 ${record.cf_handle}'s Stats`)
      .setColor(5814783)
      .addFields(
        {
          name: "Rating",
          value: s.rating ? `${s.rating} (${s.rank})` : "Unrated",
          inline: true,
        },
        {
          name: "Peak",
          value: s.maxRating ? `${s.maxRating} (${s.maxRank})` : "—",
          inline: true,
        },
        { name: "Problems Solved", value: `${s.solved}`, inline: true },
        {
          name: "Streak",
          value: `${s.current} day${s.current !== 1 ? "s" : ""}`,
          inline: true,
        },
        {
          name: "Longest Streak",
          value: `${s.longest} day${s.longest !== 1 ? "s" : ""}`,
          inline: true,
        },
        { name: "Last Solved", value: s.lastActive, inline: true },
        { name: "Solves (7d)", value: `${s.solves7d}`, inline: true },
        { name: "Solves (30d)", value: `${s.solves30d}`, inline: true },
      );

    await interaction.editReply({ embeds: [embed] });
  } catch {
    await interaction.editReply("Error fetching stats from Codeforces.");
  }
}

module.exports = { handleStats };