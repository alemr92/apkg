import { Injectable } from '@nestjs/common';
import { ProductsRepository } from './products.repository';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async findAll(): Promise<Product[]> {
    return this.productsRepository.findAll();
  }

  async findOne(id: number): Promise<Product | null> {
    return this.productsRepository.findById(id);
  }

  async create(dto: CreateProductDto): Promise<Product> {
    return this.productsRepository.create(dto);
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product | null> {
    return this.productsRepository.update(id, dto);
  }

  async remove(id: number): Promise<void> {
    return this.productsRepository.delete(id);
  }
}
