// Halaman menu: katalog, filter, pencarian, dan tambah ke keranjang
const daftarMenu = document.getElementById("daftar-menu");
const pesan = document.getElementById("pesan");
let kategoriDipilih = "semua";

// Menampilkan kartu menu sesuai filter dan kata pencarian
function tampilkanMenu() {
  const kata = $("#cari").val().toLowerCase();
  daftarMenu.innerHTML = "";

  for (const menu of ambilMenu()) {
    const cocokKategori = kategoriDipilih === "semua" || menu.kategori === kategoriDipilih;
    const cocokNama = menu.nama.toLowerCase().includes(kata);

    if (cocokKategori && cocokNama) {
      const kartu = document.createElement("article");
      kartu.className = "kartu";
      kartu.innerHTML = `
        <div class="ikon">${menu.ikon}</div>
        <h3>${menu.nama}</h3>
        <p class="harga">${rupiah(menu.harga)}</p>
        <p>Stok: ${menu.stok}</p>
        <button type="button" data-id="${menu.id}" ${menu.stok === 0 ? "disabled" : ""}>
          ${menu.stok === 0 ? "Habis" : "Tambah"}
        </button>`;
      daftarMenu.appendChild(kartu);
    }
  }

  if (daftarMenu.children.length === 0) {
    daftarMenu.textContent = "Menu tidak ditemukan.";
  }
}

// Menambah menu ke keranjang, tidak boleh melebihi stok
function tambahKeKeranjang(id) {
  const menu = ambilMenu().find(m => m.id === id);
  const keranjang = ambilData("keranjang", []);
  const item = keranjang.find(k => k.id === id);
  const qtySekarang = item ? item.qty : 0;

  if (qtySekarang >= menu.stok) {
    pesan.textContent = "Stok " + menu.nama + " tidak cukup.";
    return;
  }

  if (item) {
    item.qty++;
  } else {
    keranjang.push({ id: id, qty: 1 });
  }

  simpanData("keranjang", keranjang);
  perbaruiJumlahKeranjang();
  pesan.textContent = menu.nama + " masuk ke keranjang.";
}

// Event klik tombol "Tambah" (event delegation)
daftarMenu.addEventListener("click", function (event) {
  if (event.target.tagName === "BUTTON") {
    tambahKeKeranjang(Number(event.target.dataset.id));
  }
});

// jQuery: filter kategori
$(".filter").on("click", function () {
  $(".filter").removeClass("aktif");
  $(this).addClass("aktif");
  kategoriDipilih = $(this).data("kategori");
  tampilkanMenu();
});

// jQuery: pencarian
$("#cari").on("input", tampilkanMenu);

tampilkanMenu();
