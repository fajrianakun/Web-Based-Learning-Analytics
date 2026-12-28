const URL_SKRIP = "https://script.google.com/macros/s/AKfycbzIWVY-l9XrU4EqKK6D5BWAVN2zKgc5aAqclRFXbN1TCr7SkgSpcXLMVjrir_a9RKaJ/exec";

const DAFTAR_AKUN = {
  "8A": [
    { nama: "Ahmad Asril Amrullah", pass: "8A-AA01" },
    { nama: "Ahsan Syahmi Fairuz", pass: "8A-AS02" },
    { nama: "Alkhalifi Dzikri Ibrahim", pass: "8A-AD03" },
    { nama: "Amirul Mukminin Noto. A", pass: "8A-AM04" },
    { nama: "Anugrah Carryansah", pass: "8A-AC05" },
    { nama: "Aryo Lintang", pass: "8A-AL06" },
    { nama: "Avian Lutfi Nubaid", pass: "8A-AN07" },
    { nama: "Fairuz Affan Wahyudi", pass: "8A-FA08" },
    { nama: "Fathir Maulana Farabi", pass: "8A-FM09" },
    { nama: "Ihsan Syahmi Fairuz", pass: "8A-IS10" },
    { nama: "Mirza Zulfadhli", pass: "8A-MZ11" },
    { nama: "Moh. Fahriel Akbar Hidayat", pass: "8A-MF12" },
    { nama: "Muh. Zabdan Akmal Maulana", pass: "8A-ZA13" },
    { nama: "Muhammad Athallah Choirul Amin", pass: "8A-MA14" },
    { nama: "Muhammad Rois Alifian", pass: "8A-MR15" },
    { nama: "Muhammad Tsaqif Almer Maulana", pass: "8A-MT16" },
    { nama: "Nafis Daffa Ghulam Raasyid", pass: "8A-ND17" },
    { nama: "Nauval Bastian Syahputra", pass: "8A-NB18" },
    { nama: "Nuril Abdir Rohman", pass: "8A-NA19" },
    { nama: "Rangga Yuki Wiranata", pass: "8A-RY20" },
    { nama: "Ringgo Yuki Wiratama", pass: "8A-RW21" }
  ],
  "8B": [
    { nama: "Aida Fahira", pass: "8B-AF01" },
    { nama: "Aisyabel Airly Ananta", pass: "8B-AA02" },
    { nama: "Aura Dwi Azzarena", pass: "8B-AD03" },
    { nama: "Cinta Cantika", pass: "8B-CC04" },
    { nama: "Fitara Assaumu Ramadhani", pass: "8B-FA05" },
    { nama: "Hasna Zahwa Sabrina", pass: "8B-HZ06" },
    { nama: "Humairatuzzahra", pass: "8B-HM07" },
    { nama: "Lidya Salsabila", pass: "8B-LS08" },
    { nama: "Maharani Fitri Anindya", pass: "8B-MF09" },
    { nama: "Mahirah Dafiq Alhindan", pass: "8B-MD10" },
    { nama: "Nadhiratus Sakinah Nur Zain", pass: "8B-NS11" },
    { nama: "Nafiza Madinatul Jannah", pass: "8B-NM12" },
    { nama: "Najla Auliya Nuraini", pass: "8B-NA13" },
    { nama: "Nazwa Adellia Hafid", pass: "8B-NH14" },
    { nama: "Nazwa Akifa Nabila", pass: "8B-NN15" },
    { nama: "Nur Nafisah Dewi Mufarroha", pass: "8B-ND16" },
    { nama: "Raisha Rayya Hidayat", pass: "8B-RR17" },
    { nama: "Renata Batrisyha Handoko", pass: "8B-RB18" },
    { nama: "Savalia Damayanti", pass: "8B-SD19" },
    { nama: "Syarifah Utami Hermawan", pass: "8B-SU20" }
  ]
};

let dataAplikasi = null;
let siswaAktif = { kelas: "", nama: "", pass: "" };
let tipeGrafik = { harian: "bar", bulanan: "bar" };
let chartHarian = null;
let chartBulanan = null;

// Kontrol autosave
let timerAutosave = null;
let antreanSimpan = false;
let sedangMenyimpan = false;

