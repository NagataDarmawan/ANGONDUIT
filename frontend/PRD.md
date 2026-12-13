Keputusan tersebut membuat arsitektur **AngonDuit** jauh lebih bersih, fokus pada pencatatan investasi (*portfolio tracker*), dan bebas dari kerumitan sinkronisasi arus kas (*cash flow*) harian.

Berikut adalah implikasi langsung dari keputusan kamu terhadap struktur dokumen sistem:

1. **Penghapusan Saldo RDN:** Kategori RDN dihapus dari daftar kategori aset. Saldo kas tetap bisa dipertahankan sebagai kategori tersendiri jika sewaktu-waktu dibutuhkan, atau difokuskan murni pada instrumen investasi.
2. **Satu Pintu Masuk (*Single Source of Truth*) di Modul Transaksi:** Seluruh aktivitas—termasuk **Dividen** dan konversi hasil penjatahan **IPO**—terpusat masuk melalui **Modul Transaksi**. Modul **Dividen & Pendapatan** maupun **Laporan** murni bertugas mengolah dan menampilkan data dari sana (tanpa form input terpisah).
3. **Update Harga Terpusat di Modul Aset:** Pembaruan harga pasar dilakukan langsung di **Modul Aset**, sementara submodul harga di **Pengaturan (8.4)** dihapus untuk menghindari redundansi.

Berikut adalah draf lengkap dokumen **Deskripsi Fungsi dan Modul Sistem AngonDuit** yang sudah direvisi dan diselaraskan:

---

# ANGONDUIT

**Deskripsi Fungsi dan Modul Sistem**

AngonDuit merupakan sistem pencatatan, pemantauan, dan analisis aset serta investasi pribadi. Sistem ini dirancang untuk membantu pengguna mengelola kepemilikan aset, mencatat aktivitas transaksi secara terpusat, memantau perkembangan nilai kekayaan, mengelola informasi IPO, serta menghasilkan laporan keuangan dan investasi secara terstruktur.

---

## 1. Dashboard

**Fungsi:**
Dashboard berfungsi sebagai halaman utama yang menyajikan ringkasan kondisi keuangan, kepemilikan aset, serta performa investasi pengguna secara keseluruhan. Dashboard mengambil data dari berbagai modul dan menyajikannya dalam bentuk kartu ringkasan, grafik, dan informasi aktivitas terbaru.

**Fitur:**

1. Menampilkan total kekayaan (Net Worth) dari seluruh aset yang dicatat.
2. Menampilkan total nilai investasi yang dimiliki.
3. Menampilkan total modal investasi.
4. Menampilkan Unrealized Profit/Loss, yaitu keuntungan atau kerugian dari aset yang masih dimiliki.
5. Menampilkan Realized Profit/Loss, yaitu keuntungan atau kerugian dari aset yang telah dijual.
6. Menampilkan total pendapatan dividen yang telah diterima.
7. Menampilkan komposisi aset berdasarkan kategori.
8. Menampilkan grafik perkembangan nilai kekayaan berdasarkan periode.
9. Menampilkan ringkasan aktivitas transaksi terbaru.
10. Menampilkan ringkasan aktivitas IPO, seperti jumlah IPO yang dipantau, diikuti, atau telah selesai.

---

## 2. Aset

**Fungsi:**
Modul Aset berfungsi untuk mengelola, melihat, dan memantau seluruh kepemilikan aset pengguna. Modul ini menyajikan informasi mengenai jumlah kepemilikan, nilai aset, modal, harga rata-rata, pembaruan harga pasar terkini, serta perkembangan keuntungan atau kerugian setiap aset.

**Kategori aset:**

1. Saham Indonesia.
2. Saham US.
3. Reksa Dana.
4. Kripto.
5. Emas.
6. Perak.
7. Kas.

**Fitur:**

1. Menampilkan daftar seluruh aset yang dimiliki pengguna.
2. Mengelompokkan aset berdasarkan kategori.
3. Menampilkan detail masing-masing aset.
4. Menampilkan jumlah atau unit kepemilikan.
5. Menampilkan harga rata-rata pembelian aset.
6. Memperbarui dan menampilkan harga pasar atau harga aset terkini secara manual (*mark-to-market*).
7. Menampilkan total modal yang dialokasikan pada aset.
8. Menampilkan nilai aset saat ini.
9. Menampilkan Unrealized Profit/Loss dalam nominal dan persentase.
10. Mengelola informasi platform atau tempat penyimpanan aset.
11. Menampilkan riwayat transaksi yang berkaitan dengan aset.
12. Menampilkan total kepemilikan aset yang sama pada platform berbeda.
13. Menampilkan distribusi kepemilikan berdasarkan kategori aset.

