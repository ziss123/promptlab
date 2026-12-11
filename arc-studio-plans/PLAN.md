## Implementation Plan: Arc PromptLab

### Summary
Arc PromptLab mengevaluasi prompt dengan AI lewat backend dan memberi skor serta saran perbaikan. Paket Free memberi 3 evaluasi per hari. Premium dibuka dengan USDC di Arc Testnet lewat smart contract, dan menambahkan analisis 4 aspek, prompt yang sudah diperbaiki, dan riwayat evaluasi. Ini pengganti PromptEval versi GenLayer, jadi AI berjalan di backend dan Arc hanya mengurus pembayaran dan akses.

Asumsi (belum dipilih user, mudah diubah):
- Model akses: pass 30 hari seharga 1 USDC. Membeli saat pass masih aktif memperpanjangnya.
- Free: skor total + 2-3 saran singkat. Premium: skor 4 aspek dengan penjelasan, prompt hasil perbaikan, daftar elemen yang kurang, dan riwayat.
- AI: Gemini API lewat backend. Tanpa `GEMINI_API_KEY`, backend memakai penilai berbasis aturan sebagai cadangan.
- Pembayaran USDC langsung diteruskan ke alamat treasury yang ditentukan saat deploy. Contract tidak menyimpan dana. Alamat treasury diminta saat build.

### Architecture
- Blockchain: Arc Testnet (chain ID 5042002). USDC `0x3600000000000000000000000000000000000000` (6 desimal) untuk pembayaran dan gas.
- Contract: `PromptLabAccess` (Solidity 0.8.28, OpenZeppelin).
  - `purchasePass(uint256 periods)` menarik USDC lewat `transferFrom` (SafeERC20), meneruskannya ke treasury, dan memperpanjang `premiumExpiry[user]` (dari tanggal kedaluwarsa saat ini jika masih aktif).
  - `isPremium(address)` dan `premiumExpiry(address)` bersifat view.
  - `setPrice` dan `setTreasury` hanya untuk owner (`Ownable2Step`). Ada `ReentrancyGuard` dan event `PassPurchased`.
- Backend (Node, route `/api/*` dipasang sebagai middleware di dev server Vite):
  - Sign-in: wallet menandatangani pesan nonce, server memverifikasi dengan `viem.verifyMessage` lalu menerbitkan token sesi HMAC berumur pendek. Token disimpan di `sessionStorage`, tidak pernah di URL.
  - Cek premium: setiap evaluasi, server membaca `isPremium` dari Arc dengan cache singkat. Status premium tidak pernah dipercaya dari klien.
  - Evaluasi AI: satu panggilan Gemini dengan output JSON terstruktur, divalidasi server. Skor total dihitung server sebagai rata-rata 4 aspek (60, 30, 40, 55 menjadi 46). Untuk Free, field premium dibuang dari respons.
  - Keamanan input: prompt pengguna dibungkus sebagai data dan model diinstruksikan tidak mengikuti isinya. Panjang input dibatasi.
  - Kuota: 3 evaluasi per hari (UTC) per wallet, ditambah batas harian per IP untuk melindungi API key.
  - Penyimpanan: file JSON untuk kuota dan riwayat premium.
  - Secret: `GEMINI_API_KEY` dan `SESSION_SECRET` hanya di server (`.env`, tanpa prefix `VITE_`).
- Frontend: React + Vite + Tailwind. Editor prompt, kartu skor, bar 4 aspek (terkunci/blur untuk Free), panel prompt hasil perbaikan dengan tombol salin, sisa kuota, modal upgrade (approve USDC, lalu purchasePass, lalu refresh status), drawer riwayat, pengingat faucet testnet. UI berbahasa Inggris.
- Wallet: ConnectKit dengan wallet injected (MetaMask), chain dikunci ke Arc Testnet.

### Files to Create/Modify
1. `contracts/PromptLabAccess.sol`: contract pass premium dengan pembayaran USDC.
2. `server/api.ts`: plugin Vite dan router `/api/auth/nonce`, `/api/auth/verify`, `/api/evaluate`, `/api/history`, `/api/me`.
3. `server/ai.ts`: prompt Gemini, validasi JSON, penilai cadangan berbasis aturan.
4. `server/premium.ts`: pembacaan `isPremium` dari Arc lewat viem dengan cache.
5. `server/session.ts`: nonce dan token sesi HMAC.
6. `server/store.ts`: penyimpanan JSON untuk kuota harian dan riwayat.
7. `vite.config.ts`: memasang middleware API.
8. `.env`: `GEMINI_API_KEY` dan `SESSION_SECRET` (hanya sisi server).
9. `src/contracts/promptLabAccess.ts`: ABI dan alamat hasil deploy.
10. `src/lib/api.ts`: klien API bertipe.
11. `src/hooks/useSession.ts`, `usePremium.ts`, `useEvaluate.ts`: sign-in, status premium on-chain, evaluasi.
12. `src/components/PromptEditor.tsx`, `ScoreCard.tsx`, `DimensionBars.tsx`, `ImprovedPrompt.tsx`, `UpgradeModal.tsx`, `HistoryDrawer.tsx`, `PlanBadge.tsx`: komponen UI.
13. `src/App.tsx`: layout utama dan alur.
14. `AGENTS.md`: dokumentasi proyek.

### Build Sequence
1. Tulis contract `PromptLabAccess`, lakukan security review seimbang, lalu deploy ke Arc Testnet (treasury sesuai alamat dari user).
2. Backend: sesi wallet, pembacaan premium dari chain, kuota, dan penyimpanan.
3. Backend: layanan evaluasi AI dengan pemisahan field Free dan Premium di server, serta penilai cadangan.
4. Frontend: koneksi wallet, sign-in, dan hook status premium.
5. Frontend: editor prompt, kartu skor, bar aspek terkunci, panel hasil perbaikan.
6. Frontend: modal upgrade (approve, purchase, refresh akses), badge paket, sisa kuota.
7. Frontend: drawer riwayat khusus Premium.
8. Uji alur penuh di preview: Free, kuota habis, upgrade, fitur Premium terbuka.

### Done When
- [ ] Contract ter-deploy di Arc Testnet dan `purchasePass` menarik USDC ke treasury.
- [ ] Pengguna bisa connect wallet, sign-in dengan tanda tangan, dan menjalankan evaluasi.
- [ ] Free: skor total dan saran singkat, maksimal 3 evaluasi per hari, evaluasi ke-4 ditolak server.
- [ ] Respons Free tidak memuat prompt perbaikan maupun skor 4 aspek (diverifikasi di respons API, bukan hanya UI).
- [ ] Membeli pass membuka Premium: skor 4 aspek, prompt perbaikan yang bisa disalin, dan riwayat.
- [ ] Pass kedaluwarsa kembali ke Free, pembelian ulang memperpanjang pass.
- [ ] Hanya Arc Testnet yang dipakai, dan API key tidak bocor ke bundle klien.
