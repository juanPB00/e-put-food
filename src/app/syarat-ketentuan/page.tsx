import Link from "next/link";
import { Logo, Foot } from "@/components/Shell";

export default function SyaratKetentuanPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="top">
        <Logo />
        <span className="grow" />
        <Link href="/beranda" className="btn sm ghost">Ke Beranda</Link>
      </header>

      <main className="wrap" style={{ maxWidth: 860, padding: "36px 24px" }}>
        <div className="card" style={{ padding: "36px 40px" }}>
          <div className="eyebrow">Dokumen Resmi E-put Food</div>
          <h1 style={{ marginTop: 8, fontSize: 30 }}>Syarat dan Ketentuan Layanan</h1>
          <p className="muted">Terakhir diperbarui: 20 November 2026</p>

          <hr style={{ border: "none", borderTop: "1px solid var(--line)", margin: "20px 0" }} />

          <div className="stack" style={{ gap: 20, lineHeight: 1.6, fontSize: 14 }}>
            <section>
              <h3>1. Pendahuluan & Definisi</h3>
              <p>Selamat datang di platform <b>E-put Food</b>. Dengan mengakses, mendaftar, atau menggunakan aplikasi kami, Anda setuju untuk terikat oleh Syarat dan Ketentuan ini. "E-put Food" adalah penyedia platform digital yang mempertemukan Pelanggan, Mitra Restoran, dan Mitra Kurir.</p>
            </section>

            <section>
              <h3>2. Akun Pengguna & Pendaftaran</h3>
              <p>Pengguna wajib memberikan data yang akurat saat pendaftaran (nama lengkap, nomor telepon aktif, dan alamat email yang sah). Setiap pengguna bertanggung jawab penuh atas kerahasiaan kata sandi dan seluruh aktivitas yang terjadi dalam akun miliknya.</p>
            </section>

            <section>
              <h3>3. Pemesanan Makanan & Batasan</h3>
              <p>Pesanan yang dibuat oleh pelanggan akan diteruskan ke Mitra Restoran. Mitra Restoran berhak menerima atau menolak pesanan berdasarkan ketersediaan bahan dan antrean dapur. Setelah pesanan disetujui dan mulai disiapkan, pesanan tidak dapat dibatalkan secara sepihak.</p>
            </section>

            <section>
              <h3>4. Pembayaran & Biaya Layanan</h3>
              <p>Pembayaran resmi dapat dilakukan melalui metode QRIS, Transfer Bank Virtual Account, Dompet Digital (E-Wallet), maupun Pembayaran Tunai saat pesanan tiba (COD). Semua harga yang tertera sudah termasuk biaya layanan operasional dan ongkos kirim standar kurir.</p>
            </section>

            <section>
              <h3>5. Kewajiban Mitra Restoran & Mitra Kurir</h3>
              <p>Mitra Restoran berkewajiban menyajikan makanan yang bersih, higienis, halal/sesuai keterangan, dan dikemas dengan aman. Mitra Kurir berkewajiban mengantarkan pesanan secara langsung, tepat waktu, dan menjaga keutuhan makanan hingga tiba di tangan pelanggan.</p>
            </section>

            <section>
              <h3>6. Pembatalan, Keluhan & Pengembalian Dana (Refund)</h3>
              <p>Apabila terjadi kekeliruan menu, makanan rusak parah dalam perjalanan, atau ketidaksesuaian pesanan, pelanggan dapat mengajukan komplain melalui Pusat Bantuan / Halaman Komplain maksimal 2 jam setelah status pesanan diselesaikan. Tim Admin E-put Food akan meninjau dan memproses pengembalian dana penuh jika klaim terbukti valid.</p>
            </section>
          </div>

          <div className="mt" style={{ marginTop: 32, textAlign: "center" }}>
            <Link href="/beranda" className="btn">
              Saya Mengerti & Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>

      <Foot />
    </div>
  );
}
