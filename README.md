# Perisai Muslim

Aplikasi web React dalam Bahasa Malaysia untuk membaca, mendengar dan menghafal doa serta zikir *Hisnul Muslim*. Direka untuk warga emas: tulisan besar, butang berlabel, dan setiap bab ditatal terus dari awal hingga akhir.

- 132 bab, 267 doa: teks Arab, maksud, sumber dan rakaman bacaan
- Rakaman diulang secara automatik mengikut bilangan doa (3, 4, 7, 10; zikir 100 kali boleh dipilih 10 atau 100)
- Rakaman terus dimainkan apabila skrin ditutup, dengan kawalan pada pemberitahuan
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
npm test         # ujian automatik
npm run build    # binaan produksi ke dist/
```

### Mengeluarkan versi baharu

1. Naikkan `version` dalam `package.json` dan `VERSI_ASAL` dalam `src/lib/kemaskini.ts` (kedua-duanya mesti sepadan), kemudian gabungkan ke `main`.
2. Di GitHub, terbitkan *release* dengan tag `v` + versi itu, contohnya `v1.3.0` (atau `v1.3`).
3. GitHub Actions akan menguji, membina dan menandatangani APK, lalu melampirkannya pada *release* tersebut.

Kunci tandatangan disimpan dalam *repository secrets* sahaja: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` dan `ANDROID_KEY_PASSWORD`.

## Sumber

| Bahan | Sumber |
|---|---|
| Kitab asal | *Hisnul Muslim*, Sa'id bin Ali bin Wahf Al-Qahtani |
| Terjemahan | *Perisai Muslim*, Abdul Basit bin Abdul Rahman (wakaf lillahi ta'ala); data digital [adiman-dev/hisnul-muslim](https://github.com/adiman-dev/hisnul-muslim) |
| Teks Arab dan rakaman | [rn0x/Adhkar-json](https://github.com/rn0x/Adhkar-json), bacaan Hamad Ad-Duraihim |
| Semakan ayat Al-Quran | [Tanzil](https://tanzil.net) |
| Fon | Scheherazade New dan Andika (SIL, lesen OFL, lihat `lesen/`) |
| Ikon Memuji Allah | ddara daripada [Icons8](https://icons8.com) (percuma dengan pautan kredit, PNG 100 px) |
