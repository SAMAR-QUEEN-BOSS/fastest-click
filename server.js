// server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let hostSocket = null;
let gameActive = false;
let winner = null;

// 🎨 Many known named colors
const colors = [
  { name: "Red", hex: "#ff0000" },
  { name: "Dark Red", hex: "#8b0000" },
  { name: "Hot Pink", hex: "#ff69b4" },
  { name: "Baby Pink", hex: "#ffb6c1" },
  { name: "Rose", hex: "#ff007f" },
  { name: "Coral", hex: "#ff7f50" },
  { name: "Peach", hex: "#ffdab9" },
  { name: "Salmon", hex: "#fa8072" },
  { name: "Tomato", hex: "#ff6347" },
  { name: "Orange", hex: "#ffa500" },
  { name: "Gold", hex: "#ffd700" },
  { name: "Yellow", hex: "#ffff00" },
  { name: "Banana", hex: "#f0e68c" },
  { name: "Beige", hex: "#f5f5dc" },
  { name: "Ivory", hex: "#fffff0" },
  { name: "Mint", hex: "#98ff98" },
  { name: "Lime", hex: "#00ff00" },
  { name: "Green", hex: "#008000" },
  { name: "Forest Green", hex: "#228b22" },
  { name: "Emerald", hex: "#50c878" },
  { name: "Teal", hex: "#008080" },
  { name: "Cyan", hex: "#00ffff" },
  { name: "Sky Blue", hex: "#87ceeb" },
  { name: "Light Blue", hex: "#add8e6" },
  { name: "Blue", hex: "#0000ff" },
  { name: "Royal Blue", hex: "#4169e1" },
  { name: "Navy Blue", hex: "#000080" },
  { name: "Indigo", hex: "#4b0082" },
  { name: "Lavender", hex: "#e6e6fa" },
  { name: "Purple", hex: "#800080" },
  { name: "Violet", hex: "#8a2be2" },
  { name: "Plum", hex: "#dda0dd" },
  { name: "Magenta", hex: "#ff00ff" },
  { name: "Brown", hex: "#a52a2a" },
  { name: "Chocolate", hex: "#d2691e" },
  { name: "Coffee", hex: "#6f4e37" },
  { name: "Khaki", hex: "#c3b091" },
  { name: "Olive", hex: "#808000" },
  { name: "Gray", hex: "#808080" },
  { name: "Dark Gray", hex: "#505050" },
  { name: "Silver", hex: "#c0c0c0" },
  { name: "White", hex: "#ffffff" },
  { name: "Black", hex: "#000000" },
  { name: "Crimson", hex: "#dc143c" },
  { name: "Orchid", hex: "#da70d6" },
  { name: "Turquoise", hex: "#40e0d0" },
  { name: "Sea Green", hex: "#2e8b57" },
  { name: "Aqua", hex: "#00ffff" },
  { name: "Honey", hex: "#ffb300" },
  { name: "Sand", hex: "#c2b280" },
  { name: "Copper", hex: "#b87333" },
  { name: "Lavender Blush", hex: "#fff0f5" },
  { name: "Snow", hex: "#fffafa" }
];

io.on("connection", (socket) => {
  console.log("🟢 New connection:", socket.id);

  // Host registers itself with a dedicated event
  socket.on("register-host", () => {
    hostSocket = socket;
    console.log("👑 Host registered:", socket.id);
  });

  // Player registration: assign a known color from the list
  socket.on("register-player", () => {
    const color = colors[Math.floor(Math.random() * colors.length)];
    socket.data.color = color;
    socket.emit("set-color", color);
    console.log("🎨 Player", socket.id, "assigned", color.name);
  });

  // Host starts the game
  socket.on("start-game", () => {
    if (socket !== hostSocket) return; // only host can start
    winner = null;
    gameActive = true;
    io.emit("game-start");
    console.log("🚀 Game started by host");
  });

  // Player clicked
  socket.on("player-click", () => {
    if (!gameActive || winner) return;
    winner = socket;
    gameActive = false;
    console.log("🏆 Winner:", winner.data.color.name, "(", winner.id, ")");
    // inform host and all players
    if (hostSocket) hostSocket.emit("winner", winner.data.color);
    io.emit("winner", winner.data.color);
  });

  // Host resets
  socket.on("reset", () => {
    if (socket !== hostSocket) return;
    gameActive = false;
    winner = null;
    io.emit("reset");
    console.log("🔁 Game reset by host");
  });

  socket.on("disconnect", () => {
    console.log("🔴 Disconnected:", socket.id);
    if (socket === hostSocket) {
      hostSocket = null;
      console.log("👑 Host disconnected");
    }
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`🌐 Server running at http://localhost:${PORT}`);
  console.log(`👑 Host page: http://localhost:${PORT}/host.html`);
});
