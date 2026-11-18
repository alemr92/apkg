import { Injectable } from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findAll(): Promise<User[]> {
    return this.usersRepository.findAll();
  }

  async findOne(id: number): Promise<User | null> {
    return this.usersRepository.findById(id);
  }

  async create(dto: CreateUserDto): Promise<User> {
    return this.usersRepository.create(dto);
  }

  async update(id: number, dto: UpdateUserDto): Promise<User | null> {
    return this.usersRepository.update(id, dto);
  }

  async remove(id: number): Promise<void> {
    return this.usersRepository.delete(id);
  }
}
