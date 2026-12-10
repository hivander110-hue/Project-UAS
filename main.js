/* =========================================================
   Perpustakaan Pintar - main.js (dipakai semua halaman)
   Data disimpan di localStorage (belum pakai database/server)
   ========================================================= */

// ---------- Data buku ----------
const BUKU = [
  { id: "b1", judul: "Dasar-Dasar Pemrograman", penulis: "Budi Santoso", kategori: "Pemrograman", stok: 5, emoji: "💻", warna: "#cfe8da" },
  { id: "b2", judul: "Belajar HTML dan CSS", penulis: "Rina Wijaya", kategori: "Web", stok: 4, emoji: "🎨", warna: "#d9e6f7" },
  { id: "b3", judul: "JavaScript untuk Pemula", penulis: "Andi Pratama", kategori: "Web", stok: 3, emoji: "⚡", warna: "#fbeec2" },
  { id: "b4", judul: "Algoritma dan Struktur Data", penulis: "Dewi Lestari", kategori: "Pemrograman", stok: 2, emoji: "🧠", warna: "#e8d9f3" },
  { id: "b5", judul: "Pengembangan Website", penulis: "Fajar Nugroho", kategori: "Web", stok: 4, emoji: "🌐", warna: "#d4efef" },
  { id: "b6", judul: "Pembelajaran 18+", penulis: "Tim Dosen Killer", kategori: "Umum", stok: 1, emoji: "🔞", warna: "#f8d6d6" }
];

const TARIF_DENDA = 1000; // rupiah per hari keterlambatan
const MAKS_HARI = 14;     // maksimal lama peminjaman
const DEFAULT_HARI = 7;   // lama peminjaman default

const KEY_USER = "userLogin";
const KEY_STOK = "perpus_stok";
const KEY_RIWAYAT = "perpus_riwayat";
const KEY_TEMA = "perpus_tema";

// ---------- Helper umum ----------
function bacaJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function simpanJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) { /* abaikan jika storage penuh/diblokir */ }
}

function getUser() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY_USER)) || null;
  } catch (e) {
    return null;
  }
}

// Format tanggal lokal YYYY-MM-DD (tanpa toISOString supaya tidak geser zona waktu)
function formatISO(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const t = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + t;
}

function tambahHari(d, n) {
  const baru = new Date(d);
  baru.setDate(baru.getDate() + n);
  return baru;
}

function parseISO(str) {
  const p = str.split("-");
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}

function tampilTanggal(str) {
  if (!str) return "-";
  return parseISO(str).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function rupiah(n) {
  return "Rp" + Number(n).toLocaleString("id-ID");
}

function selisihHari(a, b) {
  return Math.round((a - b) / 86400000);
}

function esc(teks) {
  const div = document.createElement("div");
  div.textContent = teks;
  return div.innerHTML;
}

// ---------- Stok & riwayat ----------
function getStok() {
  const tersimpan = bacaJSON(KEY_STOK, null);
  if (tersimpan) return tersimpan;
  const awal = {};
  BUKU.forEach(function (b) { awal[b.id] = b.stok; });
  simpanJSON(KEY_STOK, awal);
  return awal;
}

function setStok(stok) {
  simpanJSON(KEY_STOK, stok);
}

function getRiwayat() {
  return bacaJSON(KEY_RIWAYAT, []);
}

function setRiwayat(list) {
  simpanJSON(KEY_RIWAYAT, list);
}

function cariBuku(id) {
  return BUKU.find(function (b) { return b.id === id; });
}

function hitungDenda(item) {
  const batas = parseISO(item.tanggalKembali);
  const acuan = item.status === "Dikembalikan" ? parseISO(item.tanggalDikembalikan) : new Date();
  acuan.setHours(0, 0, 0, 0);
  const telat = selisihHari(acuan, batas);
  return telat > 0 ? telat * TARIF_DENDA : 0;
}

// ---------- Toast ----------
function toast(pesan) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = pesan;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { el.classList.remove("show"); }, 2800);
}