---

## 3. Transaksi

**Fungsi:**
Modul Transaksi berfungsi sebagai **satu-satunya pusat pencatatan** (*single source of truth*) seluruh aktivitas finansial yang berkaitan dengan aset dan investasi pengguna. Semua perubahan kepemilikan, pendapatan dividen, maupun realisasi penjatahan IPO dicatat melalui modul ini dan otomatis diperhitungkan pada modul Aset, Dividen, dan Laporan.

**Jenis transaksi:**

1. **Beli** — Mencatat aktivitas pembelian aset yang menambah jumlah kepemilikan dan modal investasi.
2. **Jual** — Mencatat aktivitas penjualan aset yang mengurangi jumlah kepemilikan dan menghasilkan perhitungan Realized Profit/Loss.
3. **Dividen** — Mencatat pendapatan dividen tetap yang telah diterima dari kepemilikan aset.
4. **Deposit** — Mencatat penambahan saldo pada aset kategori Kas.
5. **Penarikan** — Mencatat pengurangan saldo pada aset kategori Kas.
6. **Penyesuaian** — Mencatat koreksi jumlah kepemilikan atau saldo apabila terdapat ketidaksesuaian data.

**Fitur:**

1. Menambahkan transaksi baru.
2. Mengedit data transaksi.
3. Menghapus transaksi.
4. Menampilkan riwayat transaksi secara keseluruhan.
5. Menampilkan detail transaksi.
6. Mencari transaksi berdasarkan aset atau informasi terkait.
7. Memfilter transaksi berdasarkan jenis transaksi.
8. Memfilter transaksi berdasarkan aset.
9. Memfilter transaksi berdasarkan platform.
10. Memfilter transaksi berdasarkan rentang tanggal.
11. Menampilkan nilai transaksi, biaya transaksi, dan total transaksi.
12. Menghubungkan transaksi dengan kepemilikan aset pada platform yang sesuai.

**Informasi transaksi:**

* Aset atau akun.
* Platform.
* Jenis transaksi.
* Tanggal transaksi.
* Jumlah atau unit.
* Harga.
* Fee atau biaya transaksi.
* Total transaksi.
* Catatan.

---

## 4. Laporan

**Fungsi:**
Modul Laporan berfungsi untuk menyajikan rekapitulasi dan analisis data keuangan serta investasi pengguna berdasarkan data aset, transaksi, pendapatan dividen, dan aktivitas IPO.

**Jenis laporan:**

### 4.1 Laporan Investasi

Menyajikan ringkasan keseluruhan investasi pengguna, meliputi:

1. Total modal investasi.
2. Total nilai investasi saat ini.
3. Total keuntungan atau kerugian investasi.
4. Persentase perkembangan investasi.
5. Perkembangan investasi berdasarkan periode.

### 4.2 Laporan Transaksi

Menyajikan rekapitulasi aktivitas transaksi yang telah dilakukan, meliputi:

1. Total pembelian aset.
2. Total penjualan aset.
3. Jumlah transaksi berdasarkan jenis.
4. Total biaya atau fee transaksi.
5. Rekap transaksi berdasarkan aset.
6. Rekap transaksi berdasarkan platform.
7. Rekap transaksi berdasarkan periode.

### 4.3 Laporan Profit/Loss

Menyajikan analisis keuntungan atau kerugian investasi, meliputi:

1. Realized Profit/Loss.
2. Unrealized Profit/Loss.
3. Profit/Loss berdasarkan aset.
4. Profit/Loss berdasarkan kategori.
5. Profit/Loss berdasarkan platform.
6. Perkembangan Profit/Loss berdasarkan periode.

### 4.4 Laporan Aset

Menyajikan informasi perkembangan dan performa masing-masing aset, meliputi:

1. Jumlah kepemilikan.
2. Total modal.
3. Nilai aset saat ini.
4. Harga rata-rata.
5. Unrealized Profit/Loss.
6. Persentase Profit/Loss.
7. Perbandingan performa antar aset.

### 4.5 Laporan Kategori Aset

Menyajikan distribusi kepemilikan dan investasi berdasarkan kategori aset, meliputi:

1. Total nilai setiap kategori aset.
2. Persentase distribusi aset.
3. Total modal setiap kategori.
4. Profit/Loss setiap kategori.
5. Perbandingan distribusi antar kategori.

### 4.6 Laporan Platform

Menyajikan rekapitulasi aset dan aktivitas investasi berdasarkan platform, meliputi:

1. Total modal berdasarkan platform.
2. Total nilai aset berdasarkan platform.
3. Jumlah aset yang dimiliki pada platform.
4. Profit/Loss berdasarkan platform.
5. Rekap transaksi berdasarkan platform.

