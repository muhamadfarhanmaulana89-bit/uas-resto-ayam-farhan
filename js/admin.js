// Halaman admin: stok, riwayat transaksi, dan laporan penjualan
const pilihMenu = document.getElementById("pilih-menu");

// Membuat satu baris tabel. textContent aman dari input pengguna
function buatBaris(kolom) {
  const tr = document.createElement("tr");
  for (const isi of kolom) {
    const td = document.createElement("td");
    td.textContent = isi;
    tr.appendChild(td);
  }
  return tr;
}

function tampilkanStok() {
  const tabel = document.getElementById("tabel-stok");
  tabel.innerHTML = "";
  for (const menu of ambilMenu()) {
    tabel.appendChild(buatBaris([menu.nama, rupiah(menu.harga), menu.stok]));
  }
}

function tampilkanLaporan() {
  const riwayat = ambilData("transaksi", []);
  const tabel = document.getElementById("tabel-transaksi");
  const terjual = {}; // object: nama menu -> jumlah terjual
  let pendapatan = 0;
  tabel.innerHTML = "";

  for (const t of riwayat) {
    pendapatan += t.total;
    for (const item of t.items) {
      terjual[item.nama] = (terjual[item.nama] || 0) + item.qty;
    }
    const pesanan = t.items.map(i => i.nama + " x" + i.qty).join(", ");
    tabel.appendChild(buatBaris([t.kode, t.waktu, t.nama, pesanan, rupiah(t.total)]));
  }

  if (riwayat.length === 0) {
    tabel.appendChild(buatBaris(["Belum ada transaksi.", "", "", "", ""]));
  }

  let terlaris = "-";
  let terbanyak = 0;
  for (const nama in terjual) {
    if (terjual[nama] > terbanyak) {
      terbanyak = terjual[nama];
      terlaris = nama + " (" + terbanyak + ")";
    }
  }

  document.getElementById("total-pendapatan").textContent = rupiah(pendapatan);
  document.getElementById("jumlah-transaksi").textContent = riwayat.length;
  document.getElementById("terlaris").textContent = terlaris;
}

document.getElementById("form-stok").addEventListener("submit", function (event) {
  event.preventDefault();
  const jumlah = Number(document.getElementById("tambah-stok").value);
  const error = document.getElementById("error-stok");

  if (!Number.isInteger(jumlah) || jumlah < 1) {
    error.textContent = "Isi jumlah stok minimal 1.";
    return;
  }

  const menu = ambilMenu();
  menu.find(m => m.id === Number(pilihMenu.value)).stok += jumlah;
  simpanData("menu", menu);
  error.textContent = "";
  event.target.reset();
  tampilkanStok();
});

document.getElementById("hapus-riwayat").addEventListener("click", function () {
  if (confirm("Hapus semua riwayat transaksi?")) {
    simpanData("transaksi", []);
    tampilkanLaporan();
  }
});

for (const menu of ambilMenu()) {
  pilihMenu.add(new Option(menu.nama, menu.id));
}
tampilkanStok();
tampilkanLaporan();