// ---------- Header (tema, menu, logout, link aktif) ----------
function initHeader() {
  const user = getUser();
  const chip = document.getElementById("userChip");
  if (chip && user) chip.textContent = "👤 " + user.nama;

  // tandai menu aktif
  const halaman = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav a").forEach(function (a) {
    if (a.getAttribute("href") === halaman) a.classList.add("active");
  });

  // tombol menu (mobile)
  const menuBtn = document.getElementById("menuBtn");
  const menu = document.getElementById("headerMenu");
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      const buka = menu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", buka ? "true" : "false");
    });
  }

  // tema gelap / terang
  const themeBtn = document.getElementById("themeBtn");
  function tampilkanIkon() {
    const gelap = document.documentElement.getAttribute("data-theme") === "dark";
    if (themeBtn) themeBtn.textContent = gelap ? "☀️" : "🌙";
  }
  tampilkanIkon();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const gelap = document.documentElement.getAttribute("data-theme") === "dark";
      const baru = gelap ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", baru);
      try { localStorage.setItem(KEY_TEMA, baru); } catch (e) { }
      tampilkanIkon();
    });
  }

  // logout
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      sessionStorage.removeItem(KEY_USER);
      location.href = "login.html";
    });
  }
}

// ---------- Animasi ScrollReveal ----------
function initReveal() {
  if (typeof ScrollReveal === "undefined") return;
  const opsi = { distance: "40px", origin: "bottom", duration: 900, reset: false };
  const sr = ScrollReveal();

  sr.reveal(".about__image img", Object.assign({}, opsi, { origin: "left" }));
  sr.reveal(".about__content .section__subheader", Object.assign({}, opsi, { delay: 200 }));
  sr.reveal(".about__content .section__header", Object.assign({}, opsi, { delay: 350 }));
  sr.reveal(".about__content .section__description", Object.assign({}, opsi, { delay: 500 }));
  sr.reveal(".about__content .hero-actions", Object.assign({}, opsi, { delay: 650 }));
  sr.reveal(".stat", Object.assign({}, opsi, { interval: 120 }));
  sr.reveal(".info-card", Object.assign({}, opsi, { interval: 120 }));
  sr.reveal(".contact-item", Object.assign({}, opsi, { interval: 120 }));
  sr.reveal(".cta", opsi);
}

// =========================================================
// Halaman: Beranda
// =========================================================
function initBeranda() {
  const stok = getStok();
  const totalStok = BUKU.reduce(function (n, b) { return n + (stok[b.id] || 0); }, 0);
  const aktif = getRiwayat().filter(function (r) { return r.status === "Dipinjam"; }).length;
  const kategori = new Set(BUKU.map(function (b) { return b.kategori; })).size;

  const isi = {
    statJudul: BUKU.length,
    statTersedia: totalStok,
    statAktif: aktif,
    statKategori: kategori
  };
  Object.keys(isi).forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.textContent = isi[id];
  });
}

// =========================================================
// Halaman: Katalog
// =========================================================
function initKatalog() {
  const grid = document.getElementById("bookGrid");
  const cari = document.getElementById("cari");
  const filter = document.getElementById("filterKategori");
  const hitung = document.getElementById("jumlahHasil");

  // isi dropdown kategori
  const daftarKategori = Array.from(new Set(BUKU.map(function (b) { return b.kategori; })));
  daftarKategori.forEach(function (k) {
    const opt = document.createElement("option");
    opt.value = k;
    opt.textContent = k;
    filter.appendChild(opt);
  });

  function render() {
    const stok = getStok();
    const kata = cari.value.trim().toLowerCase();
    const kat = filter.value;

    const hasil = BUKU.filter(function (b) {
      const cocokKata = !kata || b.judul.toLowerCase().includes(kata) || b.penulis.toLowerCase().includes(kata);
      const cocokKat = !kat || b.kategori === kat;
      return cocokKata && cocokKat;
    });

    hitung.textContent = hasil.length + " buku ditemukan";

    if (!hasil.length) {
      grid.innerHTML = '<p class="empty">Buku yang kamu cari belum ada. Coba kata kunci lain 🔍</p>';
      return;
    }

    grid.innerHTML = hasil.map(function (b) {
      const sisa = stok[b.id] || 0;
      let badge = '<span class="badge ok">Tersedia: ' + sisa + "</span>";
      if (sisa === 0) badge = '<span class="badge out">Habis</span>';
      else if (sisa <= 2) badge = '<span class="badge low">Sisa ' + sisa + "</span>";

      const tombol = sisa === 0
        ? '<button class="btn btn-small" disabled>Stok Habis</button>'
        : '<a class="btn btn-small" href="peminjaman.html?buku=' + b.id + '">Pinjam</a>';

      return '<article class="book-card">' +
        '<div class="book-cover" style="background:' + b.warna + '">' + b.emoji + "</div>" +
        '<div class="book-body">' +
        "<h3>" + esc(b.judul) + "</h3>" +
        '<p class="book-meta">' + esc(b.penulis) + " · " + esc(b.kategori) + "</p>" +
        '<div class="badge-row">' + badge + "</div>" +
        tombol +
        "</div></article>";
    }).join("");
  }

  cari.addEventListener("input", render);
  filter.addEventListener("change", render);
  render();
}

