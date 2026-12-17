import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { paginate } from '../common/pagination.js';
import { Booking, bookings } from './bookings.data.js';
import { bookingSchema } from './bookings.schemas.js';

@Injectable()
export class BookingsService {
  private readonly items: Booking[] = [...bookings];
  private nextId = 11;

  findAll(room: string | undefined, date: string | undefined, page: number, limit: number) {
    const filtered = this.items.filter(
      (item) =>
        (room === undefined || item.room === room) &&
        (date === undefined || item.date === date),
    );
    return paginate(filtered, page, limit);
  }

  search(keyword: string) {
    const query = keyword.toLowerCase();
    return this.items.filter((item) => item.bookedBy.toLowerCase().includes(query));
  }

  findOne(id: number) {
    const booking = this.items.find((item) => item.id === id);
    if (!booking) {
      throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    }
    return booking;
  }

  create(input: Omit<Booking, 'id'>) {
    const booking: Booking = { id: this.nextId++, ...input };
    this.items.push(booking);
    return booking;
  }

  update(id: number, changes: Partial<Omit<Booking, 'id'>>) {
    const booking = this.findOne(id);
    const { id: _id, ...current } = booking;
    const result = bookingSchema.safeParse({ ...current, ...changes });
    if (!result.success) {
      throw new BadRequestException(result.error.issues);
    }
    Object.assign(booking, result.data);
    return booking;
  }

  remove(id: number) {
    const booking = this.findOne(id);
    this.items.splice(this.items.indexOf(booking), 1);
  }
}