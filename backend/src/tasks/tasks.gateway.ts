import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Task } from '@prisma/client';

@WebSocketGateway({
  cors: { origin: 'http://localhost:5173', credentials: true },
})
export class TasksGateway {
  @WebSocketServer()
  server: Server;

  notifyTaskUpdated(task: Task) {
    this.server.emit('taskUpdated', {
      id: task.id,
      status: task.status,
      timestamp: new Date().toISOString(),
    });
  }

  notifyTaskCreated(task: Task) {
    this.server.emit('taskCreated', task);
  }

  notifyTaskDeleted(taskId: string) {
    this.server.emit('taskDeleted', taskId);
  }
}