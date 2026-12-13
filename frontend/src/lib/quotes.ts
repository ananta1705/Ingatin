export interface DailyQuote {
  text: string;
  category: string;
  author: string;
}

export const DAILY_QUOTES: ReadonlyArray<DailyQuote> = [
  {
    text: 'Langkah kecil hari ini jauh lebih berharga daripada rencana besar yang terus ditunda.',
    category: 'KONSISTENSI',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Deadline bukan musuhmu; ia adalah pengingat kapan kamu perlu mulai bergerak lebih awal.',
    category: 'WAKTU',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Pecah tugas raksasa menjadi tiga checklist kecil, lalu selesaikan satu sebelum makan siang.',
    category: 'FOKUS',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Rutinitas pagi yang tenang menghemat setengah energi pengambilan keputusanmu seharian.',
    category: 'RUTINITAS',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Bukan soal seberapa cepat kamu berlari, melainkan seberapa jarang kamu berhenti total.',
    category: 'STREAK',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Lima belas menit menyicil laporan praktikum malam ini akan menyelamatkan tidurmu besok.',
    category: 'KULIAH',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Review kode kecil tiap pagi mencegah tumpukan bug besar menjelang rilis Jumat.',
    category: 'KERJA',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Catatan yang tertulis rapi membebaskan pikiranmu untuk benar-benar berpikir jernih.',
    category: 'KEJERNIHAN',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Pilih satu tugas terpenting hari ini dan jadikan ia kemenangan pertamamu.',
    category: 'PRIORITAS',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Menunda dengan sadar untuk istirahat itu sehat; menunda tanpa jadwal itu melelahkan.',
    category: 'KESEIMBANGAN',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Disiplin adalah bentuk kasih sayang pada dirimu di masa depan.',
    category: 'KEBIASAAN',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Satu kotak centang selesai memberi sinyal positif bagi otak untuk melanjutkan kotak berikutnya.',
    category: 'PROGRES',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Jangan menunggu motivasi datang mengetuk; mulai saja dua menit, motivasi akan menyusul.',
    category: 'AKSI',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Jadwal yang realistis selalu menang melawan daftar tugas panjang yang mustahil selesai.',
    category: 'PERENCANAAN',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Tutup hari kerja dengan rekap singkat agar esok pagi kamu tidak mulai dari nol.',
    category: 'KERJA',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Kesempurnaan versi pertama adalah selesai tepat waktu; revisi bisa menyusul dengan tenang.',
    category: 'KARYA',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Setiap streak panjang selalu dimulai dari satu hari yang berhasil kamu tuntaskan.',
    category: 'STREAK',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Beri warna pada prioritasmu, tapi jangan beri semua hal label mendesak.',
    category: 'PRIORITAS',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Cek jadwal esok malam sebelum tidur membuat pagimu terasa dua kali lebih ringan.',
    category: 'RUTINITAS',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Kemajuan 1% setiap hari terasa pelan di minggu pertama, tapi luar biasa di bulan ketiga.',
    category: 'KONSISTENSI',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Saat tugas terasa berat, kurangi target awalnya, bukan impiannya.',
    category: 'KETEKUNAN',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Fokus penuh selama 25 menit tanpa notifikasi mengalahkan 2 jam bekerja sambil terpecah.',
    category: 'FOKUS',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Tautkan link referensi langsung di tugasmu agar tidak habis waktu mencari tab lama.',
    category: 'EFISIENSI',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Kalender yang bersih memberi ruang bernapas di antara jadwal padatmu.',
    category: 'KESEIMBANGAN',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Kesalahan hari ini adalah bahan evaluasi, bukan alasan untuk memutus kebiasaan baik.',
    category: 'MENTALITAS',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Selesaikan hal kecil yang memakan waktu kurang dari tiga menit sebelum menumpuk.',
    category: 'AKSI',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Menjaga ritme lebih mudah daripada membangun ulang momentum dari awal.',
    category: 'RUTINITAS',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Rayakan setiap tugas yang selesai; progres kecil tetap layak dihargai.',
    category: 'APRESIASI',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Pekerjaan terbaik lahir dari pikiran yang teratur dan jeda istirahat yang cukup.',
    category: 'KESEIMBANGAN',
    author: 'Catatan Ingatin',
  },
  {
    text: 'Hari ini adalah kesempatan terbaik untuk menuntaskan satu hal yang sudah lama menunggu.',
    category: 'FOKUS',
    author: 'Catatan Ingatin',
  },
];

export function getDailyQuote(date: Date = new Date()): DailyQuote {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  const index = Math.abs(dayOfYear) % DAILY_QUOTES.length;
  return DAILY_QUOTES[index] ?? DAILY_QUOTES[0];
}
