const express = require("express");
const { runReminders } = require("./remind");

function startServer() {
  const app = express();
  const port = process.env.PORT || 10000;

  app.get("/", (req, res) => res.json({ status: "ok" }));
  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.get("/remind", async (req, res) => {
    try {
      const sent = await runReminders();
      res.json({ sent });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });

  app.listen(port, () => {
    console.log(`Health server running on port ${port}`);
  });
}

module.exports = { startServer };