const inputKelas = document.getElementById("inputKelas");
const inputNama = document.getElementById("inputNama");
const inputPassword = document.getElementById("inputPassword");
const pesanLogin = document.getElementById("pesanLogin");
const pilihTanggal = document.getElementById("pilihTanggal");
const pilihBulan = document.getElementById("pilihBulan");
const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

function isiPilihanTanggal() {
  const tanggalSebelumnya = Number(pilihTanggal.value) || 1;
  const bulan = Number(pilihBulan.value);
  const jumlahHari = new Date(new Date().getFullYear(), bulan + 1, 0).getDate();
  pilihTanggal.innerHTML = "";

  for (let tanggal = 1; tanggal <= jumlahHari; tanggal++) {
    const opsi = document.createElement("option");
    opsi.value = tanggal;
    opsi.textContent = `${tanggal}`;
    pilihTanggal.appendChild(opsi);
  }

  pilihTanggal.value = String(Math.min(tanggalSebelumnya, jumlahHari));
}

isiPilihanTanggal();

inputKelas.addEventListener("change", () => {
  const kelasTerpilih = inputKelas.value;
  const daftar = DAFTAR_AKUN[kelasTerpilih] || [];
  inputNama.innerHTML = `<option value="">-- Pilih Nama --</option>`;

  if (!kelasTerpilih) {
    inputNama.disabled = true;
    inputNama.innerHTML = `<option value="">-- Pilih Kelas Dahulu --</option>`;
    return;
  }

  daftar.forEach(item => {
    const opt = document.createElement("option");
    opt.value = item.nama;
    opt.textContent = item.nama;
    inputNama.appendChild(opt);
  });
  inputNama.disabled = false;
});

function predikatSkor(persen) {
  if (persen >= 81) return "Sangat Baik";
  if (persen >= 61) return "Baik";
  if (persen >= 41) return "Cukup";
  if (persen >= 21) return "Kurang";
  return "Sangat Kurang";
}

document.getElementById("formIdentitas").addEventListener("submit", async (e) => {
  e.preventDefault();
  const kelas = inputKelas.value;
  const nama = inputNama.value;
  const pass = inputPassword.value.trim();

  const akunCocok = (DAFTAR_AKUN[kelas] || []).find(a => a.nama === nama && a.pass === pass);
  if (!akunCocok) {
    pesanLogin.style.color = "red";
    pesanLogin.textContent = "Password tidak cocok dengan nama dan kelas yang dipilih.";
    return;
  }

  siswaAktif = { kelas, nama, pass };
  pesanLogin.textContent = "";

  const ok = await muatData();
  if (ok) {
    document.getElementById("infoSiswa").textContent = nama;
    document.getElementById("infoKelas").textContent = `Kelas ${kelas}`;
    document.getElementById("bagianLogin").classList.add("tersembunyi");
    document.getElementById("bagianUtama").classList.remove("tersembunyi");
  }
});

document.getElementById("tombolKeluar").addEventListener("click", () => {
  inputPassword.value = "";
  document.getElementById("bagianUtama").classList.add("tersembunyi");
  document.getElementById("bagianLogin").classList.remove("tersembunyi");
});

async function muatData() {
  try {
    const url = `${URL_SKRIP}?kelas=${encodeURIComponent(siswaAktif.kelas)}&nama=${encodeURIComponent(siswaAktif.nama)}&password=${encodeURIComponent(siswaAktif.pass)}`;
    const res = await fetch(url);
    dataAplikasi = await res.json();
    if (dataAplikasi.error) {
      pesanLogin.style.color = "red";
      pesanLogin.textContent = dataAplikasi.error;
      return false;
    }
    renderChecklist3Kolom();
    updateDashboard();
    return true;
  } catch {
    pesanLogin.style.color = "red";
    pesanLogin.textContent = "Gagal memuat data dari Google Sheets.";
    return false;
  }
}

