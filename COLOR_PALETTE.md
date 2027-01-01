# Color Palette — Tagihin Frontend

Palette ini diambil dari warna yang benar-benar digunakan oleh landing page, dashboard, dan komponen UI proyek Tagihin.

## Karakter Brand

Tagihin memakai kombinasi **navy + primary blue + bright blue + putih kebiruan**. Karakter visualnya:

- Tepercaya dan profesional
- Teknologis dan billing-focused
- Bersih dan modern
- Aksi utama jelas melalui biru
- Emerald hanya untuk status positif/lunas
- Amber untuk peringatan
- Merah untuk error atau kegagalan

## Palette Utama

| Token / Nama | Hex | Penggunaan |
|---|---|---|
| Navy / Trust | `#06145B` | Branding, heading kuat, area gelap, elemen premium |
| Primary Blue / Action | `#1237D8` | Tombol utama, aksi, link, identitas produk |
| Blue Secondary | `#2454F4` | Gradient, hover, aksen biru |
| Bright Blue | `#2F6BFF` | Focus ring, highlight, elemen interaktif terang |
| Ink | `#020617` | Teks utama sangat gelap |
| Text | `#1E293B` | Teks normal dan heading sekunder |
| Muted | `#475569` | Deskripsi dan teks pendukung |
| Soft Muted | `#64748B` | Label, informasi kurang penting, hint |
| Background | `#F8FBFF` | Background utama website/dashboard |
| Blue Tint | `#EEF4FF` | Panel lembut, highlight, area aksi |
| White | `#FFFFFF` | Surface/card utama |
| Border | `#E2E8F0` | Border card dan garis pemisah |
| Border Strong | `#DBE4F2` | Garis lebih jelas, grid, divider |

## Palette Status

| Status | Hex | Penggunaan |
|---|---|---|
| Emerald / Success | `#047857` | Lunas, berhasil, status positif |
| Emerald Bright | `#10B981` | Status positif pada chart/dashboard |
| Emerald Background | `#D1FAE5` | Background status berhasil |
| Amber / Warning | `#92400E` | Teks peringatan |
| Amber Background | `#FEF3C7` | Background peringatan |
| Danger / Error | `#B42318` | Error, gagal, tindakan berbahaya |
| Danger Background | `#FEF3F2` | Background error |

## Warna Tambahan yang Dipakai

| Hex | Penggunaan |
|---|---|
| `#0C2BB0` | Brand dark / hover atau state lebih gelap |
| `#93B4FF` | Chart secondary / data pendukung |
| `#D97706` | Invoice OPEN pada chart |
| `#E8EEF8` | Track chart/cincin |
| `#E2EAF7` | Divider dan grid ringan |
| `#CFDCF7` | Border panel/board |
| `#C6D6F4` | Border control atau panel |
| `#101828` | Teks gelap pada donut/angka |
| `#667085` | Muted alternatif pada UI kecil |
| `#344054` | Teks alternatif pada control |
| `#182230` | Teks gelap alternatif |

## Transparansi dan Gradient

Warna utama juga dipakai dengan transparansi untuk:

- Radial glow biru pada login dan hero.
- Spotlight hover `rgba(36, 84, 244, 0.10)`.
- Focus ring `rgba(36, 84, 244, 0.24)`.
- Grid biru sangat lembut `rgba(36, 84, 244, 0.035)`.
- Shadow navy `rgba(6, 20, 91, 0.14)`.
- Shadow biru `rgba(29, 78, 216, 0.34)`.
- Shadow slate `rgba(15, 23, 42, 0.07)`.

Contoh gradient utama:

```css
linear-gradient(180deg, #2454F4 0%, #1237D8 100%)
```

```css
radial-gradient(
  720px 420px at 8% 0%,
  rgba(47, 107, 255, 0.2),
  transparent 60%
),
#EEF4FF
```

## Aturan Pemakaian

1. `#1237D8` dipakai untuk aksi utama dan identitas brand.
2. `#06145B` dipakai untuk trust, heading kuat, dan background premium.
3. `#2F6BFF` dipakai untuk focus dan highlight, bukan sebagai warna brand utama.
4. Emerald hanya dipakai untuk paid, success, healthy, atau status positif.
5. Amber hanya dipakai untuk warning atau data yang perlu perhatian.
6. Merah hanya dipakai untuk error, gagal, atau tindakan berbahaya.
7. Jangan memakai banyak warna aksen sekaligus pada satu layar.
8. Background putih kebiruan lebih disukai daripada abu-abu netral untuk mempertahankan karakter Tagihin.
9. Text muted tidak boleh digunakan untuk teks penting yang harus dibaca cepat.
10. Semua warna interaktif harus memiliki focus state yang terlihat.

## Contoh Mapping Komponen

| Komponen | Warna |
|---|---|
| Primary button | Background `#1237D8`, text `#FFFFFF` |
| Primary button hover | Background `#0C2BB0` |
| Focus ring | `#2F6BFF` |
| Card surface | `#FFFFFF` |
| Page background | `#F8FBFF` |
| Sidebar dark/premium | `#06145B` |
| Heading utama | `#020617` atau `#06145B` |
| Deskripsi | `#475569` |
| Hint/label | `#64748B` |
| Success badge | Text `#047857`, background `#D1FAE5` |
| Warning badge | Text `#92400E`, background `#FEF3C7` |
| Error alert | Text `#B42318`, background `#FEF3F2` |
| Invoice OPEN chart | `#D97706` |
| Invoice PAYMENT_REVIEW chart | `#1237D8` |
| Invoice PAID chart | `#047857` |

