import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { User } from '../src/users/user.entity.js';

interface AuthBody {
  accessToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    passwordHash?: string;
    totalXp: number;
    currentStreak: number;
  };
}

describe('Auth & Keamanan (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  const testEmail = `auth-e2e-${Date.now()}@ingatin.test`;
  let accessToken = '';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    dataSource = app.get(DataSource);
  });

  afterAll(async () => {
    await dataSource
      .getRepository(User)
      .createQueryBuilder()
      .delete()
      .where('email = :email', { email: testEmail })
      .execute();
    await app.close();
  });

  it('POST /api/auth/register menolak password lemah (400) dan properti asing (400)', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'Tes User',
        email: testEmail,
        password: 'passwordtanpaangka',
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'Tes User',
        email: testEmail,
        password: 'Password123',
        role: 'admin',
      })
      .expect(400);
  });

  it('POST /api/auth/register berhasil (201) tanpa mengembalikan passwordHash dan password di DB diawali $2b$', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'Mahananta Tester',
        email: testEmail.toUpperCase(),
        password: 'Password123',
      })
      .expect(201);

    const body = res.body as AuthBody;
    expect(body.accessToken).toBeTruthy();
    expect(body.user.email).toBe(testEmail);
    expect(body.user.passwordHash).toBeUndefined();

    const dbUser = await dataSource
      .getRepository(User)
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email: testEmail })
      .getOne();

    expect(dbUser).toBeTruthy();
    expect(dbUser?.passwordHash.startsWith('$2b$')).toBe(true);
  });

  it('POST /api/auth/register email duplikat membalas 409', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'Mahananta Duplikat',
        email: testEmail,
        password: 'Password123',
      })
      .expect(409);
  });

  it('GET /api/auth/me tanpa token atau token palsu membalas 401', async () => {
    await request(app.getHttpServer()).get('/api/auth/me').expect(401);

    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', 'Bearer token-palsu-123')
      .expect(401);
  });

  it('POST /api/auth/login sukses (200) berisi accessToken & GET /api/auth/me dengan token (200)', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: 'Password123',
      })
      .expect(200);

    const body = loginRes.body as AuthBody;
    expect(body.accessToken).toBeTruthy();
    expect(body.user.passwordHash).toBeUndefined();
    accessToken = body.accessToken;

    const meRes = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect((meRes.body as AuthBody['user']).email).toBe(testEmail);
    expect((meRes.body as AuthBody['user']).passwordHash).toBeUndefined();
  });

  it('POST /api/auth/login salah (401) membalas pesan generik dan percobaan ke-6 membalas 429', async () => {
    // Login sudah dipanggil 1 kali pada skenario sukses di atas; 4 kali gagal berikutnya masih 401, lalu ke-6 membalas 429
    for (let i = 0; i < 4; i += 1) {
      const failRes = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: testEmail,
          password: 'PasswordSalah1',
        })
        .expect(401);

      expect((failRes.body as { message: string }).message).toBe(
        'Email atau password salah',
      );
    }

    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: 'PasswordSalah1',
      })
      .expect(429);
  });
});
