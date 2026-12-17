import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { paginate } from '../common/pagination.js';
import { Menu, menus } from './menus.data.js';
import { menuSchema } from './menus.schemas.js';

@Injectable()
export class MenusService {
  private readonly items: Menu[] = [...menus];
  private nextId = 11;

  findAll(
    category: string | undefined,
    shop: string | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter(
      (item) =>
        (category === undefined || item.category === category) &&
        (shop === undefined || item.shop === shop) &&
        (maxPrice === undefined || item.price <= maxPrice),
    );
    return paginate(filtered, page, limit);
  }

  search(keyword: string) {
    const query = keyword.toLowerCase();
    return this.items.filter((item) =>
      `${item.name} ${item.shop}`.toLowerCase().includes(query),
    );
  }

  findOne(id: number) {
    const menu = this.items.find((item) => item.id === id);
    if (!menu) {
      throw new NotFoundException(`ไม่พบรายการอาหารรหัส ${id}`);
    }
    return menu;
  }

  create(input: Omit<Menu, 'id'>) {
    const menu: Menu = { id: this.nextId++, ...input };
    this.items.push(menu);
    return menu;
  }

  update(id: number, changes: Partial<Omit<Menu, 'id'>>) {
    const menu = this.findOne(id);
    const { id: _id, ...current } = menu;
    const result = menuSchema.safeParse({ ...current, ...changes });
    if (!result.success) {
      throw new BadRequestException(result.error.issues);
    }
    Object.assign(menu, result.data);
    return menu;
  }

  remove(id: number) {
    const menu = this.findOne(id);
    this.items.splice(this.items.indexOf(menu), 1);
  }
}