const express = require("express");

function startServer() {
  const app = express();
  const port = process.env.PORT || 10000;

  app.get("/", (req, res) => res.json({ status: "ok" }));
  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.listen(port, () => {
    console.log(`Health server running on port ${port}`);
  });
}

module.exports = { startServer };
