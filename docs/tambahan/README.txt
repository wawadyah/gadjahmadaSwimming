=============================================================================
PANDUAN MEMBACA HASIL PENGOLAHAN DATA PENDAFTAR
=============================================================================

1. Gambaran Umum

Dokumen ini menjelaskan hasil pengolahan data pendaftar yang sudah tersedia.
Hasil pengolahan dibagi menjadi beberapa bagian agar lebih mudah digunakan
untuk kebutuhan administrasi, pemeriksaan, dan pelaporan.

Secara sederhana, hasilnya terdiri dari:
  - Data Bersih → data utama yang sudah dirapikan.
  - Breakdown → data yang sudah dikelompokkan berdasarkan kebutuhan.
  - Pemeriksaan → data yang membutuhkan perhatian atau pengecekan.
  - Statistik → ringkasan jumlah dan kondisi data.

=============================================================================

2. Data Bersih

Folder Data Bersih adalah bagian utama yang paling sering digunakan.
Data di dalam bagian ini sudah dirapikan dan disusun agar lebih mudah dibaca.

Data Bersih.txt

Ini adalah daftar utama peserta.
Di dalamnya terdapat:
  - Nomor
  - Nama atlet
  - ID
  - Sekolah atau institusi
  - Status dokumen

Jika membutuhkan daftar peserta secara keseluruhan, gunakan file ini
sebagai referensi utama.

Berdasarkan Nama.txt

Isi datanya sama dengan Data Bersih, tetapi disusun berdasarkan nama peserta.
Gunanya untuk memudahkan pencarian peserta.

Misalnya ketika ingin mencari:
  "Apakah nama Budi sudah terdaftar?"

File ini lebih mudah digunakan karena data sudah tersusun berdasarkan nama.

Berdasarkan Instansi.txt

Isi datanya sama, tetapi disusun berdasarkan sekolah atau institusi.
File ini berguna untuk melihat peserta berdasarkan asal sekolah atau institusi.

Contohnya:
  "Berapa dan siapa saja peserta dari Universitas Indonesia?"

=============================================================================

3. Breakdown

Bagian Breakdown berisi versi data yang sudah dikelompokkan agar lebih mudah
digunakan untuk kebutuhan tertentu.

Terdapat dua jenis pengelompokan:

Berdasarkan Status

Peserta dipisahkan berdasarkan status dokumennya.

  - Sedang Ditinjau
    Peserta yang dokumennya masih dalam proses pemeriksaan.

  - Perlu Revisi
    Peserta yang masih membutuhkan perbaikan atau kelengkapan dokumen.

  - Terverifikasi
    Peserta yang dokumennya sudah terverifikasi.

Bagian ini dapat digunakan untuk mengetahui peserta mana yang perlu
ditindaklanjuti berdasarkan status dokumennya.

Berdasarkan Instansi

Peserta dikelompokkan berdasarkan sekolah atau institusi.
Setiap institusi memiliki file sendiri.

Contohnya:
  - Universitas Indonesia
  - Universitas Gadjah Mada
  - SMA Negeri 1 Bandung
  - Institusi lainnya yang terdapat dalam data

Bagian ini cocok digunakan apabila tim ingin bekerja atau berkomunikasi
berdasarkan institusi.

=============================================================================

4. Pemeriksaan

Bagian Pemeriksaan berisi data yang perlu mendapat perhatian lebih lanjut.

Penting untuk dipahami:
Data yang masuk ke Pemeriksaan bukan berarti otomatis salah.

Data tersebut hanya memiliki kondisi yang dianggap tidak biasa atau berbeda
dari pola yang diharapkan.

Tujuannya adalah agar tim dapat melakukan pengecekan sebelum data digunakan
untuk kebutuhan final.

Perlu Dicek

Nama Tidak Wajar

Berisi nama yang memiliki kondisi tidak biasa.

Contohnya:
  - Nama terlalu pendek
  - Nama mengandung angka
  - Nama tidak lengkap
  - Nama menggunakan format yang tidak umum

Silakan periksa kembali data tersebut dengan sumber data asli.

ID Tidak Sesuai

Berisi data dengan ID yang memiliki format berbeda dari yang seharusnya.
Bagian ini juga dapat menunjukkan kemungkinan adanya ID yang digunakan
lebih dari satu peserta.

Data perlu diperiksa untuk memastikan apakah memang terjadi kesalahan atau
terdapat alasan tertentu.

Instansi Tidak Wajar

Berisi data dengan nama sekolah atau institusi yang perlu diperiksa.

Misalnya:
  - Nama institusi tidak jelas
  - Penulisan institusi tidak umum
  - Institusi tidak dapat dikenali
  - Nama institusi memiliki kondisi yang tidak biasa

Status Tidak Sesuai

Berisi data yang status dokumennya tidak sesuai dengan kategori yang digunakan
dalam pengolahan.

Status yang digunakan adalah:
  - Sedang Ditinjau
  - Perlu Revisi
  - Terverifikasi

=============================================================================

5. Data Dikecualikan

Bagian ini berisi data yang tidak dimasukkan ke Data Bersih.
Data tetap disimpan agar dapat ditelusuri kembali dan tidak langsung hilang.

Data Dummy atau Salah Input

Berisi data yang terlihat seperti data contoh, percobaan, atau salah input.

Contohnya seperti data dengan nama:
  - TEST
  - DUMMY
  - SAMPLE
  - CONTOH
  - ADMIN
  - USER

Data seperti ini dipisahkan karena kemungkinan besar bukan merupakan data
peserta sebenarnya.

Instansi Tidak Wajar

Berisi data yang dikeluarkan dari Data Bersih karena informasi sekolah atau
institusinya dianggap tidak wajar.

