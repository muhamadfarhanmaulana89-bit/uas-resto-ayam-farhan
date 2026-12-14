// Halaman keranjang: kelola pesanan, hitung total, validasi, dan simpan transaksi
const isiKeranjang = document.getElementById("isi-keranjang");
const form = document.getElementById("form-pesanan");
const inputJenis = document.getElementById("jenis");
const inputBayar = document.getElementById("bayar");

// Gabungkan isi keranjang dengan data menu
function detailKeranjang() {
  const menu = ambilMenu();
  return ambilData("keranjang", []).map(function (k) {
    const m = menu.find(x => x.id === k.id);
    return { id: m.id, nama: m.nama, harga: m.harga, stok: m.stok, qty: k.qty };
  });
}

// Hitung subtotal, pajak, dan total
function hitungTotal() {
  let subtotal = 0;
  for (const item of detailKeranjang()) {
    subtotal += item.harga * item.qty;
  }
  const pajak = Math.round(subtotal * 0.1);
  return { subtotal: subtotal, pajak: pajak, total: subtotal + pajak };
}

function tampilkanKembalian() {
  const sisa = Number(inputBayar.value) - hitungTotal().total;
  document.getElementById("kembalian").textContent = rupiah(Math.max(sisa, 0));
}

function tampilkanKeranjang() {
  const daftar = detailKeranjang();
  isiKeranjang.innerHTML = daftar.length === 0 ? "<p>Keranjang masih kosong.</p>" : "";

  for (const item of daftar) {
    const baris = document.createElement("div");
    baris.className = "item";
    baris.innerHTML = `
      <span>${item.nama}<br><small>${rupiah(item.harga)} x ${item.qty} = ${rupiah(item.harga * item.qty)}</small></span>
      <span>
        <button type="button" data-aksi="kurang" data-id="${item.id}">-</button>
        ${item.qty}
        <button type="button" data-aksi="tambah" data-id="${item.id}">+</button>
        <button type="button" data-aksi="hapus" data-id="${item.id}" class="sekunder">Hapus</button>
      </span>`;
    isiKeranjang.appendChild(baris);
  }

  const hasil = hitungTotal();
  document.getElementById("subtotal").textContent = rupiah(hasil.subtotal);
  document.getElementById("pajak").textContent = rupiah(hasil.pajak);
  document.getElementById("total").textContent = rupiah(hasil.total);
  tampilkanKembalian();
  perbaruiJumlahKeranjang();
}

function ubahKeranjang(aksi, id) {
  let keranjang = ambilData("keranjang", []);
  const item = keranjang.find(k => k.id === id);
  const stok = ambilMenu().find(m => m.id === id).stok;

  switch (aksi) {
    case "tambah":
      if (item.qty < stok) item.qty++;
      break;
    case "kurang":
      item.qty--;
      break;
    case "hapus":
      item.qty = 0;
      break;
  }

  keranjang = keranjang.filter(k => k.qty > 0);
  simpanData("keranjang", keranjang);
  tampilkanKeranjang();
}

// Validasi form, mengembalikan true jika semua benar
function validasi() {
  const nama = document.getElementById("nama").value.trim();
  const hp = document.getElementById("hp").value.trim();
  const meja = Number(document.getElementById("meja").value);
  const daftar = detailKeranjang();

  const error = {
    nama: nama.length < 3 ? "Nama minimal 3 huruf." : "",
    hp: /^08\d{8,11}$/.test(hp) ? "" : "Nomor HP diawali 08, 10-13 angka.",
    jenis: inputJenis.value === "" ? "Pilih jenis pesanan." : "",
    meja: inputJenis.value === "makan" && !(Number.isInteger(meja) && meja >= 1 && meja <= 30) ? "Isi nomor meja 1-30." : "",
    bayar: Number(inputBayar.value) < hitungTotal().total || inputBayar.value === "" ? "Uang bayar kurang." : "",
    keranjang: ""
  };

  if (daftar.length === 0) {
    error.keranjang = "Keranjang masih kosong.";
  } else if (daftar.some(item => item.qty > item.stok)) {
    error.keranjang = "Jumlah pesanan melebihi stok.";
  }

  let valid = true;
  for (const kunci in error) {
    document.getElementById("error-" + kunci).textContent = error[kunci];
    if (error[kunci] !== "") valid = false;
  }
  return valid;
}

// Tampilkan struk. textContent dipakai agar input pengguna aman
function tampilkanStruk(t) {
  const struk = document.getElementById("struk");
  const baris = [
    "Kode: " + t.kode,
    "Waktu: " + t.waktu,
    "Pemesan: " + t.nama + " (" + t.hp + ")",
    t.jenis === "makan" ? "Makan di tempat, meja " + t.meja : "Bawa pulang"
  ];
  for (const item of t.items) {
    baris.push(item.nama + " x " + item.qty + " = " + rupiah(item.harga * item.qty));
  }
  baris.push("Subtotal: " + rupiah(t.subtotal), "Pajak: " + rupiah(t.pajak),
    "Total: " + rupiah(t.total), "Bayar: " + rupiah(t.bayar), "Kembalian: " + rupiah(t.kembalian));

  struk.innerHTML = "<h2>Struk Pembayaran</h2>";
  for (const teks of baris) {
    const p = document.createElement("p");
    p.textContent = teks;
    struk.appendChild(p);
  }
  struk.hidden = false;
  struk.scrollIntoView();
}

// Simpan transaksi, kurangi stok, dan kosongkan keranjang
function simpanTransaksi() {
  const daftar = detailKeranjang();
  const hasil = hitungTotal();
  const bayar = Number(inputBayar.value);

  const transaksi = {
    kode: "TRX" + Date.now(),
    waktu: new Date().toLocaleString("id-ID"),
    nama: document.getElementById("nama").value.trim(),
    hp: document.getElementById("hp").value.trim(),
    jenis: inputJenis.value,
    meja: document.getElementById("meja").value,
    items: daftar.map(i => ({ nama: i.nama, harga: i.harga, qty: i.qty })),
    subtotal: hasil.subtotal,
    pajak: hasil.pajak,
    total: hasil.total,
    bayar: bayar,
    kembalian: bayar - hasil.total
  };

  const menu = ambilMenu();
  for (const item of daftar) {
    menu.find(m => m.id === item.id).stok -= item.qty;
  }

  const riwayat = ambilData("transaksi", []);
  riwayat.push(transaksi);

  simpanData("menu", menu);
  simpanData("transaksi", riwayat);
  simpanData("keranjang", []);

  form.reset();
  document.getElementById("grup-meja").hidden = true;
  tampilkanKeranjang();
  tampilkanStruk(transaksi);
}

isiKeranjang.addEventListener("click", function (event) {
  const aksi = event.target.dataset.aksi;
  if (aksi) ubahKeranjang(aksi, Number(event.target.dataset.id));
});

document.getElementById("kosongkan").addEventListener("click", function () {
  simpanData("keranjang", []);
  tampilkanKeranjang();
});

inputJenis.addEventListener("change", function () {
  document.getElementById("grup-meja").hidden = inputJenis.value !== "makan";
});

inputBayar.addEventListener("input", tampilkanKembalian);

form.addEventListener("submit", function (event) {
  event.preventDefault(); // halaman tidak dimuat ulang
  if (validasi()) simpanTransaksi();
});

tampilkanKeranjang();
