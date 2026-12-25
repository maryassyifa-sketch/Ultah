/* Konfigurasi seluruh teks, foto, dan tautan lagu untuk website Jannah.
   Arya dapat mengubah cerita foto atau youtubeId langsung di file ini. */
const CONFIG = {
  penerima: "Nurjannah Ratuloly",
  panggilan: "Jannah",
  pengirim: "Arya",
  tanggalUlangTahun: "2026-12-26",
  tanggalJadian: "2025-12-27",

  /* Lagu utama dari folder assets/lagu (salinan resmi dari Aset/lagu) */
  lagu: "assets/lagu/about-you.mp3",

  /* Ganti ID YouTube di bawah bila ingin memakai versi lagu lain.
     Default saat ini: The 1975 - About You (Official) */
  youtubeId: "tGv7CUutzqU",

  tombolKembali: "Kembali",

  amplop: {
    judul: "Tekan Amplopnya",
    petunjuk: "Ketuk amplop untuk membuka",
    labelKartu: "Untuk Jannah",
  },

  ucapan: {
    barisAtas: "Happy Birthday",
    barisBawah: "& Anniversary",
    tanggal: "26 & 27 Desember 2026",
    subjudul: "Untuk Nurjannah Ratuloly, selamat bertambah usia ke-21",
    tombol: "Tap untuk kejutan",
  },

  menu: {
    judul: "Pilih Kejutanmu",
    subjudul: "Buka satu per satu sesuai hatimu",
    item: [
      { id: "journey", label: "Journey", keterangan: "Recap 365 hari dan galeri foto" },
      { id: "moment", label: "Moment", keterangan: "Surat kecil untuk Jannah" },
      { id: "playlist", label: "Playlist", keterangan: "Lagu yang selalu mengingatkanmu" },
      { id: "gift", label: "Gift", keterangan: "Kue ulang tahun dan ucapan anniversary" },
    ],
  },

  journey: {
    judul: "Our Journey",
    rentang: "27 Desember 2025 · 27 Desember 2026",
    targetHari: 365,
    labelHari: "Hari Penuh Cerita Bersama",
    judulGaleri: "Album Kenangan",
    petunjukGaleri: "Ketuk tiap polaroid untuk melihat cerita di baliknya",
    kenangan: [
      {
        nomor: "01",
        label: "Awal Pertemuan",
        judul: "Teras Samarinda",
        isi: "Tempat pertama kali langkah kita bertemu dan cerita ini dimulai.",
      },
      {
        nomor: "02",
        label: "27 Desember",
        judul: "Hari Jadian Kita",
        isi: "Di Teras Samarinda, Arya mengutarakan perasaan untuk Jannah.",
      },
      {
        nomor: "03",
        label: "Selalu Terbayang",
        judul: "Wajah dan Suaramu",
        isi: "Teras Samarinda selalu menjadi tempat Arya mengingat wajah dan suara Jannah.",
      },
    ],
  },

  moment: {
    judul: "Untuk Jannah",
    petunjukSurat: "Ketuk surat untuk menampilkan seluruh isi",
    tombolLagu: "Putar Lagu",
    tombolLaguAktif: "Jeda Lagu",
    laguError: "Audio tidak dapat diputar",
    fotoUtama: "assets/foto/01.jpg",
    altFotoUtama: "Kenangan Arya dan Jannah",
  },

  /* Surat persis sesuai 01_PRD.md — jangan diubah */
  surat: `Selamat Ulang tahun, Pacarku Tersayang

Semoga di umur yang baru ini kamu selalu sehat, bahagia, dan semua hal baik yang lagi kamu perjuangkan dilancarkan satu per satu. Terima kasih ya sudah hadir dan selalu jadi alasan aku buat tersenyum, bahkan di hari-hari yang lagi berat atau sibuk.

Kalau ingat lagi tempat pertama kali aku nembak kamu dulu, rasanya masih sama hangatnya sampai sekarang. Seperti lagu yang sering bikin aku keinget kamu—setiap kali lewat atau teringat tempat itu, rasanya selalu bikin aku sadar betapa beruntungnya aku bisa punya kamu.

Tetap jadi Jannah yang aku kenal dan aku sayang, ya. Semoga kita bisa terus tumbuh bareng dan merayakan banyak ulang tahun lainnya bersama. Sekali lagi, selamat ulang tahun!

I Lovee Youu moree Sayangku`,

  playlist: {
    judul: "Our Playlist",
    judulLagu: "About You",
    artis: "The 1975",
    petunjukPutar: "Ketuk untuk memutar video YouTube",
    tombolAudioPutar: "Putar Lagu Langsung (MP3)",
    tombolAudioJeda: "Jeda Lagu (MP3)",
    pesanKosong: "Tautan YouTube belum diisi. Tambahkan youtubeId di js/config.js.",
    fotoBingkai: [
      { src: "assets/foto/02.jpg", alt: "Foto kenangan berdua di bingkai pertama" },
      { src: "assets/foto/06.jpg", alt: "Foto senyum berdua di bingkai kedua" },
      { src: "assets/foto/08.jpg", alt: "Potret manis Jannah di bingkai ketiga" },
    ],
  },

  gift: {
    judul: "Make a Wish",
    subjudul: "Selamat Ulang Tahun ke-21, Jannah",
    tanggalUltah: "26 Desember 2026",
    tombolTiup: "Tiup Lilinnya",
    tombolUlang: "Nyalakan Lilin Lagi",
    penutup: {
      lencana: "27 Desember · 1st Anniversary",
      judul: "Happy Anniversary, Sayang",
      pesan:
        "Satu tahun berlalu sejak 27 Desember di Teras Samarinda. Terima kasih sudah tetap berjalan bersama sampai hari ke-365 ini. Semoga ulang tahun ke-21 dan tahun pertama kita menjadi awal dari banyak cerita hangat berikutnya.",
      tandaTangan: "Dengan sepenuh hati, Arya",
    },
  },

  /* 8 foto kenangan di website/assets/foto/01.jpg sampai 08.jpg */
  foto: [
    {
      src: "assets/foto/01.jpg",
      cerita: "Momen hangat berdua yang selalu bikin senyum setiap kali dilihat lagi.",
    },
    {
      src: "assets/foto/02.jpg",
      cerita: "Tawa kecil dan pelukan sederhana yang rasanya selalu cukup.",
    },
    {
      src: "assets/foto/03.jpg",
      cerita: "Saling menatap dengan tenang, di antara ramai hari yang kita lewati.",
    },
    {
      src: "assets/foto/04.jpg",
      cerita: "Satu bingkai manis yang selalu layak disimpan rapat-rapat.",
    },
    {
      src: "assets/foto/05.jpg",
      cerita: "Hari cerah yang jadi jauh lebih seru karena dijalani berdua.",
    },
    {
      src: "assets/foto/06.jpg",
      cerita: "Senyum yang selalu jadi alasan pulang paling nyaman.",
    },
    {
      src: "assets/foto/07.jpg",
      cerita: "Potret manismu yang diam-diam selalu bikin jatuh cinta lagi.",
    },
    {
      src: "assets/foto/08.jpg",
      cerita: "Cantik, hangat, dan selalu jadi bagian favorit di setiap hari.",
    },
  ],
};
