import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksGateway } from './tasks.gateway';
import { Task, TaskStatus } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private tasksGateway: TasksGateway,
  ) {}

  async create(userId: string, dto: CreateTaskDto) {
    const task = await this.prisma.task.create({
      data: {
        ...dto,
        userId,
      },
    });
    
    this.tasksGateway.notifyTaskCreated(task);
    return task;
  }
  
  async updateTaskStatus(taskId: string, newStatus: TaskStatus, userId: string) {
    const updatedTask = await this.prisma.task.update({
      where: { id: taskId, userId: userId },
      data: { status: newStatus },
    });

    this.tasksGateway.notifyTaskUpdated(updatedTask);
    return updatedTask;
  }
  
  async findAll(userId: string) {
    return this.prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const task = await this.prisma.task.findFirst({
      where: { id, userId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async update(id: string, userId: string, dto: UpdateTaskDto) {
    await this.findOne(id, userId);

    const updatedTask = await this.prisma.task.update({
      where: { id },
      data: dto,
    });

    this.tasksGateway.notifyTaskUpdated(updatedTask);
    return updatedTask;
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);

    const deletedTask = await this.prisma.task.delete({
      where: { id },
    });
    
    this.tasksGateway.notifyTaskDeleted(deletedTask.id);
    return deletedTask;
  }
}