Data ini sebaiknya diperiksa kembali apabila memang diperlukan.

=============================================================================

6. Data Tidak Terbaca

Bagian ini berisi data yang tidak berhasil dimasukkan ke dalam hasil
pengolahan.

Biasanya terdapat informasi yang tidak sesuai dengan format yang diharapkan
atau susunan datanya berbeda.

Data ini perlu diperiksa secara manual.

Jangan langsung menghapusnya, karena bisa saja datanya benar tetapi
penulisannya berbeda.

=============================================================================

7. Potensi Data Ganda

Bagian ini membantu menemukan kemungkinan adanya data peserta atau institusi
yang sama.

Nama Mirip atau Duplikat

Berisi nama peserta yang:
  - Sama persis
  - Sangat mirip
  - Memiliki kemungkinan typo
  - Memiliki kemungkinan merupakan peserta yang sama

Contoh:
  - BUDI SANTOSO
  - BUDI SANTOSA

Sistem akan menunjukkan tingkat kemiripan untuk membantu proses pemeriksaan.

Catatan: nama yang mirip belum tentu orang yang sama.

Untuk memastikan, bandingkan juga:
  - ID
  - Institusi
  - Informasi peserta lainnya

Instansi Mirip

Berisi nama sekolah atau institusi yang memiliki kemiripan tinggi.
Tujuannya adalah untuk menemukan kemungkinan bahwa satu institusi ditulis
dengan beberapa cara berbeda.

Contohnya:
  - UNIVERSITAS GADJAH MADA
  - UGM

Bagian ini membantu tim melihat apakah penulisan institusi perlu diseragamkan.

=============================================================================

8. Statistik

Bagian Statistik memberikan gambaran umum mengenai hasil pengolahan data.

Ringkasan.txt

Berisi informasi singkat seperti:
  - Total peserta
  - Total institusi
  - Jumlah peserta yang sedang ditinjau
  - Jumlah peserta yang perlu revisi
  - Jumlah peserta yang sudah terverifikasi
  - Jumlah kemungkinan nama ganda
  - Jumlah institusi yang memiliki kemiripan

File ini cocok digunakan untuk melihat kondisi data secara cepat.

Statistik Instansi.txt

Berisi jumlah peserta dari masing-masing sekolah atau institusi.
Institusi dengan jumlah peserta paling banyak akan ditampilkan terlebih dahulu.

Selain jumlah peserta, daftar nama peserta dari masing-masing institusi juga
ditampilkan.

File ini dapat digunakan untuk kebutuhan:
  - Rekap peserta per institusi
  - Melihat institusi dengan peserta terbanyak
  - Pemeriksaan distribusi peserta
  - Bahan laporan atau monitoring

=============================================================================

9. File Mana yang Harus Digunakan?

Agar lebih sederhana, gunakan panduan berikut:

  - Melihat seluruh data peserta
    → Data Bersih.txt

  - Mencari peserta berdasarkan nama
    → Berdasarkan Nama.txt

  - Melihat peserta berdasarkan sekolah/institusi
    → Berdasarkan Instansi.txt

  - Melihat peserta yang sedang ditinjau
    → Sedang_Ditinjau.txt

  - Melihat peserta yang perlu revisi
    → Perlu_Revisi.txt

  - Melihat peserta yang sudah terverifikasi
    → Terverifikasi.txt

  - Melihat data yang perlu diperiksa
    → Folder Perlu Dicek

  - Melihat data dummy/salah input
    → Data Dummy atau Salah Input.txt

  - Melihat data yang tidak dapat diproses
    → Data Tidak Terbaca.txt

  - Mencari kemungkinan peserta ganda
    → Nama Mirip atau Duplikat.txt

  - Mencari institusi yang penulisannya mirip
    → Instansi Mirip.txt

  - Melihat ringkasan keseluruhan
    → Ringkasan.txt

  - Melihat jumlah peserta per institusi
    → Statistik Instansi.txt

=============================================================================

10. Rekomendasi Penggunaan

Jika hanya membutuhkan daftar peserta yang sudah rapi, cukup gunakan:
  Data Bersih.txt

Jika ingin melakukan follow-up dokumen, gunakan:
  Breakdown → Berdasarkan Status

Jika ingin melakukan pengecekan kualitas data, gunakan:
  Pemeriksaan

Jika ingin melihat gambaran keseluruhan data, gunakan:
  Statistik → Ringkasan.txt

Jika ingin mencari kemungkinan data ganda, gunakan:
  Pemeriksaan → Potensi Data Ganda

=============================================================================

11. Hal yang Perlu Diperhatikan

Hasil pemeriksaan merupakan alat bantu, bukan keputusan akhir.

Contohnya, apabila sistem menemukan dua nama yang sangat mirip, bukan berarti
kedua peserta tersebut pasti orang yang sama.

Tim tetap perlu melakukan pengecekan menggunakan informasi lain seperti:
  - ID
  - Institusi
  - Sumber data asli

Dengan demikian:
  Data Bersih = data utama yang sudah dirapikan
  Pemeriksaan = data yang membutuhkan perhatian
  Statistik = gambaran kondisi data
  Breakdown = data yang sudah dikelompokkan sesuai kebutuhan

=============================================================================

12. Kesimpulan

Output pengolahan ini dibuat agar tim tidak perlu memeriksa seluruh data satu
per satu dari awal.

Gunakan Data Bersih sebagai daftar utama, gunakan Breakdown untuk kebutuhan
pengelompokan, gunakan Pemeriksaan untuk mencari data yang perlu ditindaklanjuti,
dan gunakan Statistik untuk melihat gambaran keseluruhan.

Jika ada data yang ditandai untuk diperiksa, lakukan validasi kembali dengan
sumber data asli sebelum mengambil keputusan.

=============================================================================