function renderChecklist3Kolom() {
  const tanggal = Number(pilihTanggal.value);
  const bulan = NAMA_BULAN[Number(pilihBulan.value)];
  document.getElementById("labelTanggal").textContent = `${tanggal} ${bulan}`;

  const urutanKategori = ["BELAJAR", "HIDUP SEHAT", "IBADAH SUNNAH"];
  const kelompok = { "BELAJAR": [], "HIDUP SEHAT": [], "IBADAH SUNNAH": [] };

  dataAplikasi.aktivitas.forEach((item, idx) => {
    const kat = kelompok[item.investasi] ? item.investasi : "BELAJAR";
    kelompok[kat].push({ ...item, idx });
  });

  const wadah = document.getElementById("wadahCentang");
  wadah.innerHTML = "";

  urutanKategori.forEach(kat => {
    const blok = document.createElement("div");
    blok.className = "blok-kategori";
    blok.innerHTML = `<div class="judul-kategori">${kat}</div>`;

    kelompok[kat].forEach(item => {
      const checked = item.hari[tanggal] === 1 ? "checked" : "";
      const label = document.createElement("label");
      label.className = "item-centang";
      label.innerHTML = `
        <input type="checkbox" data-indeks="${item.idx}" ${checked} />
        <div class="meta-centang">
          <span>${item.aktifitas}</span>
          <span class="waktu">${item.waktu}</span>
        </div>
      `;
      label.querySelector("input").addEventListener("change", () => {
        updateDashboard();
        jadwalkanAutosave();
      });
      blok.appendChild(label);
    });

    wadah.appendChild(blok);
  });
}

function updateDashboard() {
  if (!dataAplikasi) return;
  const tanggal = Number(pilihTanggal.value);
  const bulan = NAMA_BULAN[Number(pilihBulan.value)];
  const jumlahHariBulan = new Date(
    new Date().getFullYear(),
    Number(pilihBulan.value) + 1,
    0
  ).getDate();
  const checkboxes = document.querySelectorAll('#wadahCentang input[type="checkbox"]');
  const totalAkt = dataAplikasi.jumlahAktivitas;

  let selesaiHari = 0;
  const catDone = { "BELAJAR": 0, "HIDUP SEHAT": 0, "IBADAH SUNNAH": 0 };
  const catTotal = { "BELAJAR": 0, "HIDUP SEHAT": 0, "IBADAH SUNNAH": 0 };

  dataAplikasi.aktivitas.forEach(a => {
    const k = catTotal[a.investasi] !== undefined ? a.investasi : "BELAJAR";
    catTotal[k]++;
  });

  checkboxes.forEach(cb => {
    const idx = Number(cb.dataset.indeks);
    const k = catTotal[dataAplikasi.aktivitas[idx].investasi] !== undefined ? dataAplikasi.aktivitas[idx].investasi : "BELAJAR";
    if (cb.checked) {
      selesaiHari++;
      catDone[k]++;
    }
  });

  const pctHari = Math.round((selesaiHari / totalAkt) * 100);
  const predHari = predikatSkor(pctHari);

  const salinanHarian = [...dataAplikasi.selesaiHarian];
  salinanHarian[tanggal - 1] = selesaiHari;
  const dataHarianBulan = salinanHarian.slice(0, jumlahHariBulan);
  const totalTerlaksanaBulan = dataHarianBulan.reduce((a, b) => a + b, 0);
  const pctBulan = Math.round((totalTerlaksanaBulan / (totalAkt * jumlahHariBulan)) * 100);
  const predBulan = predikatSkor(pctBulan);

  document.getElementById("jumlahSelesai").textContent = `${selesaiHari}/${totalAkt}`;
  document.getElementById("persenHarian").textContent = `${pctHari}%`;
  document.getElementById("predikatHarian").textContent = predHari;
  document.getElementById("persenBulanan").textContent = `${pctBulan}%`;
  document.getElementById("predikatBulanan").textContent = predBulan;
  document.getElementById("labelBulan").textContent = bulan;

  const kategoriTerbaik = Object.keys(catDone).sort(
    (a, b) => (catDone[b] / (catTotal[b] || 1)) - (catDone[a] / (catTotal[a] || 1))
  )[0];
  document.getElementById("teksAnalisa").textContent =
    `Tanggal ${tanggal} ${bulan}: ${pctHari}% (${predHari}). Akumulasi bulan ${bulan}: ${pctBulan}% (${predBulan}). Kategori terkuat hari ini: ${kategoriTerbaik}.`;

  const dataHariPct = Object.keys(catDone).map(k => Math.round((catDone[k] / (catTotal[k] || 1)) * 100));
  chartHarian = renderChart(chartHarian, "chartHarian", tipeGrafik.harian, Object.keys(catDone), dataHariPct, "Persentase (%)");

  const labelsBulan = [];
  const dataBulanPct = [];
  for (let awal = 0; awal < jumlahHariBulan; awal += 7) {
    const akhir = Math.min(awal + 7, jumlahHariBulan);
    const slice = salinanHarian.slice(awal, akhir);
    const sum = slice.reduce((a, b) => a + b, 0);
    labelsBulan.push(`Pekan ${labelsBulan.length + 1}`);
    dataBulanPct.push(Math.round((sum / (totalAkt * slice.length)) * 100));
  }
  chartBulanan = renderChart(chartBulanan, "chartBulanan", tipeGrafik.bulanan, labelsBulan, dataBulanPct, "Rata-rata (%)");
}

