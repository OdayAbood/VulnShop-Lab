import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { ProductsModule } from '../src/products/products.module';
import { PostgresModule, PG_POOL } from '../src/postgres/postgres.module';

describe("Prodcut Controller e2e", () => {
    let app: INestApplication<App>;
    let mockPool ={ query: jest.fn(), end: jest.fn() }
    const products = [{"id":1,"name":"Wireless Mouse","description":"Compact wireless mouse with USB receiver","priceCents":1999},
      {"id":2,"name":"Mechanical Keyboard","description":"Tenkeyless keyboard with blue switches","priceCents":6999},
      {"id":3,"name":"USB-C Cable","description":"Braided cable, 1 meter, fast charging","priceCents":899},
      {"id":4,"name":"Laptop Stand","description":"Adjustable aluminium stand for laptops","priceCents":3499},
      {"id":5,"name":"Webcam 1080p","description":"Full HD webcam with built-in microphone","priceCents":4599},
      {"id":6,"name":"Desk Lamp","description":"LED lamp with three brightness levels","priceCents":2799}];
    const product = [{"id":1,"name":"Wireless Mouse","description":"Compact wireless mouse with USB receiver","priceCents":1999}]
   beforeEach(async () => {
      process.env.JWT_SECRET = 'x'.repeat(48);
      mockPool.query.mockReset();
      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [ProductsModule, PostgresModule],
      })
        .overrideProvider(PG_POOL)
        .useValue(mockPool)
        .compile();
  
      app = moduleFixture.createNestApplication();
      await app.init();
    }); 

    it("Get /products", async () =>{
      mockPool.query.mockResolvedValue({rows: products})
       const res = await request(app.getHttpServer())
        .get("/products")

        expect(res.status).toEqual(200)
        expect(res.body).toEqual(products)
    })
    it("Get /products?q=mouse", async () =>{
      mockPool.query.mockResolvedValue({rows: product})
       const res = await request(app.getHttpServer())
        .get("/products?q=mouse")

        expect(res.status).toEqual(200)
        expect(res.body).toEqual(product)
    })
    it("Get /products?q=eleghant", async () =>{
      mockPool.query.mockResolvedValue({rows: []})
       const res = await request(app.getHttpServer())
        .get("/products?q=eleghant")
        expect(res.status).toEqual(200)
        expect(res.body).toEqual([])
    })

    it("Get products/1", async ()=>{
       mockPool.query.mockResolvedValue({rows: product})
       const res = await request(app.getHttpServer())
       .get("/products/1")
       expect(res.status).toEqual(200)
       expect(res.body).toEqual(product[0])
    })
   it.each(["1.5", "-1", "0x10", "abc", "0", "007", "1e3", "2147483648", "99999999999"])(
   "Get products/%s [BadRequest]", async (id) => {
      const res = await request(app.getHttpServer()).get(`/products/${id}`)
      expect(res.status).toEqual(400)
      expect(mockPool.query).not.toHaveBeenCalled()
  })
    it("Get products/7 [NotFound]", async ()=>{
       mockPool.query.mockResolvedValue({rows: []})
       await request(app.getHttpServer())
       .get("/products/7")
       .expect(404)
    })

    afterEach(async () => {
        await app.close();
     });
})