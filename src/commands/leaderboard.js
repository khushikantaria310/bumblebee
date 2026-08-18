const { EmbedBuilder } = require("discord.js");
const { getAllUsers } = require("../db");
const { getSolvedCount } = require("../cf-api");

async function handleLeaderboard(interaction) {
  await interaction.deferReply();

  const users = await getAllUsers();
  if (users.length === 0) {
    return interaction.editReply("No registered users yet. Use `/register` to join the leaderboard.");
  }

  const rows = [];
  for (const u of users) {
    try {
      const count = await getSolvedCount(u.cf_handle);
      rows.push({ cf_handle: u.cf_handle, count });
    } catch {
      rows.push({ cf_handle: u.cf_handle, count: 0 });
    }
    await new Promise((r) => setTimeout(r, 300));
  }

  rows.sort((a, b) => b.count - a.count);
  const top = rows.slice(0, 10);
  const description = top
    .map((u, i) => `${i + 1}. **${u.cf_handle}** — ${u.count} solved`)
    .join("\n");

  const embed = new EmbedBuilder()
    .setTitle("🏆 Leaderboard (Problems Solved)")
    .setDescription(description || "Nothing to show yet.")
    .setColor(5814783);

  await interaction.editReply({ embeds: [embed] });
}

module.exports = { handleLeaderboard };