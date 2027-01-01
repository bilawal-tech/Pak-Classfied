const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

function startSocket(server) {
    io = new Server(server, { cors: { origin: '*' } });
    io.use((socket, next) => {
        try {
            socket.userId = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET).id;
            next();
        } catch {
            next(new Error('Not authorized'));
        }
    });
    io.on('connection', (socket) => socket.join(socket.userId));
}

// tell both users that their chat has a new message
const notify = (...ids) => io?.to(ids.map(String)).emit('new-message');

module.exports = { startSocket, notify };