### 4.7 Laporan Dividen

Menyajikan rekapitulasi pendapatan dividen yang diperoleh pengguna, meliputi:

1. Total dividen yang diterima.
2. Dividen berdasarkan aset.
3. Dividen berdasarkan platform.
4. Dividen bulanan.
5. Dividen tahunan.
6. Grafik perkembangan pendapatan dividen.

### 4.8 Laporan IPO Tracker

Menyajikan rekapitulasi dan analisis aktivitas IPO yang telah dipantau maupun diikuti oleh pengguna, meliputi:

1. Total IPO yang dipantau.
2. Total IPO yang diikuti.
3. Jumlah IPO yang mendapatkan penjatahan.
4. Jumlah IPO yang tidak mendapatkan penjatahan.
5. Total dana yang dipesan pada IPO.
6. Total dana yang terealisasi digunakan untuk penjatahan.
7. Total saham atau lot yang dipesan.
8. Total saham atau lot yang diperoleh.
9. Perbandingan harga penawaran dengan harga listing.
10. Perkembangan harga IPO setelah listing berdasarkan harga yang dicatat.
11. Perhitungan potensi keuntungan atau kerugian IPO berdasarkan harga yang dicatat dan jumlah saham yang diperoleh.
12. Rekapitulasi IPO berdasarkan status.
13. Rekapitulasi IPO berdasarkan periode.
14. Rekapitulasi IPO berdasarkan platform.

**Fitur laporan:**

1. Filter laporan berdasarkan periode.
2. Filter berdasarkan kategori aset.
3. Filter berdasarkan aset.
4. Filter berdasarkan platform.
5. Filter berdasarkan status IPO.
6. Menampilkan data dalam bentuk tabel.
7. Menampilkan data dalam bentuk grafik.
8. Mengekspor laporan ke CSV atau Excel.

---

## 5. Dividen & Pendapatan

**Fungsi:**
Modul Dividen & Pendapatan berfungsi untuk menampilkan, memantau, dan menganalisis riwayat pendapatan dividen yang telah dicatat melalui Modul Transaksi, berdasarkan aset, platform, serta periode.

**Fitur:**

1. Menampilkan riwayat dividen yang diterima.
2. Menampilkan total dividen yang diterima.
3. Menampilkan dividen berdasarkan aset.
4. Menampilkan dividen berdasarkan platform.
5. Menampilkan rekap dividen bulanan.
6. Menampilkan rekap dividen tahunan.
7. Menampilkan grafik perkembangan pendapatan dividen.
8. Menampilkan detail penerimaan dividen.
9. Memfilter data berdasarkan periode.
10. Memfilter data berdasarkan aset.
11. Memfilter data berdasarkan platform.
12. Mengekspor data dividen.

---

## 6. IPO Tracker

**Fungsi:**
Modul IPO Tracker berfungsi untuk mengelola dan memantau informasi perusahaan yang akan melakukan Initial Public Offering (IPO), serta mencatat aktivitas pengguna dalam mengikuti penawaran saham perdana hingga proses listing dan pemantauan hasilnya.

**Informasi IPO:**

1. Nama perusahaan.
2. Kode saham.
3. Harga penawaran.
4. Tanggal penawaran.
5. Tanggal penutupan penawaran.
6. Tanggal listing.
7. Status IPO.
8. Platform pemesanan.
9. Jumlah pesanan.
10. Jumlah lot atau unit yang dipesan.
11. Jumlah lot atau unit yang diperoleh.
12. Dana yang dipesan.
13. Dana yang terealisasi digunakan.
14. Harga saat listing.
15. Catatan.

**Status IPO:**

1. Dipantau.
2. Masa Penawaran.
3. Sudah Pesan.
4. Mendapat Penjatahan.
5. Tidak Mendapat.
6. Listing.
7. Selesai.

**Fitur:**

1. Menambahkan data IPO.
2. Mengedit data IPO.
3. Menghapus data IPO.
4. Menampilkan daftar IPO.
5. Menampilkan detail IPO.
6. Memfilter IPO berdasarkan status.
7. Memfilter IPO berdasarkan periode.
8. Mencatat aktivitas pemesanan IPO.
9. Mencatat jumlah saham atau lot yang dipesan.
10. Mencatat jumlah saham atau lot yang diperoleh.
11. Mencatat dana pemesanan dan dana yang terealisasi.
12. Memantau harga saham setelah listing berdasarkan input harga manual.
13. Menghitung potensi keuntungan atau kerugian dari saham IPO yang diperoleh.
14. Mengonversi hasil penjatahan IPO menjadi entri transaksi **Beli** pada Modul Transaksi (sebesar dana dan lot yang terealisasi) agar otomatis masuk ke pencatatan kepemilikan aset.

