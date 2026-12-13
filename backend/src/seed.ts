import { NestFactory } from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module.js';
import { CategoriesService } from './categories/categories.service.js';
import { Category } from './categories/category.entity.js';
import {
  createJakartaDueAt,
  getJakartaDateString,
  shiftDateString,
} from './tasks/jakarta-date.util.js';
import { Subtask } from './tasks/subtask.entity.js';
import { Task } from './tasks/task.entity.js';
import { RepeatRule, TaskPriority, TaskStatus } from './tasks/task.enums.js';
import { User } from './users/user.entity.js';

interface SeedTaskSpec {
  title: string;
  description: string | null;
  categoryName: string;
  dueAt: Date;
  priority: TaskPriority;
  status: TaskStatus;
  link: string | null;
  repeatRule: RepeatRule;
  reminderOffsets: number[];
  completedAt: Date | null;
  xpAwarded: number;
  subtasks: Array<{ title: string; isDone: boolean }>;
}

async function seed(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const dataSource = app.get(DataSource);
    const categoriesService = app.get(CategoriesService);
    const userRepo = dataSource.getRepository(User);
    const taskRepo = dataSource.getRepository(Task);
    const subtaskRepo = dataSource.getRepository(Subtask);

    const demoEmail = 'demo@ingatin.test';
    const now = new Date();
    const todayStr = getJakartaDateString(now);

    let user = await userRepo.findOne({ where: { email: demoEmail } });
    if (!user) {
      const passwordHash = await bcrypt.hash('Demo12345', 10);
      user = userRepo.create({
        name: 'Mahananta',
        email: demoEmail,
        passwordHash,
        totalXp: 135,
        currentStreak: 3,
        longestStreak: 5,
        lastCompletedDate: todayStr,
      });
      user = await userRepo.save(user);
    } else {
      let dirty = false;
      if (user.name !== 'Mahananta') {
        user.name = 'Mahananta';
        dirty = true;
      }
      // Pastikan akun demo tetap memiliki skor awal yang rapi jika di-seed ulang saat kosong
      if (user.totalXp === 0) {
        user.totalXp = 135;
        user.currentStreak = 3;
        user.longestStreak = 5;
        user.lastCompletedDate = todayStr;
        dirty = true;
      }
      if (dirty) {
        user = await userRepo.save(user);
      }
    }

    const categories: Category[] =
      await categoriesService.seedDefaultCategories(user.id);
    const categoryByName = new Map(
      categories.map((cat) => [cat.name.toLowerCase(), cat.id]),
    );

    const existingTaskCount = await taskRepo.count({
      where: { userId: user.id },
    });
    if (existingTaskCount > 0) {
      console.log(
        `Akun demo (${demoEmail}) sudah memiliki ${existingTaskCount} tugas. Melewati pembuatan ulang.`,
      );
      return;
    }

    const yesterdayStr = shiftDateString(todayStr, -1);
    const twoDaysAgoStr = shiftDateString(todayStr, -2);
    const threeDaysAgoStr = shiftDateString(todayStr, -3);
    const tomorrowStr = shiftDateString(todayStr, 1);
    const plus2Str = shiftDateString(todayStr, 2);
    const plus3Str = shiftDateString(todayStr, 3);
    const plus5Str = shiftDateString(todayStr, 5);

    // Buat 15 tugas variatif: terlambat, hari ini (beberapa jam ke depan & selesai), mendatang, plus subtugas & link aman
    const specs: SeedTaskSpec[] = [
      {
        title: 'Kirim revisi proposal PKL',
        description: 'Unggah PDF revisi bab 1-3 ke portal akademik kampus.',
        categoryName: 'Kuliah',
        dueAt: createJakartaDueAt(yesterdayStr, '16:00'),
        priority: TaskPriority.HIGH,
        status: TaskStatus.TODO,
        link: 'https://classroom.google.com',
        repeatRule: RepeatRule.NONE,
        reminderOffsets: [60, 1440],
        completedAt: null,
        xpAwarded: 0,
        subtasks: [
          { title: 'Perbaiki daftar pustaka', isDone: true },
          { title: 'Cek tanda tangan dosen pembimbing', isDone: false },
        ],
      },
      {
        title: 'Balas email HR soal jadwal interview',
        description: 'Konfirmasi ketersediaan slot pukul 10.00 WIB.',
        categoryName: 'Kerja',
        dueAt: createJakartaDueAt(yesterdayStr, '11:30'),
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.TODO,
        link: null,
        repeatRule: RepeatRule.NONE,
        reminderOffsets: [60],
        completedAt: null,
        xpAwarded: 0,
        subtasks: [],
      },
      {
        title: 'Review PR fitur autentikasi JWT',
        description: 'Cek middleware helmet, throttler, dan validasi DTO pada backend.',
        categoryName: 'Kerja',
        dueAt: new Date(now.getTime() + 90 * 60 * 1000),
        priority: TaskPriority.HIGH,
        status: TaskStatus.TODO,
        link: 'https://github.com',
        repeatRule: RepeatRule.WEEKDAYS,
        reminderOffsets: [30, 60],
        completedAt: null,
        xpAwarded: 0,
        subtasks: [
          { title: 'Cek unit test auth.service.ts', isDone: true },
          { title: 'Verifikasi guard di semua route privat', isDone: false },
          { title: 'Tulis komentar review di GitHub', isDone: false },
        ],
      },
      {
        title: 'Cicil laporan praktikum Keamanan Web',
        description: 'Tambahkan screenshot response header helmet dan token Bearer.',
        categoryName: 'Kuliah',
        dueAt: new Date(now.getTime() + 3 * 60 * 60 * 1000),
        priority: TaskPriority.HIGH,
        status: TaskStatus.TODO,
        link: 'https://docs.nestjs.com',
        repeatRule: RepeatRule.DAILY,
        reminderOffsets: [60, 180],
        completedAt: null,
        xpAwarded: 0,
        subtasks: [
          { title: 'Screenshot login accessToken', isDone: true },
          { title: 'Screenshot response 401 tanpa token', isDone: true },
          { title: 'Screenshot rate limit 429', isDone: false },
          { title: 'Tulis ringkasan mitigasi SQLi & XSS', isDone: false },
        ],
      },
      {
        title: 'Standup & sinkronisasi sprint sore',
        description: 'Laporkan progres modul kalender dan kendala integrasi.',
        categoryName: 'Kerja',
        dueAt: new Date(now.getTime() + 5 * 60 * 60 * 1000),
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.TODO,
        link: 'https://meet.google.com',
        repeatRule: RepeatRule.WEEKDAYS,
        reminderOffsets: [15],
        completedAt: null,
        xpAwarded: 0,
        subtasks: [],
      },
      {
        title: 'Minum air 2L & peregangan sore',
        description: 'Istirahatkan mata 10 menit dari layar laptop.',
        categoryName: 'Pribadi',
        dueAt: createJakartaDueAt(todayStr, '20:30'),
        priority: TaskPriority.LOW,
        status: TaskStatus.TODO,
        link: null,
        repeatRule: RepeatRule.DAILY,
        reminderOffsets: [30],
        completedAt: null,
        xpAwarded: 0,
        subtasks: [],
      },
      {
        title: 'Cek CI pipeline pagi',
        description: 'Pastikan seluruh test suite e2e lolos di branch main.',
        categoryName: 'Kerja',
        dueAt: createJakartaDueAt(todayStr, '09:30'),
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.DONE,
        link: null,
        repeatRule: RepeatRule.WEEKDAYS,
        reminderOffsets: [30],
        completedAt: createJakartaDueAt(todayStr, '09:15'),
        xpAwarded: 15,
        subtasks: [],
      },
      {
        title: 'Rapikan catatan kuliah Basis Data',
        description: 'Ringkas materi indexing PostgreSQL dan normalisasi.',
        categoryName: 'Kuliah',
        dueAt: createJakartaDueAt(todayStr, '13:00'),
        priority: TaskPriority.LOW,
        status: TaskStatus.DONE,
        link: null,
        repeatRule: RepeatRule.NONE,
        reminderOffsets: [60],
        completedAt: createJakartaDueAt(todayStr, '12:40'),
        xpAwarded: 15,
        subtasks: [],
      },
      {
        title: 'Kuis Pemrograman Web Pekan 11',
        description: 'Materi JWT, bcrypt, CORS, dan OWASP dasar.',
        categoryName: 'Kuliah',
        dueAt: createJakartaDueAt(tomorrowStr, '10:00'),
        priority: TaskPriority.HIGH,
        status: TaskStatus.TODO,
        link: 'https://owasp.org',
        repeatRule: RepeatRule.NONE,
        reminderOffsets: [60, 1440],
        completedAt: null,
        xpAwarded: 0,
        subtasks: [
          { title: 'Baca ulang catatan bcrypt & salt rounds', isDone: false },
          { title: 'Latihan soal SQL Injection', isDone: false },
        ],
      },
      {
        title: 'Belanja kebutuhan mingguan kos',
        description: 'Beli kopi, buah, roti gandum, dan sabun cuci.',
        categoryName: 'Pribadi',
        dueAt: createJakartaDueAt(tomorrowStr, '18:00'),
        priority: TaskPriority.LOW,
        status: TaskStatus.TODO,
        link: null,
        repeatRule: RepeatRule.WEEKLY,
        reminderOffsets: [120],
        completedAt: null,
        xpAwarded: 0,
        subtasks: [
          { title: 'Kopi tubruk', isDone: false },
          { title: 'Pisang & apel', isDone: false },
        ],
      },
      {
        title: 'Presentasi progres proyek ke dosen',
        description: 'Demo live login JWT, CRUD tugas, dan filter per user.',
        categoryName: 'Kuliah',
        dueAt: createJakartaDueAt(plus2Str, '13:30'),
        priority: TaskPriority.HIGH,
        status: TaskStatus.TODO,
        link: null,
        repeatRule: RepeatRule.NONE,
        reminderOffsets: [60, 1440],
        completedAt: null,
        xpAwarded: 0,
        subtasks: [
          { title: 'Siapkan slide 5 halaman', isDone: false },
          { title: 'Uji skenario 401 & 404 sebelum demo', isDone: false },
        ],
      },
      {
        title: 'Update dokumentasi API README',
        description: 'Tambahkan contoh curl untuk endpoint auth dan tasks.',
        categoryName: 'Kerja',
        dueAt: createJakartaDueAt(plus3Str, '15:00'),
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.TODO,
        link: 'https://github.com',
        repeatRule: RepeatRule.NONE,
        reminderOffsets: [60],
        completedAt: null,
        xpAwarded: 0,
        subtasks: [],
      },
      {
        title: 'Jogging pagi 30 menit',
        description: 'Lari santai di taman dekat kampus.',
        categoryName: 'Pribadi',
        dueAt: createJakartaDueAt(plus5Str, '06:30'),
        priority: TaskPriority.LOW,
        status: TaskStatus.TODO,
        link: null,
        repeatRule: RepeatRule.WEEKLY,
        reminderOffsets: [60],
        completedAt: null,
        xpAwarded: 0,
        subtasks: [],
      },
      {
        title: 'Backup database proyek ke cloud',
        description: 'Ekspor dump PostgreSQL mingguan.',
        categoryName: 'Kerja',
        dueAt: createJakartaDueAt(yesterdayStr, '19:00'),
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.DONE,
        link: null,
        repeatRule: RepeatRule.WEEKLY,
        reminderOffsets: [60],
        completedAt: createJakartaDueAt(yesterdayStr, '18:30'),
        xpAwarded: 15,
        subtasks: [],
      },
      {
        title: 'Susun jadwal belajar pekan ini',
        description: 'Tentukan prioritas mata kuliah dan proyek sampingan.',
        categoryName: 'Pribadi',
        dueAt: createJakartaDueAt(twoDaysAgoStr, '20:00'),
        priority: TaskPriority.LOW,
        status: TaskStatus.DONE,
        link: null,
        repeatRule: RepeatRule.WEEKLY,
        reminderOffsets: [60],
        completedAt: createJakartaDueAt(twoDaysAgoStr, '19:45'),
        xpAwarded: 15,
        subtasks: [],
      },
      {
        title: 'Baca artikel keamanan REST API',
        description: 'Pelajari rate limiting dan security headers.',
        categoryName: 'Kuliah',
        dueAt: createJakartaDueAt(threeDaysAgoStr, '21:00'),
        priority: TaskPriority.LOW,
        status: TaskStatus.DONE,
        link: 'https://cheatsheetseries.owasp.org',
        repeatRule: RepeatRule.NONE,
        reminderOffsets: [],
        completedAt: createJakartaDueAt(threeDaysAgoStr, '20:10'),
        xpAwarded: 15,
        subtasks: [],
      },
    ];

    for (const spec of specs) {
      const task = taskRepo.create({
        userId: user.id,
        categoryId: categoryByName.get(spec.categoryName.toLowerCase()) ?? null,
        title: spec.title,
        description: spec.description,
        dueAt: spec.dueAt,
        priority: spec.priority,
        status: spec.status,
        link: spec.link,
        repeatRule: spec.repeatRule,
        reminderOffsets: spec.reminderOffsets,
        completedAt: spec.completedAt,
        xpAwarded: spec.xpAwarded,
      });
      const savedTask = await taskRepo.save(task);

      if (spec.subtasks.length > 0) {
        const subtaskEntities = spec.subtasks.map((sub, idx) =>
          subtaskRepo.create({
            taskId: savedTask.id,
            title: sub.title,
            isDone: sub.isDone,
            position: idx,
          }),
        );
        await subtaskRepo.save(subtaskEntities);
      }
    }

    console.log(
      `Berhasil mengisi ${specs.length} tugas demo untuk akun ${demoEmail} (password: Demo12345).`,
    );
  } finally {
    await app.close();
  }
}

void seed().catch((err: unknown) => {
  console.error('Gagal menjalankan seeder:', err);
  process.exit(1);
});
