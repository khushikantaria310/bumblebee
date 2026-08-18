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
    const rows = [
      ["Rating", s.rating ? `${s.rating} (${s.rank})` : "Unrated"],
      ["Peak", s.maxRating ? `${s.maxRating} (${s.maxRank})` : "—"],
      ["Problems Solved", `${s.solved}`],
      ["Current Streak", `${s.current} day${s.current !== 1 ? "s" : ""}`],
      ["Longest Streak", `${s.longest} day${s.longest !== 1 ? "s" : ""}`],
      ["Last Solved", s.lastActive],
      ["Solved (7d)", `${s.solves7d}`],
      ["Solved (30d)", `${s.solves30d}`],
    ];
    const width = Math.max(...rows.map((r) => r[0].length));
    const lines = rows.map(([k, v]) => `${k.padEnd(width)} ${v}`);

    const embed = new EmbedBuilder()
      .setTitle(`📊 ${record.cf_handle}'s Stats`)
      .setColor(5814783)
      .setDescription(`\`\`\`\n${lines.join("\n")}\n\`\`\``);

    await interaction.editReply({ embeds: [embed] });
  } catch {
    await interaction.editReply("Error fetching stats from Codeforces.");
  }
}

module.exports = { handleStats };