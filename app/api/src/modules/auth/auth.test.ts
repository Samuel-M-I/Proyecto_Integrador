import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../app';
import { UserModel } from '../users/users.model';

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create(); // la primera vez descarga el binario de Mongo
  await mongoose.connect(mongod.getUri());
  await UserModel.init(); // espera a que exista el índice único del correo
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await UserModel.deleteMany({});
});

const valid = {
  name: 'Ana Pérez',
  email: 'ana@example.com',
  password: 'clave-segura-1',
  roles: ['client'],
};
const register = (body: object) => request(app).post('/api/auth/register').send(body);

describe('POST /api/auth/register', () => {
  it('201: registra un cliente y devuelve token y usuario sin datos sensibles', async () => {
    const res = await register(valid);

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: 'Ana Pérez', roles: ['client'] });
    expect(res.body.user.id).toEqual(expect.any(String));
    expect(res.body.user).not.toHaveProperty('password');
    expect(res.body.user).not.toHaveProperty('email');

    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    expect(payload.id).toBe(res.body.user.id);
    expect(payload.roles).toEqual(['client']);
  });

  it('201: acepta los dos roles a la vez', async () => {
    const res = await register({ ...valid, roles: ['client', 'freelancer'] });

    expect(res.status).toBe(201);
    expect(res.body.user.roles).toEqual(['client', 'freelancer']);
  });

  it('guarda la contraseña con hash y el correo normalizado', async () => {
    await register({ ...valid, email: '  Ana@Example.COM ' });

    const saved = await UserModel.findOne({ email: 'ana@example.com' }).select('+password');
    expect(saved).not.toBeNull();
    expect(saved!.password).not.toBe(valid.password);
    expect(await bcrypt.compare(valid.password, saved!.password)).toBe(true);
  });

  it('400: no permite registrarse como admin', async () => {
    const res = await register({ ...valid, roles: ['admin'] });

    expect(res.status).toBe(400);
    expect(await UserModel.countDocuments()).toBe(0);
  });

  it.each([
    ['sin roles', { roles: [] }],
    ['correo inválido', { email: 'no-es-un-correo' }],
    ['contraseña de menos de 8 caracteres', { password: '1234567' }],
    ['sin nombre', { name: undefined }],
  ])('400: %s', async (_caso, cambio) => {
    const res = await register({ ...valid, ...cambio });

    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('409: correo repetido, aunque cambien las mayúsculas', async () => {
    await register(valid);
    const res = await register({ ...valid, email: 'ANA@example.com' });

    expect(res.status).toBe(409);
    expect(await UserModel.countDocuments()).toBe(1);
  });

  it('409: dos registros simultáneos con el mismo correo crean un solo usuario', async () => {
    const [a, b] = await Promise.all([register(valid), register(valid)]);

    expect([a.status, b.status].sort()).toEqual([201, 409]);
    expect(await UserModel.countDocuments()).toBe(1);
  });
});