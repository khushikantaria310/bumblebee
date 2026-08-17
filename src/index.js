require("dotenv").config();
const { startServer } = require("./server");
const { startBot } = require("./bot");
const { startScheduler } = require("./scheduler");

startServer();
startBot();
startScheduler();
