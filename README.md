# Perpustakaan Mahasiswa Cungkring

Pusat data RAG (**Retrieval-Augmented Generation**) untuk situs [Quranica AI](https://github.com/Muhammadrival023/quranica).

Repo ini adalah **satu-satunya sumber kebenaran** katalog perpustakaan Quranica:
tambah buku, rujukan, atau potongan konten di sini, dan situs Quranica AI
otomatis memakainya sebagai konteks RAG (tanpa perlu ubah kode situs).

## Cara situs memakainya

Server Quranica (`api/index.js`) memuat data repo ini saat cold start dari:

- `https://raw.githubusercontent.com/Muhammadrival023/perpustakaan-mahasiswa-cungkring/main/data/books.json`
- `https://raw.githubusercontent.com/Muhammadrival023/perpustakaan-mahasiswa-cungkring/main/data/rujukan.json`
- `https://raw.githubusercontent.com/Muhammadrival023/perpustakaan-mahasiswa-cungkring/main/data/chunks.json`

Bila repo tidak bisa dijangkau (offline / rate limit GitHub), server memakai
salinan lokal di `src/data/` situs sebagai fallback. Endpoint yang memakai data ini:

- `GET /api/library` — seluruh katalog.
- `POST /api/library/ai-search` — pencocokan kata kunci + rekomendasi Gemini.

## Struktur

| Path | Isi |
|---|---|
| `data/books.json` | Katalog kitab (40+ entri): tafsir, fiqh 4 mazhab, tajwid, ulumul Qur'an |
| `data/rujukan.json` | Tautan rujukan eksternal (`rujukanLinks`) + portal jurnal (`portalJurnalLinks`) |
| `data/chunks.json` | Potongan konten RAG: teks pendek siap dicari, lengkap dengan `surah`, `tags`, dan `source` |
| `data/index.json` | Manifes: versi data, jumlah entri, waktu update |
| `docs/chunks/*.md` | Sumber Markdown tiap chunk (format mudah dibaca manusia) |
| `schema.json` | Skema JSON untuk `books.json` dan `chunks.json` |

## Cara menambah buku / konten

1. Fork repo ini, atau buat branch baru.
2. Tambah entri ke `data/books.json` mengikuti `schema.json` (wajib: `id`, `title`, `author`, `category`, `content`, `uri`).
3. Untuk potongan RAG, tulis file Markdown di `docs/chunks/` lalu tambah entri yang sama ke `data/chunks.json`.
4. Update `data/index.json` (`version` naik +1, `updatedAt` tanggal hari ini).
5. Buka Pull Request. Setelah merge ke `main`, deploy ulang / tunggu cold start server berikutnya agar situs memuat data baru.

Lihat [CONTRIBUTING.md](CONTRIBUTING.md) untuk detail format.

## Lisensi

Konten katalog merujuk ke kitab dan repositori eksternal (tautan disertakan di tiap entri).
Teks chunk di repo ini ditulis ringkas sebagai ringkasan edukasi.
