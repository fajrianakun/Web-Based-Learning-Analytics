const URL_SKRIP = "https://script.google.com/macros/s/AKfycbwBgR0S_uVLATiZyNq1br21iJaXbQdVhy3nV8zpiPtIjItxZ3QOFoUJglVVJdtMaPMc/exec";

let dataAplikasi = null;
let siswaAktif = { nama: "", kelas: "" };

const bagianLogin = document.getElementById("bagianLogin");
const bagianUtama = document.getElementById("bagianUtama");
const formIdentitas = document.getElementById("formIdentitas");
const inputNama = document.getElementById("inputNama");
const inputKelas = document.getElementById("inputKelas");
const pesanLogin = document.getElementById("pesanLogin");
const tombolMasuk = document.getElementById("tombolMasuk");

const daftarNamaPerKelas = {
  "8A": [
    "Ahmad Asril Amrullah",
    "Ahsan Syahmi Fairuz",
    "Alkhalifi Dzikri Ibrahim",
    "Amirul Mukminin Noto. A",
    "Anugrah Carryansah",
    "Aryo Lintang",
    "Avian Lutfi Nubaid",
    "Fairuz Affan Wahyudi",
    "Fathir Maulana Farabi",
    "Ihsan Syahmi Fairuz",
    "Mirza Zulfadhli",
    "Moh. Fahriel Akbar Hidayat",
    "Muh. Zabdan Akmal Maulana",
    "Muhammad Athallah Choirul Amin",
    "Muhammad Rois Alifian",
    "Muhammad Tsaqif Almer Maulana",
    "Nafis Daffa Ghulam Raasyid",
    "Nauval Bastian Syahputra",
    "Nuril Abdir Rohman",
    "Rangga Yuki Wiranata",
    "Ringgo Yuki Wiratama"
  ],
  "8B": [
    "Aida Fahira",
    "Aisyabel Airly Ananta",
    "Aura Dwi Azzarena",
    "Cinta Cantika",
    "Fitara Assaumu Ramadhani",
    "Hasna Zahwa Sabrina",
    "Humairatuzzahra",
    "Lidya Salsabila",
    "Maharani Fitri Anindya",
    "Mahirah Dafiq Alhindan",
    "Nadhiratus Sakinah Nur Zain",
    "Nafiza Madinatul Jannah",
    "Najla Auliya Nuraini",
    "Nazwa Adellia Hafid",
    "Nazwa Akifa Nabila",
    "Nur Nafisah Dewi Mufarroha",
    "Raisha Rayya Hidayat",
    "Renata Batrisyha Handoko",
    "Savalia Damayanti",
    "Syarifah Utami Hermawan"
  ]
};

const pilihTanggal = document.getElementById("pilihTanggal");
const labelTanggal = document.getElementById("labelTanggal");
const wadahCentang = document.getElementById("wadahCentang");
const pesanStatus = document.getElementById("pesanStatus");
const tombolSimpan = document.getElementById("tombolSimpan");
const tombolMuatUlang = document.getElementById("tombolMuatUlang");
const tombolGantiSiswa = document.getElementById("tombolGantiSiswa");

for (let t = 1; t <= 31; t++) {
  const opsi = document.createElement("option");
  opsi.value = t;
  opsi.textContent = `Tanggal ${t} Mei`;
  pilihTanggal.appendChild(opsi);
}

inputKelas.addEventListener("change", () => {
  const daftarNama = daftarNamaPerKelas[inputKelas.value] || [];
  inputNama.options.length = 0;
  inputNama.add(new Option("Pilih nama santri", ""));
  daftarNama.forEach(nama => inputNama.add(new Option(nama, nama)));
  inputNama.disabled = daftarNama.length === 0;
});

formIdentitas.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nama = inputNama.value;
  const kelas = inputKelas.value;
  if (!nama || !daftarNamaPerKelas[kelas] || !daftarNamaPerKelas[kelas].includes(nama)) return;

  siswaAktif = { nama, kelas };
  tombolMasuk.disabled = true;
  tombolMasuk.textContent = "Membuka sheet...";
  pesanLogin.textContent = "";

  const berhasil = await muatData();
  if (berhasil) {
    document.getElementById("infoSiswa").textContent = siswaAktif.nama;
    document.getElementById("infoKelas").textContent = `Kelas ${siswaAktif.kelas}`;
    bagianLogin.classList.add("tersembunyi");
    bagianUtama.classList.remove("tersembunyi");
  }

  tombolMasuk.disabled = false;
  tombolMasuk.textContent = "Buka Checklist Saya";
});

tombolGantiSiswa.addEventListener("click", () => {
  bagianUtama.classList.add("tersembunyi");
  bagianLogin.classList.remove("tersembunyi");
  pesanStatus.textContent = "";
});

async function muatData() {
  try {
    const url = `${URL_SKRIP}?kelas=${encodeURIComponent(siswaAktif.kelas)}&nama=${encodeURIComponent(siswaAktif.nama)}`;
    const respon = await fetch(url);
    dataAplikasi = await respon.json();

    if (dataAplikasi.error) {
      pesanLogin.style.color = "red";
      pesanLogin.textContent = dataAplikasi.error;
      return false;
    }

    tampilkanHari();
    tampilkanTabelBulanan();
    return true;
  } catch (err) {
    pesanLogin.style.color = "red";
    pesanLogin.textContent = "Gagal memuat data. Periksa URL aplikasi web dan izin akses.";
    return false;
  }
}

