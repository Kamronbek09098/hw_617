import 'dotenv/config';
import { INestApplication } from '@nestjs/common';
// @ts-ignore
import { createTestApp } from './utils/test-app';
// @ts-ignore
import { teardownTestApp } from './utils/teardown';
import { DataSource } from 'typeorm';
import request = require('supertest');

describe('Removed library endpoints (e2e)', () => {
    let app: INestApplication;
    let dataSource: DataSource;

    beforeAll(async () => {
        ({app, dataSource} = await createTestApp());
    });

    afterAll(async () => await teardownTestApp(app, dataSource));

    it("does not expose category endpoints", async () => {
        await request(app.getHttpServer()).post("/categories/create").expect(404);
    });

    it("does not expose author endpoints", async () => {
        await request(app.getHttpServer()).post("/authors/create").expect(404);
    });
});