---

## 7. Log Aktivitas

**Fungsi:**
Modul Log Aktivitas berfungsi untuk mencatat dan menampilkan jejak aktivitas serta perubahan data yang dilakukan di dalam sistem AngonDuit, termasuk penambahan, perubahan, dan penghapusan data.

**Fitur:**

1. Menampilkan riwayat aktivitas sistem.
2. Mencatat aktivitas penambahan data.
3. Mencatat aktivitas perubahan data.
4. Mencatat aktivitas penghapusan data.
5. Menampilkan waktu aktivitas.
6. Menampilkan jenis aktivitas.
7. Menampilkan objek atau data yang terpengaruh.
8. Menampilkan deskripsi aktivitas.
9. Menampilkan detail perubahan data apabila tersedia.
10. Memfilter aktivitas berdasarkan jenis atau periode.

**Contoh aktivitas:**

* Menambahkan transaksi BBRI.
* Mengubah data transaksi.
* Memperbarui harga pasar aset.
* Menambahkan data IPO.
* Mengubah status IPO.
* Menghapus data platform.

---

## 8. Pengaturan

**Fungsi:**
Modul Pengaturan berfungsi untuk mengelola konfigurasi sistem, informasi pengguna, data pendukung, serta preferensi aplikasi agar penggunaan AngonDuit dapat disesuaikan dengan kebutuhan pengguna.

**Submodul dan fitur:**

### 8.1 Profil

1. Mengelola informasi profil pengguna.
2. Mengubah informasi dasar pengguna.
3. Mengelola informasi akun.

### 8.2 Platform

1. Menambahkan platform.
2. Mengedit platform.
3. Menghapus platform.
4. Menampilkan daftar platform yang digunakan.
5. Mengelola informasi broker, aplikasi investasi, atau tempat penyimpanan aset.

### 8.3 Kategori Aset

1. Menampilkan kategori aset.
2. Menambahkan kategori aset apabila diperlukan.
3. Mengedit kategori.
4. Mengelola kategori aset yang digunakan dalam sistem.

### 8.4 Mata Uang

1. Mengatur mata uang dasar yang digunakan dalam sistem.
2. Mengelola nilai kurs acuan manual untuk konversi aset dengan mata uang asing.
3. Mengelola preferensi tampilan mata uang.

### 8.5 Preferensi

1. Mengatur preferensi tampilan aplikasi.
2. Mengatur format informasi yang ditampilkan.
3. Mengelola preferensi penggunaan sistem.

### 8.6 Backup dan Export

1. Mengekspor data investasi.
2. Mengekspor data transaksi.
3. Mengekspor data aset.
4. Menyediakan backup data pengguna apabila fitur backup diterapkan.

---

## 9. Struktur Navigasi Sistem

1. Dashboard
2. Aset
3. Transaksi
4. Laporan
5. Dividen & Pendapatan
6. IPO Tracker
7. Log Aktivitas
8. Pengaturan

---

## 10. Prinsip Hubungan Antar-Modul

1. **Dashboard** berfungsi sebagai pusat ringkasan informasi yang mengambil data dari modul lain.
2. **Aset** berfungsi sebagai representasi kepemilikan pengguna dan tempat pembaruan harga pasar terkini, yang jumlah unit dan modalnya dihitung dari data transaksi.
3. **Transaksi** berfungsi sebagai satu-satunya pintu masuk pencatatan aktivitas finansial (beli, jual, dividen, kas, penyesuaian, dan realisasi IPO) yang memengaruhi perhitungan kepemilikan dan performa investasi.
4. **Laporan** berfungsi sebagai pusat analisis dan rekapitulasi data dari aset, transaksi, dividen, dan IPO Tracker.
5. **Dividen & Pendapatan** berfungsi sebagai pusat pemantauan dan analisis pendapatan dividen yang bersumber dari transaksi bertipe Dividen.
6. **IPO Tracker** berfungsi sebagai pusat pengelolaan dan pemantauan aktivitas IPO yang dapat dikonversi menjadi transaksi Beli saat mendapat penjatahan.
7. **Log Aktivitas** berfungsi sebagai catatan perubahan data yang terjadi di dalam sistem.
8. **Pengaturan** berfungsi sebagai pusat pengelolaan konfigurasi, kurs mata uang, dan data pendukung aplikasi.

**Catatan Integritas Data:** Pencatatan transaksi, kepemilikan awal (melalui transaksi Beli/Penyesuaian), pembaruan harga aset, dan konversi hasil penjatahan IPO dirancang terpusat melalui Modul Transaksi agar tidak menyebabkan duplikasi modal, kepemilikan, maupun perhitungan keuntungan dan kerugian.