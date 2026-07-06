/* ==========================================================================
   Email Management Template
   Dummy Email Dataset
   Credit: lautandigital.id
   ========================================================================== */

(function () {
  "use strict";

  var STORAGE_KEY = "emailapp_mail_data";

  function seedData() {
    return {
      inbox: [
        {
          id: "in-1",
          sender: "Team Lautan Digital",
          senderEmail: "hello@lautandigital.id",
          initials: "LD",
          subject: "Selamat Datang di Email Management Template!",
          snippet: "Terima kasih telah menggunakan template ini. Berikut panduan singkat untuk memulai...",
          body: "Halo,\n\nTerima kasih telah menggunakan Email Management Template dari lautandigital.id.\n\nTemplate ini mencakup halaman registrasi, login, serta dashboard pengelolaan email lengkap dengan folder Inbox, Sent, Draft, Spam, dan Trash.\n\nSilakan eksplorasi setiap menu di sidebar untuk melihat fungsinya. Semua data pada demo ini bersifat dummy dan disimpan secara lokal di browser Anda.\n\nSalam,\nTim lautandigital.id",
          date: "2026-07-06T08:30:00",
          read: false,
          starred: true,
          tag: "Penting"
        },
        {
          id: "in-2",
          sender: "GitHub",
          senderEmail: "noreply@github.com",
          initials: "GH",
          subject: "[EmailManagement] Pull request review requested",
          snippet: "Boris Richardson meminta Anda untuk mereview pull request #128 pada repository...",
          body: "Boris Richardson meminta Anda untuk mereview pull request #128 pada repository EmailManagement.\n\nPerubahan mencakup perbaikan tampilan responsif pada halaman dashboard.\n\nBuka pull request untuk melihat detail perubahan dan memberikan komentar.",
          date: "2026-07-06T07:15:00",
          read: false,
          starred: false,
          tag: ""
        },
        {
          id: "in-3",
          sender: "Nadia Putri",
          senderEmail: "nadia.putri@example.com",
          initials: "NP",
          subject: "Jadwal Meeting Mingguan",
          snippet: "Halo tim, mengingatkan kembali untuk meeting mingguan besok pukul 10.00 WIB via Zoom...",
          body: "Halo tim,\n\nMengingatkan kembali untuk meeting mingguan besok pukul 10.00 WIB via Zoom.\n\nAgenda:\n1. Review progress sprint\n2. Kendala teknis\n3. Rencana minggu depan\n\nSampai jumpa besok!\n\nSalam,\nNadia",
          date: "2026-07-05T16:42:00",
          read: true,
          starred: false,
          tag: ""
        },
        {
          id: "in-4",
          sender: "Cloud Hosting ID",
          senderEmail: "billing@cloudhosting.id",
          initials: "CH",
          subject: "Invoice #INV-2026-0715 telah terbit",
          snippet: "Invoice bulanan Anda untuk layanan hosting sudah tersedia. Total tagihan Rp350.000...",
          body: "Yth. Pelanggan,\n\nInvoice bulanan Anda untuk layanan hosting sudah tersedia.\n\nNomor Invoice: INV-2026-0715\nTotal Tagihan: Rp350.000\nJatuh Tempo: 15 Juli 2026\n\nSilakan lakukan pembayaran sebelum tanggal jatuh tempo untuk menghindari gangguan layanan.\n\nTerima kasih.",
          date: "2026-07-05T09:05:00",
          read: true,
          starred: false,
          tag: "Tagihan"
        },
        {
          id: "in-5",
          sender: "Dimas Prayoga",
          senderEmail: "dimas.prayoga@example.com",
          initials: "DP",
          subject: "Draft Proposal Kerjasama",
          snippet: "Berikut saya lampirkan draft proposal kerjasama yang sudah direvisi sesuai diskusi kemarin...",
          body: "Halo,\n\nBerikut saya lampirkan draft proposal kerjasama yang sudah direvisi sesuai diskusi kemarin.\n\nMohon dicek kembali terutama pada bagian skema pembagian hasil di halaman 3.\n\nDitunggu masukannya.\n\nTerima kasih,\nDimas",
          date: "2026-07-04T14:20:00",
          read: true,
          starred: true,
          tag: ""
        }
      ],
      sent: [
        {
          id: "sn-1",
          sender: "Saya",
          to: "nadia.putri@example.com",
          initials: "ME",
          subject: "Re: Jadwal Meeting Mingguan",
          snippet: "Baik, saya konfirmasi hadir untuk meeting besok pukul 10.00 WIB...",
          body: "Halo Nadia,\n\nBaik, saya konfirmasi hadir untuk meeting besok pukul 10.00 WIB.\n\nTerima kasih infonya.\n\nSalam,\nSaya",
          date: "2026-07-05T17:10:00",
          read: true,
          starred: false,
          tag: ""
        },
        {
          id: "sn-2",
          sender: "Saya",
          to: "tim.marketing@example.com",
          initials: "ME",
          subject: "Materi Campaign Q3",
          snippet: "Halo tim, berikut saya kirimkan materi campaign untuk kuartal 3, mohon direview...",
          body: "Halo tim,\n\nBerikut saya kirimkan materi campaign untuk kuartal 3, mohon direview sebelum akhir minggu ini.\n\nTerima kasih,\nSaya",
          date: "2026-07-03T11:00:00",
          read: true,
          starred: false,
          tag: ""
        }
      ],
      drafts: [
        {
          id: "dr-1",
          sender: "Saya",
          to: "budi.santoso@example.com",
          initials: "ME",
          subject: "Follow up penawaran",
          snippet: "Halo Pak Budi, menindaklanjuti penawaran yang kami kirimkan minggu lalu, apakah...",
          body: "Halo Pak Budi,\n\nMenindaklanjuti penawaran yang kami kirimkan minggu lalu, apakah Bapak sudah sempat meninjau kembali?\n\n",
          date: "2026-07-06T06:00:00",
          read: true,
          starred: false,
          tag: ""
        }
      ],
      spam: [
        {
          id: "sp-1",
          sender: "Promo Menarik",
          senderEmail: "promo@undian-hadiah.top",
          initials: "PM",
          subject: "SELAMAT! Anda memenangkan hadiah Rp100.000.000",
          snippet: "Klik link berikut untuk klaim hadiah Anda sekarang juga sebelum kadaluarsa...",
          body: "SELAMAT! Anda memenangkan hadiah sebesar Rp100.000.000.\n\nKlik link berikut untuk klaim hadiah Anda sekarang juga sebelum kadaluarsa.\n\n(Email ini terdeteksi sebagai spam/phishing dan dipindahkan otomatis ke folder Spam.)",
          date: "2026-07-04T03:22:00",
          read: false,
          starred: false,
          tag: "Spam"
        },
        {
          id: "sp-2",
          sender: "Crypto Investment",
          senderEmail: "invest@crypto-cepatkaya.net",
          initials: "CI",
          subject: "Investasi 500% profit dalam 7 hari",
          snippet: "Bergabunglah sekarang dan raih keuntungan hingga 500% hanya dalam 7 hari...",
          body: "Bergabunglah sekarang dan raih keuntungan hingga 500% hanya dalam 7 hari.\n\nTerbatas hanya untuk 100 pendaftar pertama!\n\n(Email ini terdeteksi sebagai spam dan dipindahkan otomatis ke folder Spam.)",
          date: "2026-07-02T19:40:00",
          read: false,
          starred: false,
          tag: "Spam"
        }
      ],
      trash: []
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      /* fall through to seed */
    }
    var seeded = seedData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  window.EmailAppData = {
    load: load,
    save: save,
    reset: function () {
      var seeded = seedData();
      save(seeded);
      return seeded;
    }
  };
})();

/* ==========================================================================
   Template by lautandigital.id — https://lautandigital.id
   ========================================================================== */
