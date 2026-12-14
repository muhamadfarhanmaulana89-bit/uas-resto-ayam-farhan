// Data dan fungsi yang dipakai oleh semua halaman

// Data awal menu (array berisi object)
const MENU_AWAL = [
  { id: 1, nama: "Ayam Goreng Crispy", kategori: "ayam", harga: 12000, stok: 30, ikon: "🍗" },
  { id: 2, nama: "Ayam Bakar Madu", kategori: "ayam", harga: 15000, stok: 25, ikon: "🍖" },
  { id: 3, nama: "Ayam Geprek", kategori: "ayam", harga: 14000, stok: 25, ikon: "🌶️" },
  { id: 4, nama: "Paket Hemat (Ayam + Nasi + Es Teh)", kategori: "paket", harga: 20000, stok: 20, ikon: "🍱" },
  { id: 5, nama: "Paket Kenyang (2 Ayam + Nasi + Es Teh)", kategori: "paket", harga: 30000, stok: 15, ikon: "🍛" },
  { id: 6, nama: "Paket Keluarga (8 Ayam + 4 Nasi)", kategori: "paket", harga: 110000, stok: 8, ikon: "👨‍👩‍👧‍👦" },
  { id: 7, nama: "Es Teh Manis", kategori: "minuman", harga: 5000, stok: 50, ikon: "🧋" },
  { id: 8, nama: "Es Jeruk", kategori: "minuman", harga: 7000, stok: 40, ikon: "🍊" }
];

// Ambil data dari LocalStorage. Jika belum ada, pakai nilai cadangan
function ambilData(kunci, cadangan) {
  const data = localStorage.getItem(kunci);
  return data ? JSON.parse(data) : cadangan;
}

// Simpan data ke LocalStorage
function simpanData(kunci, nilai) {
  localStorage.setItem(kunci, JSON.stringify(nilai));
}

function ambilMenu() {
  return ambilData("menu", MENU_AWAL);
}

// Ubah angka menjadi format Rupiah
function rupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}

// Tampilkan jumlah isi keranjang di navigasi
function perbaruiJumlahKeranjang() {
  const keranjang = ambilData("keranjang", []);
  let jumlah = 0;
  for (const item of keranjang) {
    jumlah += item.qty;
  }
  document.getElementById("jumlah-keranjang").textContent = jumlah;
}

perbaruiJumlahKeranjang();
