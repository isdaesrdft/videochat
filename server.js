const express = require('express');
const path = require('path');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);

// Servir la carpeta 'public' de forma absoluta para evitar el error 'Cannot GET /'
app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  // Cuando un usuario se une a una sala
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit('user-connected', socket.id);

    // Intercambio de señales de video (WebRTC)
    socket.on('signal', (data) => {
      io.to(data.target).emit('signal', {
        sender: socket.id,
        signal: data.signal
      });
    });

    socket.on('disconnect', () => {
      socket.to(roomId).emit('user-disconnected', socket.id);
    });
  });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
  console.log(`🚀 Servidor listo en http://localhost:${PORT}`);
});