function tampilkanHari() {
  if (!dataAplikasi) return;
  const tanggal = Number(pilihTanggal.value);
  labelTanggal.textContent = tanggal;

  const kelompok = {};
  dataAplikasi.aktivitas.forEach((item, idx) => {
    const kunci = item.investasi || "LAINNYA";
    if (!kelompok[kunci]) kelompok[kunci] = [];
    kelompok[kunci].push({ ...item, indeks: idx });
  });

  wadahCentang.innerHTML = "";
  Object.entries(kelompok).forEach(([kategori, daftar]) => {
    const blok = document.createElement("div");
    blok.className = "blok-kategori";
    blok.innerHTML = `<div class="judul-kategori">${kategori}</div>`;

    daftar.forEach(item => {
      const tercentang = item.hari[tanggal] === 1 ? "checked" : "";
      const baris = document.createElement("label");
      baris.className = "item-centang";
      baris.innerHTML = `
        <input type="checkbox" data-indeks="${item.indeks}" ${tercentang} />
        <div class="meta-centang">
          <span>${item.aktifitas}</span>
          <span class="waktu">${item.waktu}</span>
        </div>
      `;
      baris.querySelector("input").addEventListener("change", perbaruiRingkasan);
      blok.appendChild(baris);
    });

    wadahCentang.appendChild(blok);
  });

  perbaruiRingkasan();
}

function perbaruiRingkasan() {
  if (!dataAplikasi) return;
  const kotak = document.querySelectorAll('#wadahCentang input[type="checkbox"]');
  const total = dataAplikasi.jumlahAktivitas;
  let selesai = 0;

  const statistikKategori = {};
  kotak.forEach(cb => {
    const idx = Number(cb.dataset.indeks);
    const kat = dataAplikasi.aktivitas[idx].investasi;
    if (!statistikKategori[kat]) statistikKategori[kat] = { selesai: 0, total: 0 };
    statistikKategori[kat].total++;
    if (cb.checked) {
      selesai++;
      statistikKategori[kat].selesai++;
    }
  });

  document.getElementById("jumlahSelesai").textContent = `${selesai} / ${total}`;
  document.getElementById("persenSelesai").textContent = `${((selesai / total) * 100).toFixed(0)}%`;

  const wadahProgres = document.getElementById("progresKategori");
  wadahProgres.innerHTML = "";
  Object.entries(statistikKategori).forEach(([kat, stat]) => {
    const persen = ((stat.selesai / stat.total) * 100).toFixed(0);
    wadahProgres.innerHTML += `
      <div class="item-progres">
        <div class="label-progres">
          <span><strong>${kat}</strong> (${stat.selesai}/${stat.total})</span>
          <span>${persen}%</span>
        </div>
        <div class="batang-latar">
          <div class="batang-isi" style="width: ${persen}%;"></div>
        </div>
      </div>
    `;
  });
}

function tampilkanTabelBulanan() {
  const tbody = document.getElementById("isiTabelBulanan");
  tbody.innerHTML = "";
  const total = dataAplikasi.jumlahAktivitas;

  for (let t = 1; t <= 31; t++) {
    const selesai = dataAplikasi.selesaiHarian[t - 1];
    const persen = ((selesai / total) * 100).toFixed(0);
    tbody.innerHTML += `
      <tr>
        <td><strong>${t} Mei</strong></td>
        <td>${selesai} / ${total}</td>
        <td>${persen}%</td>
        <td style="min-width: 120px;">
          <div class="batang-latar">
            <div class="batang-isi" style="width: ${persen}%;"></div>
          </div>
        </td>
      </tr>
    `;
  }
}

document.getElementById("formCentang").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!dataAplikasi) return;

  const tanggal = Number(pilihTanggal.value);
  const kotak = document.querySelectorAll('#wadahCentang input[type="checkbox"]');
  const centang = Array(dataAplikasi.jumlahAktivitas).fill(0);

  kotak.forEach(cb => {
    centang[Number(cb.dataset.indeks)] = cb.checked ? 1 : 0;
  });

  tombolSimpan.disabled = true;
  tombolSimpan.textContent = "Menyimpan...";
  pesanStatus.textContent = "";

  try {
    await fetch(URL_SKRIP, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kelas: siswaAktif.kelas,
        nama: siswaAktif.nama,
        tanggal: tanggal,
        centang: centang
      })
    });

    pesanStatus.style.color = "green";
    pesanStatus.textContent = `Tersimpan di sheet "${siswaAktif.kelas} - ${siswaAktif.nama}"!`;
    setTimeout(muatData, 1200);
  } catch (err) {
    pesanStatus.style.color = "red";
    pesanStatus.textContent = "Gagal menyimpan data. Periksa koneksi internet.";
  } finally {
    tombolSimpan.disabled = false;
    tombolSimpan.textContent = "Simpan ke Google Sheets";
  }
});

pilihTanggal.addEventListener("change", tampilkanHari);
tombolMuatUlang.addEventListener("click", muatData);
