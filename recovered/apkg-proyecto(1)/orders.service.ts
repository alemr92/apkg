import { Injectable } from '@nestjs/common';
import { OrdersRepository } from './orders.repository';
import { CreateOrderDto } from './dto/order.dto';
import { Order } from './entities/order.entity';

@Injectable()
export class OrdersService {
  constructor(private readonly ordersRepository: OrdersRepository) {}

  async findAll(): Promise<Order[]> {
    return this.ordersRepository.findAll();
  }

  async findOne(id: number): Promise<Order | null> {
    return this.ordersRepository.findById(id);
  }

  async create(dto: CreateOrderDto): Promise<Order> {
    const total = dto.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return this.ordersRepository.create({ ...dto, total });
  }

  async cancel(id: number): Promise<Order | null> {
    return this.ordersRepository.updateStatus(id, 'cancelled');
  }

  async confirm(id: number): Promise<Order | null> {
    return this.ordersRepository.updateStatus(id, 'confirmed');
  }
}
