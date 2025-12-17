const { WebSocketServer } = require("ws");

const wss = new WebSocketServer({
  port: 3001,
});

const activeSession = {};

wss.on("connection", (ws) => {

  ws.on("message", (data) => {
    ws.send()

  });
  
});
