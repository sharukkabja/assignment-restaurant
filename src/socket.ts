import { Server } from 'http';
import { Server as IOServer, Socket } from 'socket.io';
import http from 'http';
let io: IOServer | null = null;
export function initSocket(server: http.Server) {
  io = new IOServer(server, { cors: { origin: '*' } });
  io.on('connection', (socket: Socket) => {
    socket.on('joinOrder', (data:{ orderId:number }) => {
      socket.join(`order_${data.orderId}`);
    });
  });
  console.log('Socket.IO initialized');
}
export function ioInstance(){ if (!io) throw new Error('io not initialized'); return io; }
