# Menambah Konten ke Perpustakaan

## 1. Buku baru (`data/books.json`)

Satu entri, contoh:

```json
{
  "id": "fq_ahkam_qurthubi",
  "title": "Al-Jami' li Ahkam Al-Qur'an",
  "author": "Al-Imam Abu Abdillah Muhammad bin Ahmad Al-Qurthubi (w. 671 H)",
  "category": "Tafsir Ayat Ahkam Maliki",
  "content": "Satu-dua kalimat: isi kitab dan kenapa relevan untuk RAG Quranica.",
  "uri": "https://shamela.ws/book/20855",
  "externalLink": "https://shamela.ws/book/20855",
  "locationDetail": "Shamela — Tafsir Ahkam",
  "mazhab": "Maliki",
  "era": "Klasik"
}
```

Aturan `id`: huruf kecil, angka, dan underscore saja, unik, diawali kategori
(`fq_` fiqh, `tf_` tafsir, `tj_` tajwid, `uq_` ulumul Qur'an, `r_` rujukan).

## 2. Potongan RAG (`docs/chunks/*.md` + `data/chunks.json`)

Tulis Markdown pendek (maks. ~800 kata) di `docs/chunks/<slug>.md`:

```markdown
---
id: tajwid-idgham-syamsiyah
title: Idgham Syamsiyah
category: Tajwid
tags: [tajwid, idgham, syamsiyah, alif-lam]
source: Matan Tuhfatul Athfal
---

Isi potongan...
```

Lalu tambah entri yang sama ke `data/chunks.json`:

```json
{
  "id": "tajwid-idgham-syamsiyah",
  "title": "Idgham Syamsiyah",
  "category": "Tajwid",
  "tags": ["tajwid", "idgham", "syamsiyah", "alif-lam"],
  "source": "Matan Tuhfatul Athfal",
  "text": "Isi potongan (teks polos, sama dengan isi Markdown tanpa frontmatter).",
  "doc": "docs/chunks/tajwid-idgham-syamsiyah.md"
}
```

## 3. Manifes (`data/index.json`)

Naikkan `version` +1 dan isi `updatedAt` dengan tanggal hari ini (format `YYYY-MM-DD`).
Perbarui `counts` sesuai jumlah entri terbaru.

## 4. Kirim

Buka Pull Request ke `main` dengan judul jelas, contoh: `tambah: Tafsir Al-Qurthubi`.
