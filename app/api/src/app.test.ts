import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { app } from './app';
import { afterEach } from 'node:test';
import * as db from './config/db';

describe('GET /health', () => {

    afterEach(()=>{
        vi.restoreAllMocks();
    });

    it('debe responder 503 cuando la base de datos no está conectada', async () => {
        vi.spyOn(db,'getDBStatus').mockReturnValue('disconnected');

        const response = await request(app).get('/health');
        
        expect(response.status).toBe(503);
        expect(response.body.status).toBe('error');

    });

    it('debe responder 200 cuando la base de datos se encuentra conectada', async ()=>{
        vi.spyOn(db,"getDBStatus").mockReturnValue('connected');

        const response = await request(app).get('/health');

        expect(response.status).toBe(200);
        expect(response.body.status).toBe('ok');

    });


});