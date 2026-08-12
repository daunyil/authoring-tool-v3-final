# PROGRESS & ARCHITECTURE ROADMAP
> **Project:** Interactive Canva Presentation & Gamified Media Engine  
> **Goal:** "Memberi Nyawa ke Gambar/Desain Canva" (Transforming static presentation slides & Canva exports into rich, interactive, gamified learning experiences).

---

## 📌 Status Ringkasan Audit (Current Audit Status)

Aplikasi ini dirancang sebagai **Interactive Overlay Engine** yang menumpuk elemen-elemen interaktif di atas gambar/desain latar belakang (seperti hasil ekspor dari Canva, Figma, atau image slide).

---

## 🛠️ Audit Elemen Interaktif yang Sudah Selesai (Completed Interactive Elements)

| Elemen Interaktif | Fungsi Utama & Kategori | Fitur & Visual Polish |
| :--- | :--- | :--- |
| 📍 **Hotspot Interaktif** (`hotspot`) | Navigasi & Info Trigger | • Roles: `INFO_PIN`, `BUTTON_ACTION`, `SECRET_AREA`, `PORTAL_SLIDE`, `PORTAL_NAV`, `AREA_HIGHLIGHT`<br>• Actions: `nextSlide`, `prevSlide`, `goToSlide`, `customUrl`, `popup`<br>• Visuals: Shimmer, Float, Ripple, Breathing, Stealth (Invisible overlay)<br>• Lock condition berdasarkan status penyelesaian slide lain + Tooltip popup. |
| 🧩 **Drag & Drop Game** (`dropZone` & `draggable`) | Matching & Categorization | • Match 1-to-1 atau multi-item category dropzone.<br>• Evaluation mode: Instant vs Manual, bounce back on wrong drop, lock on correct.<br>• Custom instruction banner, feedback modal & pembahasan penjelasan evaluasi. |
| 🎯 **Quiz & Game Tim Turn-Based** (`quiz`) | Evaluasi & Multiplayer Battle | • Standard Individual Quiz & Turn-Based Team Battle (`quizMode: "team"`).<br>• Theme Presets: Modern Dark, Retro Arcade, Neon, Soft Pastel, Emerald Mint.<br>• **Team Battle Polish**:<br>  - Indikator giliran dinamis pada tombol ("⚡ GILIRAN: 🐉 TIM MERAH ➔")<br>  - Animasi side-pop "+100 PTS!" horizontal drift (zero vertical height overflow)<br>  - Panggung Victory Podium 3D (#1 Juara, #2, #3) dengan rekap skor akhir. |
| 🃏 **Memory Match Card Game** (`memoryMatch`) | Permainan Kartu Pasangan | • Kartu flip 3D di atas slide canvas.<br>• Batch Pair Creator Modal untuk membuat banyak pasangan secara cepat.<br>• Visual feedback & timer. |
| 📊 **Scoreboard & Status Game** (`scoreboard`) | Pelacak Progres & Skor | • Dynamic SVG Radial Gauge % dengan ring progress berwarna (Gold/Emerald/Cyan/Rose).<br>• Breakdown kartis kegiatan (Kuis, Drag Match, Memori) dengan mini-progress bar.<br>• Dynamic Tier Badge (Master, Akurat, Tekun) & format waktu tempuh live.<br>• Tombol perayaan "RAYAKAN 🎉" dengan kembang api/confetti + reset skor. |
| 🔒 **Gated Navigation & Completion Gate** | Control Flow Slide | • `requireAllHotspotsVisited`: Mengunci navigasi lanjut sampai semua hotspot dikunjungi.<br>• `isCertificateGate`: Mengunci slide sertifikat sampai seluruh kuis/game 100% selesai. |

---

## 🚀 Rencana Elemen Interaktif Berikutnya ("Memberi Nyawa ke Gambar Canva")

Untuk terus menambah variasi cara "memberi nyawa" pada gambar Canva / infografis / diagram, berikut adalah usulan elemen interaktif berikutnya:

1. 🎡 **Interactive Roulette / Fortune Wheel (`roulette`)**
   - *Fungsi:* Roda putar interaktif untuk memilih siswa/tim secara acak, memilih topik pertanyaan/kuis, atau memutar bonus poin/zonk.
2. ↔️ **Interactive Image Comparison / Slider (`imageComparison`)**
   - *Fungsi:* Handle slider horizontal/vertikal untuk membandingkan dua lapisan gambar (misal: Sebelum vs Sesudah pemugaran, Gambar Anatomi Dengan vs Tanpa Label, Foto Siang vs Malam).
3. 🔊 **Audio Hotspot / Soundboard Trigger (`soundboard`)**
   - *Fungsi:* Mengetuk area tertentu pada gambar infografis (misal: instrumen musik, organ tubuh, pelafalan bahasa asing) untuk memutar audio/suara khusus secara langsung.
4. 🎴 **Interactive Flip Card Overlay (`flipCard`)**
   - *Fungsi:* Area/kartu pada gambar Canva yang bisa diklik untuk balik (flip 180°) menampilkan teks tersembunyi, jawaban, atau terjemahan di balik gambar.
5. 📍 **Interactive Stepped Tour / Guided Timeline (`steppedTour`)**
   - *Fungsi:* Panduan langkah berurutan (Langkah 1 ➔ Langkah 2 ➔ Langkah 3) di atas diagram/proses infografis dengan sorotan berurutan.
6. 🎟️ **Interactive Scratch Reveal (`scratchReveal`)**
   - *Fungsi:* Fitur menggosok/mengusap permukaan gambar pada canvas untuk membuka kunci jawaban rahasia atau reward.
7. ✍️ **Fill-in-the-Blank Label Input (`labelInput`)**
   - *Fungsi:* Kotak input teks interaktif yang menempel di atas label diagram dengan pemeriksaan otomatis (auto-grading).

---

## 📋 Ideas Backlog & Future Improvements (Fitur Ditunda)

| Fitur / Ide | Deskripsi & Konsep | Status |
| :--- | :--- | :--- |
| 🎆 **Arcade Gamification VFX** | Efek partikel kembang api, kilatan petir/combos, SFX sfx tick & pop saat kuis dijawab. | Backlog |
| 📑 **Layout Multi-Soal (2 Soal 1 Layar)** | Opsi menampilkan 2-4 soal kuis sekaligus dalam 1 tampilan slide (grid layout) tanpa perlu pindah slide. | Backlog |
| ❤️ **Life System / Heart System** | Sistem nyawa (3 ❤️) per tim/pemain yang berkurang jika salah menjawab. | Backlog |

---

## 📁 Struktur File Utama (Core Engine Architecture)

- `/src/types.ts` — Definisi tipe data elemen, slide, project, dan kuis.
- `/src/components/SlideRenderer.tsx` — Engine utama renderer canvas & overlay elemen interaktif.
- `/src/components/elements/QuizElementView.tsx` — View kuis dasar (Single & Multi-question).
- `/src/components/elements/TeamQuizElementView.tsx` — View kuis game tim turn-based & victory podium.
- `/src/components/elements/HotspotElementView.tsx` — View hotspot navigasi, info pin, & portal.
- `/src/components/elements/DragDropElementView.tsx` — Engine drag & drop interaktif.
- `/src/components/elements/MemoryMatchElementView.tsx` — Engine permainan kartu memory match.
- `/src/components/elements/ScoreboardElementView.tsx` — Status & klasemen skor live.

---

## 🔄 Log Pembaruan Terakhir (Recent Changelog)

- ✅ **Penyamaan Tampilan & Perilaku Kuis & Game antara Mode Edit & Mode Play (`QuizElementView`, `TeamQuizElementView`)**:
  - **Header & Progress Bar Seragam**: Mengganti header khusus editor dengan header resmi `Kuis Interaktif | Soal 1 / N` yang memiliki titik indikator progress interaktif (dapat diklik untuk navigasi antar soal di mode Edit maupun Play).
  - **Interaktivitas Opsi Jawaban**: Opsi jawaban di mode Edit kini fully interactive (tidak terblokir/disabled) sehingga pembuat kuis dapat langsung menguji alur jawaban dan audio/VFX di kanvas editor.
  - **Siklus Kotak Pembahasan & Tombol Navigasi**: Kotak pembahasan edukatif dan tombol `Soal Berikutnya ➔` kini hanya muncul setelah jawaban dipilih di semua mode (tidak lagi muncul secara prematur saat mode Edit).
  - **Pembersihan Teks `(Preview)`**: Menghilangkan seluruh suffix `(Preview)` dari header, tombol navigasi, dan layar hasil kuis/game tim sehingga tampilan visual di kanvas editor 100% presisi dan identik dengan layar Play mode.

- ✅ **Toggle Mode Tampilkan Pembahasan & Modal Review Post-Match (`QuizElementView`, `QuizInspectorSection`, `QuizReviewModal`)**:
  - **Dua Opsi Penayangan Pembahasan (Kuis Individu)**: Pembuat kuis dapat memilih di Inspector Panel antara mode **Langsung Tampil** (`💡 Langsung Tampil di Card`) atau mode **On-Demand / Pop-up** (`🔍 Tombol 'Lihat Pembahasan'`).
  - **Aturan Kuis Otomatis (Auto-Next Guardrail)**: Ketika fitur Kuis Otomatis aktif, mode pembahasan secara pintar dikunci ke penayangan langsung selama jeda timer sebelum berpindah otomatis ke soal berikutnya.
  - **Modal Post-Match Review Lengkap (`QuizReviewModal`)**: Baik pada Kuis Individu maupun Game Tim (Turn-Based), tombol `"🔍 Review Soal & Pembahasan"` tersedia di layar podium/akhir pertandingan. Membuka modal melayang dengan filter kuis (Semua, ✅ Benar, ❌ Salah), status jawaban tim, dan pembahasan edukatif yang luas tanpa mengganggu ritme kecepatan permainan.
  - **Perluasan Kontainer Pembahasan**: Meningkatkan batas tinggi kontainer pembahasan (`max-h-36 sm:max-h-48`) dan menggunakan scrollbar tipis terintegrasi agar penjelasan berparagraf panjang dapat dibaca dengan nyaman tanpa kesan cramped/terlalu kecil.

- ✅ **Optimasi Responsif Container Soal Panjang vs Pendek (`QuizElementView`)**:
  - **Skala Font Dinamis Berbasis Karakter**: Teks soal dan opsi jawaban otomatis menyesuaikan ukuran font (misal: 18px untuk soal pendek <60 kar, 16px untuk sedang, 14px untuk soal panjang >110 kar) agar proporsional dan tidak merusak layout.
  - **Scrollbar Elegan (`custom-scrollbar`)**: Menambahkan area scroll khusus berukuran tipis (4px) pada kontainer teks soal, grid opsi pilihan jawaban, serta kotak pembahasan edukatif sehingga soal berparagraf panjang tidak pernah meluap keluar batas (*overflow*) container kuis.
  - **Batas Tinggi Minimum Stabil (`min-h-[220px] sm:min-h-[250px]`)**: Menjaga stabilitas tinggi box kuis saat berpindah dari soal pendek ke soal panjang agar tidak ada efek *layout shift* yang mengganggu visual di atas slide canvas.

- ✅ **Perbaikan Responsif Grid & Guardrail Overflow Badge 4 Tim (`TeamQuizElementView`)**:
  - **Desain Grid Adaptif Multi-Tim (`grid-cols-2 sm:grid-cols-4`)**: Papan skor pertandingan kini otomatis beradaptasi saat digunakan 2, 3, hingga 4 tim sekaligus tanpa masalah penumpukan elemen.
  - **Presisi Badge & Ukuran Font Anti-Overflow**: Badge `⚡ GILIRAN`, `🔥 2x`, dan `WAIT` mengadaptasi padding, gap, serta ukuran font `font-black text-[8px] sm:text-[9px]` agar nama tim dan status tidak terpotong atau meluap keluar kartu.
  - **Arah Pop-up VFX Pintar (`right-full` vs `left-full`)**: Animasi skor melayang (`+100 PTS!`) untuk tim di kolom kanan otomatis bergerak ke arah dalam (`right-full mr-1.5`), memastikan teks animasi tidak pernah terpotong di tepi kanan canvas.
  - **Posisi Badge VS Presisi Terpusat**: Badge `VS` bundar pada duel 2 tim diposisikan di titik tengah absolut agar tidak mengganggu layout grid 4 tim.

- ✅ **Fitur 'Hover Preview' & Mini Canvas Particle VFX di ThemeModal**:
  - **Mini Canvas Particle Engine (`MiniParticleCanvas`)**: Komponen canvas ringan khusus yang merender animasi partikel dinamis (`requestAnimationFrame`) saat kursor mengarah (*hover*) ke kartu preset tema.
  - **Dukungan 8 Mode Partikel Tema Spesifik**:
    1. 👾 **Retro Pixel 8-Bit**: Burst piksel emas/kuning berpetak dengan efek bar CRT scanline bergerak.
    2. ⚡ **Neon Cyberpunk**: Laser spark cyan & magenta berkecepatan tinggi dengan efek glow *shadowBlur*.
    3. 🔥 **Firestrike Inferno**: Percikan bara api merah/oranye melayang naik dengan simulasi *buoyancy*.
    4. 🌸 **Soft Pastel Rose**: Kelopak mawar & gelembung pastel merah muda/ungu melayang lembut.
    5. 🎨 **Playful Kids**: Letupan konfeti multi-warna dengan simulasi gravitasi busur melengkung.
    6. 🌿 **Emerald Mint**: Kilau permata zamrud & daun hijau berputar dalam pola spiral.
    7. 🌌 **Cosmic Indigo**: Kilau bintang kosmik indigo/ungu yang mengembang secara radial.
    8. 🏛️ **Classic Slate**: Partikel perak geometris profesional dengan cincin pulsa halus.
  - **Sinkronisasi Live Preview Real-time**: Mengarahkan mouse ke sebuah tema di `ThemeModal` otomatis mengupdate kotak *Live Preview Tampilan Kuis* secara langsung tanpa merusak tema aktif sampai diklik.
- ✅ **Sistem Arsitektur Master Dual VFX Engine (`retro_pixel` vs `fire_strike`)**:
  - **Sistem Pengubah Tema (`vfxStyle`)**: Mendukung pemilihan sakelar engine visual dari Property Inspector:
    1. 👾 **Retro Pixel 8-Bit** (`retro_pixel`): Nuansa konsol retro dengan tulisan font piksel, CRT scanline overlay, particle starburst & efek suara chiptune bleep-bloop.
    2. 🔥 **Firestrike Inferno** (`fire_strike`): Nuansa akselerasi tinggi dengan partikel bara api melayang, pencahayaan neon, dan evolusi aura kartu tim bertingkat.
  - **Aturan Layout & Big Streak Anchor**: Penempatan animasi melayang melayang tepat di `-top-12 left-1/2 -translate-x-1/2` dengan `pointer-events: none` agar tidak pernah mengganggu klik/sentuhan siswa.
  - **Evolusi Aura Kartu Tim**:
    - Streak 1x: *Red Glow Aura* pada tim aktif.
    - Streak 2x: *Orange Fire Aura* membara dengan animasi pulse.
    - Streak 3x+ (*Critical Mode*): *API BIRU CYAN NEON* yang terang dan intens.
  - **Eskalasi Teks Streak Dinamis**:
    - Mode Retro 👾: 1x `"GREAT HIT! ⚡"`, 2x `"COMBO x2! ⚡"`, 3x `"SUPER COMBO x3! 🚀"`, 4x+ `"UNSTOPPABLE! 👑"`.
    - Mode Firestrike 🔥: 1x `"IGNITE! 🔥"`, 2x `"FIRESTRIKE x2! ⚡🔥"`, 3x `"INFERNO x3! 🚀🔥"`, 4x+ `"SUPERNOVA! 👑🔥"`.
  - **GPU Guardrail & Cleanup**: Otomatis membersihkan DOM elemen pop-up dalam 0.8-0.95s dengan instruksi hardware acceleration `will-change: transform, opacity`.
- ✅ **Themed Animation & VFX Bundles (Pengelompokan Berdasarkan Tema)**:
  - **Tombol Paket Tema 1-Klik**: Pengelompokan paket efek animasi berdasarkan tema langsung di Property Inspector:
    1. 🕹️ **Retro Arcade**: Otomatis mengaktifkan CRT Scanlines + Screen Shake + Floating Combo Pop + Win Streak Flame + Tema Cyberpunk.
    2. 🔥 **Arcade Hype**: Mengaktifkan Screen Shake + Floating Combo Pop + Win Streak Flame (tanpa CRT lines).
    3. ⚡ **Minimalist Clean**: Mengaktifkan Floating Combo Pop + Streak Flame (animasi halus tanpa getar layar).
    4. 🎓 **Ujian / Formal**: Mematikan seluruh efek VFX animasi untuk tampilan tenang & fokus.
  - **Kelompok Sakelar Terorganisir**: Membagi sakelar kontrol detail ke dalam sub-kelompok *"🕹️ Kelompok Tema Retro & Visual CRT"* dan *"💥 Kelompok Tema Gamifikasi & Aksi Arcade"*.
- ✅ **Retro Arcade CRT & Scanline Overlay VFX**:
  - **Efek Visual Layar Retro CRT (Scanline Overlay)**: Menambahkan lapisan efek garis scanline `retro-crt-overlay` & animasi bar berulang `retro-scanline-bar` ala monitor arcade klasik.
  - **Kontrol Togol di Property Inspector**: Menambahkan opsi sakelar saklar **🕹️ Retro Arcade CRT Scanline Overlay** di panel *Efek Animasi & VFX Interaktif* pada Property Inspector.
  - **Integrasi Penuh**: Berlaku instan baik pada mode kuis perorangan maupun mode pertarungan game tim (Team Battle Quiz).
- ✅ **Arcade VFX Controls in Property Inspector**:
  - **Panel Pengaturan Animasi Game Tim**: Menambahkan panel kontrol *"Efek Animasi & VFX Game Tim"* khusus di Property Inspector saat elemen Kuis dipilih.
  - **Sakelar Tinjau Animasi (Toggles)**: Pengguna dapat dengan mudah mengaktifkan/mematikan 3 animasi game tim:
    1. 📳 **Screen Shake & Red Glow** (`enableScreenShake`): Efek getar layar & aura merah saat tim salah memilih jawaban.
    2. 💥 **Combo & Floating Score** (`enableComboPop`): Efek teks melayang poin & combo (+100 PTS! COMBO 2x! 🔥) saat tim menjawab benar.
    3. 🔥 **Win Streak Flame Indicator** (`enableStreakFlame`): Lencana api membara & efek pulse saat tim meraih streak 2+ berturut-turut.
- ✅ **Mobile Responsive & Touch Gesture Optimization**:
  - **Swipe Navigation (Usap Layar)**: Dukungan gestur usap kiri/kanan (`onTouchStart` / `onTouchEnd`) di perangkat seluler untuk navigasi antar slide pada mode Preview/Play.
  - **Drawer Drawer Navigation**: Tombol navigator slide mobile pada header yang membuka drawer samping untuk memilih & mengelola slide dengan mudah pada layar kecil.
  - **Mobile Property Inspector Drawer**: Panel inspektor properti elemen dapat dibuka/ditutup secara responsif sebagai drawer dari kanan pada layar smartphone.
  - **Scaling Stage Otomatis**: Penyesuaian padding canvas & `fitScale` adaptif untuk memastikan rasio 16:9 tetap utuh & terbaca di layar HP tanpa *horizontal scrollbar*.
- ✅ **Team Quiz Arcade Gamification VFX**:
  - **Screen Shake (Efek Getar Layar Jawaban Salah)**: Animasi getar `animate-arcade-shake` dengan aura bercahaya merah saat tim memilih jawaban yang salah.
  - **Floating Score & Combo Pop (+100 PTS! COMBO 2x! 🔥)**: Efek teks pop melayang animasi `animate-float-up-pop` dan `animate-side-pop` saat tim menjawab benar berturut-turut.
  - **Indikator Win Streak Flame 🔥**: Lencana api beranimasi glowing `animate-flame-pulse` pada header giliran tim dan kartu skor tim saat tim meraih streak berturut-turut (2+ jawaban benar).
- ✅ **Export Engine & System Optimization (Standalone HTML Output)**:
  - **Peningkatan Stabilitas Output**: Mengamankan serialisasi JSON project dengan escaping karakter `<` dan `>` (`replace(/</g, '\\u003c').replace(/>/g, '\\u003e')`) untuk mencegah syntax error / script injection pada file HTML hasil ekspor.
  - **Dukungan Kartu Flip 3D Memory Match pada HTML Standalone**: Menyelaraskan efek animasi 3D kartu flip (`perspective`, `rotateY`), acak kartu Fisher-Yates, tracking langkah, persentase akurasi, dan tombol reset pada file ekspor standalone.
  - **Dukungan Pertarungan Tim (Team Battle Quiz) pada HTML Standalone**: Menambahkan header giliran tim, skor live tim, serta layar pengumuman pemenang kuis tim saat kuis diekspor ke HTML standalone.
  - **Penyelarasan Radial SVG Scoreboard pada HTML Standalone**: Menyelaraskan grafik radial ring SVG %, rincian breakdown evaluasi (Kuis, Drag, Memori), format timer live, dan tier badge pada ekspor HTML.
- ✅ **Memory Match Game Polish**:
  - **Efek Flip Kartu 3D Realistis**: Menggunakan CSS `perspective-1000`, `transform-style: preserve-3d`, dan `rotateY(180deg)` dengan sisi depan & belakang kartu bergradasi neon arcade.
  - **Random Card Shuffling**: Kartu diacak secara otomatis setiap game dimulai/direset, sehingga posisi pasangan tidak selalu bersebelahan.
  - **Indikator Statistik Live**: Menampilkan penghitung Langkah (Moves) dan Persentase Akurasi secara real-time.
  - **Umpan Balik Visual Salah & Cocok**: Efek merah pulsing pada percakapan kartu salah serta centang hijau glowing pada pasangan yang berhasil dicocokkan.
  - **Dukungan Teks & Gambar**: Kartu otomatis mendeteksi URL gambar atau teks untuk ditampilkan dengan cantik.
  - **Fitur Reset & Main Lagi 🔄**: Tombol reset/acak kartu interaktif serta banner selebrasi kemenangan dengan efek confetti.
- ✅ **Scoreboard & Evaluation Polish**:
  - Animasi penghitung angka (Number Counter Animation with `useAnimatedNumber` easeOutCubic) agar angka persentase skor dan jumlah kuis/drag/memori bertambah secara halus tanpa lompatan mendadak.
  - Radial SVG gauge melingkar yang selaras dengan animasi ring progress & gradasi warna dinamis sesuai tier skor.
  - Kartu rincian evaluasi per kategori (Kuis, Drag Match, Memori) lengkap dengan mini progress bar.
  - Tombol aksi "RAYAKAN 🎉" (pemicu efek selebrasi/confetti & SFX) dan tombol "RESET SKOR 🔄".
  - Auto-trigger efek selebrasi otomatis begitu siswa meraih skor 100% sempurna di mode Play.
- ✅ **Team Quiz Polish**:
  - Animasi penghitung angka skor tim (`AnimatedScore` dengan `useAnimatedNumber` / easeOutCubic) pada kartu skor live VS dan panggung Victory Podium saat tim memperoleh poin.
  - Mengubah tombol "Soal Berikutnya ➔" menjadi nama tim yang mendapat giliran berikutnya secara dinamis (misal: `⚡ GILIRAN: 🐉 TIM MERAH ➔`).
  - Animasi "+100 PTS!" posisi horizontal (side-pop drift) persis di sebelah kanan angka skor tanpa menambah tinggi vertikal kartu.
  - Mempercantik panggung Rekap Hasil Pertandingan (Victory Podium) dengan medali, mahkota, dan warna juara 1, 2, dan 3.
  - Menghilangkan overlap badge VS pada papan skor arena kuis tim.
- ✅ **Progress Tracker Added**: `PROGRESS.md` dibuat untuk mempermudah audit dan melacak perkembangan proyek tanpa perlu membaca ulang seluruh basis kode.
