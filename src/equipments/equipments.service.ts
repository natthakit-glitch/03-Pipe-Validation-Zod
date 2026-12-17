import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { paginate } from '../common/pagination.js';
import { Equipment, equipments } from './equipments.data.js';
import { equipmentSchema } from './equipments.schemas.js';

@Injectable()
export class EquipmentsService {
  private readonly items: Equipment[] = [...equipments];
  private nextId = 11;

  findAll(
    category: string | undefined,
    status: string | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter(
      (item) =>
        (category === undefined || item.category === category) &&
        (status === undefined || item.status === status),
    );
    return paginate(filtered, page, limit);
  }

  search(keyword: string) {
    const query = keyword.toLowerCase();
    return this.items.filter((item) => item.name.toLowerCase().includes(query));
  }

  findOne(id: number) {
    const equipment = this.items.find((item) => item.id === id);
    if (!equipment) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return equipment;
  }

  create(input: Omit<Equipment, 'id'>) {
    const equipment: Equipment = { id: this.nextId++, ...input };
    this.items.push(equipment);
    return equipment;
  }

  update(id: number, changes: Partial<Omit<Equipment, 'id'>>) {
    const equipment = this.findOne(id);
    const { id: _id, ...current } = equipment;
    const result = equipmentSchema.safeParse({ ...current, ...changes });
    if (!result.success) {
      throw new BadRequestException(result.error.issues);
    }
    Object.assign(equipment, result.data);
    return equipment;
  }

  remove(id: number) {
    const equipment = this.findOne(id);
    this.items.splice(this.items.indexOf(equipment), 1);
  }
}