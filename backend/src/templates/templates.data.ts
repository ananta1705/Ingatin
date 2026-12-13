import { RepeatRule, TaskPriority } from '../tasks/task.enums.js';

export interface RoutineTemplateItem {
  id: string;
  title: string;
  description: string;
  defaultTime: string;
  repeatRule: RepeatRule;
  priority: TaskPriority;
  mondayOnly?: boolean;
}

export interface RoutineTemplate {
  key: 'programmer' | 'mahasiswa' | 'kantor';
  name: string;
  roleLabel: string;
  description: string;
  defaultCategoryName: string;
  accentColor: string;
  items: RoutineTemplateItem[];
}

export const ROUTINE_TEMPLATES: ReadonlyArray<RoutineTemplate> = [
  {
    key: 'programmer',
    name: 'Rutinitas Programmer',
    roleLabel: 'Developer / Engineer',
    description:
      'Jaga ritme kerja tim dev setiap hari kerja: review kode, pantau issue, cek CI, dan update progres.',
    defaultCategoryName: 'Kerja',
    accentColor: '#1F6FD1',
    items: [
      {
        id: 'prog-pr-review',
        title: 'Cek PR yang perlu di-review',
        description: 'Tinjau pull request tim yang menunggu persetujuan pagi ini.',
        defaultTime: '09:00',
        repeatRule: RepeatRule.WEEKDAYS,
        priority: TaskPriority.HIGH,
      },
      {
        id: 'prog-new-issues',
        title: 'Cek issue baru',
        description: 'Sortir laporan bug atau task baru yang masuk ke board.',
        defaultTime: '09:30',
        repeatRule: RepeatRule.WEEKDAYS,
        priority: TaskPriority.MEDIUM,
      },
      {
        id: 'prog-ci-check',
        title: 'Cek CI gagal',
        description: 'Pastikan pipeline build dan test berjalan hijau sebelum mulai fitur baru.',
        defaultTime: '10:00',
        repeatRule: RepeatRule.WEEKDAYS,
        priority: TaskPriority.HIGH,
      },
      {
        id: 'prog-task-update',
        title: 'Update status task',
        description: 'Perbarui progres tiket dan catatan harian sebelum jam pulang.',
        defaultTime: '16:30',
        repeatRule: RepeatRule.WEEKDAYS,
        priority: TaskPriority.MEDIUM,
      },
    ],
  },
  {
    key: 'mahasiswa',
    name: 'Rutinitas Mahasiswa',
    roleLabel: 'Kuliah & Praktikum',
    description:
      'Atur jadwal mingguan dan harian agar laprak, email dosen, dan persiapan kelas selalu terkendali.',
    defaultCategoryName: 'Kuliah',
    accentColor: '#3FA34D',
    items: [
      {
        id: 'mhs-weekly-deadlines',
        title: 'Cek deadline tugas minggu ini',
        description: 'Rekap semua tugas, kuis, dan praktikum yang jatuh tempo pekan ini.',
        defaultTime: '08:00',
        repeatRule: RepeatRule.WEEKLY,
        priority: TaskPriority.HIGH,
        mondayOnly: true,
      },
      {
        id: 'mhs-dosen-email',
        title: 'Cek email dosen',
        description: 'Periksa pengumuman kelas, revisi bimbingan, atau balasan dosen.',
        defaultTime: '17:00',
        repeatRule: RepeatRule.DAILY,
        priority: TaskPriority.MEDIUM,
      },
      {
        id: 'mhs-laprak',
        title: 'Cicil laprak 1 jam',
        description: 'Kerjakan laporan praktikum sedikit demi sedikit supaya tidak menumpuk.',
        defaultTime: '19:00',
        repeatRule: RepeatRule.DAILY,
        priority: TaskPriority.HIGH,
      },
      {
        id: 'mhs-class-schedule',
        title: 'Cek jadwal kelas besok',
        description: 'Siapkan modul, tugas bawaan, dan ruangan untuk kuliah besok pagi.',
        defaultTime: '20:00',
        repeatRule: RepeatRule.DAILY,
        priority: TaskPriority.LOW,
      },
    ],
  },
  {
    key: 'kantor',
    name: 'Rutinitas Pekerja Kantor',
    roleLabel: 'Operasional & Bisnis',
    description:
      'Mulai hari dengan agenda rapat yang jelas, balas pesan prioritas, dan tutup hari dengan rekap kerja.',
    defaultCategoryName: 'Kerja',
    accentColor: '#F5A524',
    items: [
      {
        id: 'kantor-meeting-agenda',
        title: 'Cek agenda rapat',
        description: 'Siapkan materi dan catatan sebelum rapat harian dimulai.',
        defaultTime: '08:30',
        repeatRule: RepeatRule.WEEKDAYS,
        priority: TaskPriority.HIGH,
      },
      {
        id: 'kantor-important-emails',
        title: 'Balas email penting',
        description: 'Tindak lanjuti pesan dari klien, atasan, dan rekan lintas divisi.',
        defaultTime: '10:00',
        repeatRule: RepeatRule.WEEKDAYS,
        priority: TaskPriority.MEDIUM,
      },
      {
        id: 'kantor-daily-recap',
        title: 'Rekap pekerjaan hari ini',
        description: 'Catat hal yang sudah selesai dan daftar prioritas untuk besok pagi.',
        defaultTime: '17:00',
        repeatRule: RepeatRule.WEEKDAYS,
        priority: TaskPriority.MEDIUM,
      },
    ],
  },
];