function renderChart(instance, canvasId, tipe, labels, data, label) {
  if (instance) instance.destroy();
  const ctx = document.getElementById(canvasId).getContext("2d");
  return new Chart(ctx, {
    type: tipe,
    data: {
      labels,
      datasets: [{
        label,
        data,
        backgroundColor: ["#2563eb", "#16a34a", "#f59e0b", "#8b5cf6", "#06b6d4"]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: tipe === "bar" ? { y: { beginAtZero: true, max: 100 } } : {}
    }
  });
}

document.querySelectorAll(".btn-mini").forEach(btn => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.target;
    const tipe = btn.dataset.tipe;
    tipeGrafik[target] = tipe;
    document.querySelectorAll(`.btn-mini[data-target="${target}"]`).forEach(b => b.classList.remove("aktif"));
    btn.classList.add("aktif");
    updateDashboard();
  });
});

function ambilArrayCentangAktif() {
  const checkboxes = document.querySelectorAll('#wadahCentang input[type="checkbox"]');
  const centang = Array(dataAplikasi.jumlahAktivitas).fill(0);
  checkboxes.forEach(cb => {
    centang[Number(cb.dataset.indeks)] = cb.checked ? 1 : 0;
  });
  return centang;
}

async function kirimCentangKeSheets(tanggal, centang) {
  const pesan = document.getElementById("pesanStatus");
  sedangMenyimpan = true;
  pesan.style.color = "#2563eb";
  pesan.textContent = `Menyimpan otomatis (Tanggal ${tanggal})...`;

  try {
    await fetch(URL_SKRIP, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kelas: siswaAktif.kelas,
        nama: siswaAktif.nama,
        password: siswaAktif.pass,
        tanggal,
        centang
      })
    });
    pesan.style.color = "green";
    pesan.textContent = `Tersimpan otomatis di sheet "${siswaAktif.kelas} - ${siswaAktif.nama}" (Tgl ${tanggal}).`;
  } catch {
    pesan.style.color = "red";
    pesan.textContent = "Gagal autosave. Periksa koneksi internet.";
  } finally {
    sedangMenyimpan = false;
    if (antreanSimpan) {
      antreanSimpan = false;
      jadwalkanAutosave();
    }
  }
}

function jadwalkanAutosave() {
  if (!dataAplikasi) return;

  const tanggal = Number(pilihTanggal.value);
  const centang = ambilArrayCentangAktif();

  const prevCentang = dataAplikasi.aktivitas.map(a => a.hari[tanggal] || 0);
  const prevTotal = prevCentang.reduce((s, v) => s + v, 0);
  const newTotal = centang.reduce((s, v) => s + v, 0);

  dataAplikasi.aktivitas.forEach((a, idx) => {
    a.hari[tanggal] = centang[idx];
  });
  dataAplikasi.selesaiHarian[tanggal - 1] =
    (dataAplikasi.selesaiHarian[tanggal - 1] || prevTotal) - prevTotal + newTotal;

  clearTimeout(timerAutosave);
  timerAutosave = setTimeout(() => {
    if (sedangMenyimpan) {
      antreanSimpan = true;
      return;
    }
    kirimCentangKeSheets(tanggal, centang);
  }, 500);
}

pilihBulan.addEventListener("change", () => {
  isiPilihanTanggal();
  renderChecklist3Kolom();
  updateDashboard();
});

pilihTanggal.addEventListener("change", () => {
  renderChecklist3Kolom();
  updateDashboard();
});
document.getElementById("tombolMuatUlang").addEventListener("click", muatData);
