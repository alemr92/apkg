import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';

@Injectable()
export class OrdersRepository {
  constructor(
    @InjectRepository(Order) private readonly repo: Repository<Order>,
  ) {}

  async findAll(): Promise<Order[]> {
    return this.repo.find({ relations: ['items', 'user'] });
  }

  async findById(id: number): Promise<Order | null> {
    return this.repo.findOne({ where: { id }, relations: ['items', 'user'] });
  }

  async create(data: any): Promise<Order> {
    const order = this.repo.create(data);
    return this.repo.save(order);
  }

  async updateStatus(id: number, status: string): Promise<Order | null> {
    await this.repo.update(id, { status });
    return this.findById(id);
  }
}
