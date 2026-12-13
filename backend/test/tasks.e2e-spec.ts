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
  user: { id: string; email: string; totalXp: number; currentStreak: number };
}

interface TaskBody {
  id: string;
  title: string;
  status: string;
  dueAt: string;
  subtasks: Array<{ id: string; title: string; isDone: boolean }>;
}

describe('Categories, Tasks, Subtasks & Templates (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  const suffix = Date.now();
  const emailA = `user-a-${suffix}@ingatin.test`;
  const emailB = `user-b-${suffix}@ingatin.test`;
  let tokenA = '';
  let tokenB = '';
  let taskAId = '';
  let categoryAId = '';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    dataSource = app.get(DataSource);

    const resA = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'User A', email: emailA, password: 'Password123' })
      .expect(201);
    tokenA = (resA.body as AuthBody).accessToken;

    const resB = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ name: 'User B', email: emailB, password: 'Password123' })
      .expect(201);
    tokenB = (resB.body as AuthBody).accessToken;
  });

  afterAll(async () => {
    await dataSource
      .getRepository(User)
      .createQueryBuilder()
      .delete()
      .where('email IN (:...emails)', { emails: [emailA, emailB] })
      .execute();
    await app.close();
  });

  it('Endpoint privat menolak request tanpa token (401)', async () => {
    await request(app.getHttpServer()).get('/api/tasks').expect(401);
    await request(app.getHttpServer()).get('/api/categories').expect(401);
    await request(app.getHttpServer()).get('/api/templates').expect(401);
  });

  it('Validasi tugas menolak link javascript: (400) dan UUID tidak valid (400)', async () => {
    await request(app.getHttpServer())
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Tugas XSS Test',
        dueAt: new Date(Date.now() + 3600_000).toISOString(),
        link: 'javascript:alert(1)',
      })
      .expect(400);

    await request(app.getHttpServer())
      .get('/api/tasks/bukan-uuid')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(400);
  });

  it('CRUD kategori, tugas, subtugas, dan snooze berjalan untuk User A', async () => {
    const catRes = await request(app.getHttpServer())
      .get('/api/categories')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    const categories = catRes.body as Array<{ id: string; name: string }>;
    expect(categories.length).toBeGreaterThanOrEqual(3);
    categoryAId = categories[0].id;

    const dueAt = new Date(Date.now() + 2 * 3600_000).toISOString();
    const createRes = await request(app.getHttpServer())
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Kerjakan Tugas JWT',
        description: 'Implementasi guard dan validasi',
        dueAt,
        categoryId: categoryAId,
        priority: 'high',
        link: 'https://nestjs.com',
        repeatRule: 'daily',
        reminderOffsets: [60],
        subtasks: [{ title: 'Buat DTO' }],
      })
      .expect(201);

    const created = createRes.body as TaskBody;
    expect(created.title).toBe('Kerjakan Tugas JWT');
    expect(created.subtasks).toHaveLength(1);
    taskAId = created.id;

    // Snooze +1 hari
    const snoozeRes = await request(app.getHttpServer())
      .patch(`/api/tasks/${taskAId}/snooze`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);
    const snoozedDue = new Date((snoozeRes.body as TaskBody).dueAt).getTime();
    expect(snoozedDue).toBeGreaterThan(new Date(dueAt).getTime());

    // Tambah dan toggle subtugas
    const addSubRes = await request(app.getHttpServer())
      .post(`/api/tasks/${taskAId}/subtasks`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Tambah unit test' })
      .expect(201);
    const newSubId = (addSubRes.body as { id: string }).id;

    await request(app.getHttpServer())
      .patch(`/api/tasks/${taskAId}/subtasks/${newSubId}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ isDone: true })
      .expect(200);
  });

  it('User B tidak bisa membaca, mengubah, atau menghapus data milik User A (404)', async () => {
    await request(app.getHttpServer())
      .get(`/api/tasks/${taskAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(404);

    await request(app.getHttpServer())
      .patch(`/api/tasks/${taskAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ title: 'Diubah User B' })
      .expect(404);

    await request(app.getHttpServer())
      .delete(`/api/tasks/${taskAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(404);

    await request(app.getHttpServer())
      .delete(`/api/categories/${categoryAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(404);
  });

  it('Complete tugas menaikkan XP, streak, dan membuat kejadian berulang berikutnya', async () => {
    const completeRes = await request(app.getHttpServer())
      .patch(`/api/tasks/${taskAId}/complete`)
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);

    const body = completeRes.body as {
      task: TaskBody;
      nextTask: TaskBody | null;
      xpEarned: number;
      user: AuthBody['user'];
    };

    expect(body.task.status).toBe('done');
    expect(body.xpEarned).toBeGreaterThanOrEqual(15);
    expect(body.user.totalXp).toBeGreaterThanOrEqual(15);
    expect(body.user.currentStreak).toBe(1);
    expect(body.nextTask).toBeTruthy();
    expect(body.nextTask?.subtasks.every((s) => !s.isDone)).toBe(true);
  });

  it('GET /api/templates dan POST /api/templates/programmer/apply membuat tugas rutinitas', async () => {
    const listRes = await request(app.getHttpServer())
      .get('/api/templates')
      .set('Authorization', `Bearer ${tokenA}`)
      .expect(200);

    const templates = listRes.body as Array<{
      key: string;
      items: Array<{ id: string }>;
    }>;
    expect(templates.some((t) => t.key === 'programmer')).toBe(true);

    const applyRes = await request(app.getHttpServer())
      .post('/api/templates/programmer/apply')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        items: [{ id: 'prog-pr-review', time: '09:15' }],
      })
      .expect(201);

    expect((applyRes.body as { createdCount: number }).createdCount).toBe(1);
  });
});
