import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../app';
import { env } from '../../config/env';
import { UserModel } from '../users/users.model';

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await UserModel.init();
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await UserModel.deleteMany({});
});

const validUser = {
  name: 'Ana Pérez',
  email: 'ana@example.com',
  password: 'clave-segura-1',
  roles: ['client'],
};

const register = (body: object) => request(app).post('/api/auth/register').send(body);
const login = (body: object) => request(app).post('/api/auth/login').send(body);

describe('POST /api/auth/register', () => {
  it('201: registra un cliente y devuelve token y usuario sin datos sensibles', async () => {
    const res = await register(validUser);

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: 'Ana Pérez', roles: ['client'] });
    expect(res.body.user.id).toEqual(expect.any(String));
    expect(res.body.user).not.toHaveProperty('password');
    expect(res.body.user).not.toHaveProperty('email');

    const payload = jwt.verify(res.body.token, env.JWT_SECRET) as jwt.JwtPayload;
    expect(payload.id).toBe(res.body.user.id);
    expect(payload.roles).toEqual(['client']);
  });

  it('201: acepta los dos roles a la vez', async () => {
    const res = await register({ ...validUser, roles: ['client', 'freelancer'] });

    expect(res.status).toBe(201);
    expect(res.body.user.roles).toEqual(['client', 'freelancer']);
  });

  it('guarda la contraseña con hash ($2b) y el correo normalizado', async () => {
    await register({ ...validUser, email: '  Ana@Example.COM ' });

    const saved = await UserModel.findOne({ email: 'ana@example.com' }).select('+password');
    expect(saved).not.toBeNull();
    expect(saved!.password).toMatch(/^\$2[aby]\$/);
    expect(await bcrypt.compare(validUser.password, saved!.password)).toBe(true);
  });

  it('400: no permite registrarse como admin', async () => {
    const res = await register({ ...validUser, roles: ['admin'] });

    expect(res.status).toBe(400);
    expect(await UserModel.countDocuments()).toBe(0);
  });

  it.each([
    ['sin roles', { roles: [] }],
    ['correo inválido', { email: 'no-es-un-correo' }],
    ['contraseña de menos de 8 caracteres', { password: '1234567' }],
    ['nombre vacío', { name: '' }],
  ])('400: %s', async (_caso, cambio) => {
    const res = await register({ ...validUser, ...cambio });

    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('409: correo repetido, aunque cambien las mayúsculas', async () => {
    await register(validUser);
    const res = await register({ ...validUser, email: 'ANA@example.com' });

    expect(res.status).toBe(409);
    expect(await UserModel.countDocuments()).toBe(1);
  });

  it('409: dos registros simultáneos con el mismo correo crean un solo usuario', async () => {
    const [a, b] = await Promise.all([register(validUser), register(validUser)]);

    expect([a.status, b.status].sort()).toEqual([201, 409]);
    expect(await UserModel.countDocuments()).toBe(1);
  });
});

describe('POST /api/auth/login', () => {
  it('200: inicia sesión con credenciales válidas y devuelve token y usuario limpio', async () => {
    await register(validUser);

    const res = await login({
      email: validUser.email,
      password: validUser.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ name: 'Ana Pérez', roles: ['client'] });
    expect(res.body.user.id).toEqual(expect.any(String));
    expect(res.body.user).not.toHaveProperty('password');

    const payload = jwt.verify(res.body.token, env.JWT_SECRET) as jwt.JwtPayload;
    expect(payload.id).toBe(res.body.user.id);
    expect(payload.roles).toEqual(['client']);
  });

  it('200: permite iniciar sesión con el correo en otras mayúsculas', async () => {
    await register(validUser);

    const res = await login({
      email: '  ANA@Example.COM ',
      password: validUser.password,
    });

    expect(res.status).toBe(200);
  });

  it('401: devuelve el mismo cuerpo para contraseña incorrecta y correo inexistente', async () => {
    await register(validUser);

    const wrongPass = await login({
      email: validUser.email,
      password: 'clave-incorrecta',
    });
    const unknownEmail = await login({
      email: 'noexiste@example.com',
      password: validUser.password,
    });

    expect(wrongPass.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPass.body).toEqual(unknownEmail.body);
  });

  it('403: cuenta desactivada con contraseña correcta', async () => {
    await register(validUser);
    await UserModel.updateOne({ email: validUser.email }, { active: false });

    const res = await login({
      email: validUser.email,
      password: validUser.password,
    });

    expect(res.status).toBe(403);
  });

  it('401: cuenta desactivada con contraseña incorrecta', async () => {
    await register(validUser);
    await UserModel.updateOne({ email: validUser.email }, { active: false });

    const res = await login({
      email: validUser.email,
      password: 'clave-incorrecta',
    });

    expect(res.status).toBe(401);
  });

  it.each([
    ['sin correo', { password: validUser.password }],
    ['sin contraseña', { email: validUser.email }],
    ['correo inválido', { email: 'no-correo', password: validUser.password }],
  ])('400: %s', async (_caso, payload) => {
    const res = await login(payload);

    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });
});