import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  StandardSchemaValidationPipe,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableVersioning({ type: VersioningType.URI });
    app.useGlobalPipes(
      new StandardSchemaValidationPipe(),
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('serves the versioned books route with pagination metadata', () => {
    return request(app.getHttpServer())
      .get('/v1/books?page=1&limit=2')
      .expect(200)
      .expect(({ body }) => {
        expect(body.data).toHaveLength(2);
        expect(body.meta).toEqual({
          page: 1,
          limit: 2,
          total: 10,
          totalPages: 5,
        });
      });
  });

  it('validates book payloads and rejects unknown properties', () => {
    return request(app.getHttpServer())
      .post('/v1/books')
      .send({
        title: 'Test Book',
        author: 'Test Author',
        category: 'testing',
        price: -1,
        year: 2026,
        unexpected: true,
      })
      .expect(400);
  });

  it('creates a book from a valid payload', () => {
    return request(app.getHttpServer())
      .post('/v1/books')
      .send({
        title: 'Test Book',
        author: 'Test Author',
        category: 'testing',
        price: 250,
        year: 2026,
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          id: 11,
          title: 'Test Book',
          author: 'Test Author',
          category: 'testing',
          price: 250,
          year: 2026,
        });
      });
  });

  it('rejects invalid partial updates', () => {
    return request(app.getHttpServer())
      .patch('/v1/books/1')
      .send({ price: -1 })
      .expect(400);
  });

  it('filters equipments by category and applies default pagination', () => {
    return request(app.getHttpServer())
      .get('/v1/equipments?category=laptop')
      .expect(200)
      .expect(({ body }) => {
        expect(body.data).toHaveLength(3);
        expect(body.data.every((item) => item.category === 'laptop')).toBe(true);
        expect(body.meta).toEqual({
          page: 1,
          limit: 10,
          total: 3,
          totalPages: 1,
        });
      });
  });

  it('rejects invalid equipment categories and pagination values', async () => {
    await request(app.getHttpServer())
      .get('/v1/equipments?category=tablet')
      .expect(400);

    await request(app.getHttpServer())
      .get('/v1/equipments?page=0')
      .expect(400);

    await request(app.getHttpServer())
      .get('/v1/equipments?limit=51')
      .expect(400);
  });

  it('validates equipment fields and the repair price rule', async () => {
    await request(app.getHttpServer())
      .post('/v1/equipments')
      .send({
        name: '  Test equipment  ',
        category: 'camera',
        status: 'repair',
        pricePerDay: 1,
        year: 2569,
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/v1/equipments')
      .send({
        name: '  Test equipment  ',
        category: 'camera',
        status: 'repair',
        pricePerDay: 0,
        year: 2569,
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.name).toBe('Test equipment');
        expect(body.pricePerDay).toBe(0);
      });
  });

  it('enforces equipment cross-field rules after partial updates', () => {
    return request(app.getHttpServer())
      .patch('/v1/equipments/1')
      .send({ status: 'repair' })
      .expect(400);
  });

  it('filters menus by category and maxPrice', () => {
    return request(app.getHttpServer())
      .get('/v1/menus?category=drink&maxPrice=35&page=1&limit=1')
      .expect(200)
      .expect(({ body }) => {
        expect(body.data).toHaveLength(1);
        expect(body.data[0].category).toBe('drink');
        expect(body.data[0].price).toBeLessThanOrEqual(35);
        expect(body.meta).toEqual({
          page: 1,
          limit: 1,
          total: 2,
          totalPages: 2,
        });
      });
  });

  it('rejects invalid menu filters and pagination values', async () => {
    await request(app.getHttpServer())
      .get('/v1/menus?category=snack')
      .expect(400);

    await request(app.getHttpServer())
      .get('/v1/menus?maxPrice=-1')
      .expect(400);

    await request(app.getHttpServer())
      .get('/v1/menus?limit=51')
      .expect(400);
  });

  it('validates menu field lengths and the drink/dessert spice rule', async () => {
    await request(app.getHttpServer())
      .post('/v1/menus')
      .send({
        name: 'Iced coffee',
        shop: 'Test shop',
        category: 'drink',
        price: 10,
        spicyLevel: 1,
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/v1/menus')
      .send({
        name: '  Iced coffee  ',
        shop: '  Test shop  ',
        category: 'drink',
        price: 10,
        spicyLevel: 0,
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body.name).toBe('Iced coffee');
        expect(body.shop).toBe('Test shop');
      });
  });

  it('enforces menu cross-field rules after partial updates', () => {
    return request(app.getHttpServer())
      .patch('/v1/menus/1')
      .send({ category: 'dessert' })
      .expect(400);
  });

  it('filters bookings by room and date and validates real dates', async () => {
    await request(app.getHttpServer())
      .get('/v1/bookings?room=R301&date=2026-02-31')
      .expect(400);

    await request(app.getHttpServer())
      .get('/v1/bookings?room=R301&date=2026-12-11')
      .expect(200)
      .expect(({ body }) => {
        expect(body.data).toHaveLength(1);
        expect(body.data[0].room).toBe('R301');
        expect(body.meta.total).toBe(1);
      });
  });

  it('rejects invalid booking filters and pagination values', async () => {
    await request(app.getHttpServer())
      .get('/v1/bookings?room=R999')
      .expect(400);

    await request(app.getHttpServer())
      .get('/v1/bookings?page=0')
      .expect(400);

    await request(app.getHttpServer())
      .get('/v1/bookings?limit=51')
      .expect(400);
  });

  it('validates booking date and end time', async () => {
    const invalidBooking = {
      room: 'R301',
      bookedBy: 'Test User',
      startHour: 18,
      hours: 2,
    };

    await request(app.getHttpServer())
      .post('/v1/bookings')
      .send({ ...invalidBooking, date: '2026-02-31' })
      .expect(400);

    await request(app.getHttpServer())
      .post('/v1/bookings')
      .send({ ...invalidBooking, date: '2026-12-16', hours: 3 })
      .expect(400);

    await request(app.getHttpServer())
      .post('/v1/bookings')
      .send({ ...invalidBooking, date: '2026-12-16', hours: 2 })
      .expect(201);
  });

  it('enforces booking end-time rules after partial updates', () => {
    return request(app.getHttpServer())
      .patch('/v1/bookings/3')
      .send({ startHour: 18 })
      .expect(400);
  });

  afterEach(async () => {
    await app.close();
  });
});