// =========================================================
// Halaman: Peminjaman (form + riwayat)
// =========================================================
function initPeminjaman() {
  const form = document.getElementById("formPeminjaman");
  const inputNama = document.getElementById("nama");
  const inputAnggota = document.getElementById("anggota");
  const pilihBuku = document.getElementById("buku");
  const inputPinjam = document.getElementById("tanggalPinjam");
  const inputKembali = document.getElementById("tanggalKembali");
  const pesan = document.getElementById("pesan");
  const modal = document.getElementById("modal");

  // nama otomatis dari akun login
  const user = getUser();
  if (user) inputNama.value = user.nama;

  // isi dropdown buku (+ info stok)
  function isiDropdown(pilihId) {
    const stok = getStok();
    pilihBuku.innerHTML = '<option value="">Pilih buku</option>';
    BUKU.forEach(function (b) {
      const sisa = stok[b.id] || 0;
      const opt = document.createElement("option");
      opt.value = b.id;
      opt.textContent = b.judul + (sisa === 0 ? " (stok habis)" : " (stok " + sisa + ")");
      opt.disabled = sisa === 0;
      pilihBuku.appendChild(opt);
    });
    if (pilihId) pilihBuku.value = pilihId;
  }

  // tanggal default: hari ini & +7 hari, dengan batas min/max
  function setTanggalAwal() {
    const hariIni = new Date();
    inputPinjam.value = formatISO(hariIni);
    inputPinjam.min = formatISO(hariIni);
    inputKembali.value = formatISO(tambahHari(hariIni, DEFAULT_HARI));
    aturBatasKembali();
  }

  function aturBatasKembali() {
    if (!inputPinjam.value) return;
    const mulai = parseISO(inputPinjam.value);
    inputKembali.min = formatISO(mulai);
    inputKembali.max = formatISO(tambahHari(mulai, MAKS_HARI));
  }

  inputPinjam.addEventListener("change", function () {
    if (!inputPinjam.value) return;
    inputKembali.value = formatISO(tambahHari(parseISO(inputPinjam.value), DEFAULT_HARI));
    aturBatasKembali();
  });

  // buku bisa dipilih dari katalog lewat ?buku=b1
  const params = new URLSearchParams(location.search);
  const bukuDariKatalog = params.get("buku");

  isiDropdown(cariBuku(bukuDariKatalog) ? bukuDariKatalog : "");
  setTanggalAwal();

  function tampilPesan(teks, error) {
    pesan.textContent = teks;
    pesan.className = "message" + (error ? " error" : "");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    tampilPesan("", false);

    const nama = inputNama.value.trim();
    const anggota = inputAnggota.value.trim();
    const buku = cariBuku(pilihBuku.value);

    if (!/^[0-9]+$/.test(anggota)) {
      tampilPesan("NIM / nomor anggota harus berupa angka.", true);
      inputAnggota.focus();
      return;
    }
    if (!buku) {
      tampilPesan("Pilih buku dulu ya.", true);
      return;
    }

    const tglPinjam = parseISO(inputPinjam.value);
    const tglKembali = parseISO(inputKembali.value);
    const lama = selisihHari(tglKembali, tglPinjam);

    if (lama < 0) {
      tampilPesan("Tanggal pengembalian tidak boleh sebelum tanggal peminjaman.", true);
      return;
    }
    if (lama > MAKS_HARI) {
      tampilPesan("Maksimal peminjaman " + MAKS_HARI + " hari.", true);
      return;
    }

    const stok = getStok();
    if ((stok[buku.id] || 0) <= 0) {
      tampilPesan("Maaf, stok buku ini sudah habis.", true);
      isiDropdown("");
      return;
    }

    const riwayat = getRiwayat();
    const sudahPinjam = riwayat.some(function (r) {
      return r.anggota === anggota && r.bukuId === buku.id && r.status === "Dipinjam";
    });
    if (sudahPinjam) {
      tampilPesan("Kamu masih meminjam buku ini dan belum mengembalikannya.", true);
      return;
    }

    // simpan peminjaman
    riwayat.unshift({
      id: Date.now(),
      nama: nama,
      anggota: anggota,
      bukuId: buku.id,
      judul: buku.judul,
      tanggalPinjam: inputPinjam.value,
      tanggalKembali: inputKembali.value,
      status: "Dipinjam",
      tanggalDikembalikan: null
    });
    setRiwayat(riwayat);

    stok[buku.id] = stok[buku.id] - 1;
    setStok(stok);

    // ringkasan di popup
    document.getElementById("mNama").textContent = nama;
    document.getElementById("mBuku").textContent = buku.judul;
    document.getElementById("mPinjam").textContent = tampilTanggal(inputPinjam.value);
    document.getElementById("mKembali").textContent = tampilTanggal(inputKembali.value);
    modal.classList.add("show");

    // reset form (nama tetap)
    inputAnggota.value = "";
    isiDropdown("");
    setTanggalAwal();
    renderRiwayat();
  });

  document.getElementById("modalTutup").addEventListener("click", function () {
    modal.classList.remove("show");
  });
  modal.addEventListener("click", function (e) {
    if (e.target === modal) modal.classList.remove("show");
  });

  // ----- tabel riwayat -----
  const tbody = document.getElementById("riwayatBody");

  function renderRiwayat() {
    const list = getRiwayat();
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty">Belum ada riwayat peminjaman. Yuk pinjam buku pertamamu 📖</td></tr>';
      return;
    }

    tbody.innerHTML = list.map(function (r) {
      const denda = hitungDenda(r);
      let badge = '<span class="badge pinjam">Dipinjam</span>';
      if (r.status === "Dikembalikan") badge = '<span class="badge kembali">Dikembalikan</span>';
      else if (denda > 0) badge = '<span class="badge telat">Terlambat</span>';

      const aksi = r.status === "Dipinjam"
        ? '<button class="btn btn-small" data-kembali="' + r.id + '">Kembalikan</button>'
        : "-";

      return "<tr>" +
        "<td>" + esc(r.judul) + "</td>" +
        "<td>" + esc(r.nama) + "<br><small>" + esc(r.anggota) + "</small></td>" +
        "<td>" + tampilTanggal(r.tanggalPinjam) + "</td>" +
        "<td>" + tampilTanggal(r.tanggalKembali) + "</td>" +
        "<td>" + badge + "</td>" +
        "<td>" + (denda > 0 ? rupiah(denda) : "-") + "</td>" +
        "<td>" + aksi + "</td>" +
        "</tr>";
    }).join("");
  }

  tbody.addEventListener("click", function (e) {
    const id = e.target.getAttribute("data-kembali");
    if (!id) return;

    const list = getRiwayat();
    const item = list.find(function (r) { return String(r.id) === id; });
    if (!item || item.status !== "Dipinjam") return;

    item.status = "Dikembalikan";
    item.tanggalDikembalikan = formatISO(new Date());
    setRiwayat(list);

    const stok = getStok();
    stok[item.bukuId] = (stok[item.bukuId] || 0) + 1;
    setStok(stok);

    const denda = hitungDenda(item);
    toast(denda > 0 ? "Buku dikembalikan. Denda: " + rupiah(denda) : "Buku berhasil dikembalikan. Terima kasih!");

    isiDropdown(pilihBuku.value);
    renderRiwayat();
  });

  document.getElementById("resetData").addEventListener("click", function () {
    if (!confirm("Hapus semua riwayat dan kembalikan stok ke awal?")) return;
    localStorage.removeItem(KEY_RIWAYAT);
    localStorage.removeItem(KEY_STOK);
    isiDropdown("");
    renderRiwayat();
    toast("Data demo sudah direset.");
  });

  renderRiwayat();
}

// =========================================================
// Halaman: Kontak
// =========================================================
function initKontak() {
  const form = document.getElementById("formKontak");
  const pesan = document.getElementById("pesanKontak");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const nama = document.getElementById("kNama").value.trim();
    pesan.textContent = "Terima kasih, " + nama + "! Pesanmu sudah terkirim (contoh/demo).";
    pesan.className = "message";
    form.reset();
  });
}

// ---------- Jalankan sesuai halaman ----------
document.addEventListener("DOMContentLoaded", function () {
  initHeader();
  initReveal();

  const halaman = document.body.dataset.page;
  if (halaman === "beranda") initBeranda();
  if (halaman === "katalog") initKatalog();
  if (halaman === "peminjaman") initPeminjaman();
  if (halaman === "kontak") initKontak();
});
