# Perisai Muslim

Aplikasi web React dalam Bahasa Malaysia untuk membaca, mendengar dan menghafal doa serta zikir *Hisnul Muslim*. Direka untuk warga emas: tulisan besar, butang berlabel, dan setiap bab ditatal terus dari awal hingga akhir.

- 132 bab, 267 doa: teks Arab, maksud, sumber dan rakaman bacaan
- Zikir Pagi, Zikir Petang, Sebelum Tidur, Semua Doa (dengan carian), Doa Kegemaran, Sambung Bacaan
- Butang A− dan A+ sentiasa kelihatan semasa membaca
- Pembilang zikir (dengan sokongan zikir berperingkat), Latih Hafazan dan peringatan harian
- Mod cerah, mod gelap dan ikut tetapan pelayar/telefon
- Semakan versi baharu sekali sehari di GitHub
- Membaca dan mendengar secara setempat; tiada iklan atau akaun

## Pembangunan & Bina

Perlu Node.js 22 dan npm.

```bash
npm install
npm run dev      # pelayan pembangunan di http://localhost:3000
npm run lint     # semakan kod TypeScript dan ESLint
npm run build    # binaan produksi ke dist/
```

## Sumber

| Bahan | Sumber |
|---|---|
| Kitab asal | *Hisnul Muslim*, Sa'id bin Ali bin Wahf Al-Qahtani |
| Terjemahan | *Perisai Muslim*, Abdul Basit bin Abdul Rahman (wakaf lillahi ta'ala); data digital [adiman-dev/hisnul-muslim](https://github.com/adiman-dev/hisnul-muslim) |
| Teks Arab dan rakaman | [rn0x/Adhkar-json](https://github.com/rn0x/Adhkar-json), bacaan Hamad Ad-Duraihim |
| Semakan ayat Al-Quran | [Tanzil](https://tanzil.net) |
| Fon | Scheherazade New dan Andika (SIL, lesen OFL, lihat `lesen/`) |
