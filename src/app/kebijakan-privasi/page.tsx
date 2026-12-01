import Link from "next/link";
import { Logo, Foot } from "@/components/Shell";

export default function KebijakanPrivasiPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="top">
        <Logo />
        <span className="grow" />
        <Link href="/beranda" className="btn sm ghost">Ke Beranda</Link>
      </header>

      <main className="wrap" style={{ maxWidth: 860, padding: "36px 24px" }}>
        <div className="card" style={{ padding: "36px 40px" }}>
          <div className="eyebrow">Kebijakan Privasi Data Pengguna</div>
          <h1 style={{ marginTop: 8, fontSize: 30 }}>Kebijakan Privasi E-put Food</h1>
          <p className="muted">Komitmen kami dalam melindungi privasi dan keamanan data pribadi Anda.</p>

          <hr style={{ border: "none", borderTop: "1px solid var(--line)", margin: "20px 0" }} />

          <div className="stack" style={{ gap: 20, lineHeight: 1.6, fontSize: 14 }}>
            <section>
              <h3>1. Data yang Kami Kumpulkan</h3>
              <p>Kami mengumpulkan data pribadi yang Anda berikan secara sukarela saat pendaftaran dan pemesanan, termasuk nama lengkap, alamat email, nomor telepon WhatsApp, alamat pengantaran, dan preferensi pesanan.</p>
            </section>

            <section>
              <h3>2. Penggunaan Informasi Pribadi</h3>
              <p>Data Anda hanya digunakan untuk memproses pengiriman pesanan, memfasilitasi komunikasi chat dengan mitra restoran dan kurir, verifikasi pembayaran, serta memberikan layanan bantuan pelanggan.</p>
            </section>

            <section>
              <h3>3. Keamanan Data & Kata Sandi</h3>
              <p>Kata sandi pengguna dienkripsi dengan standar enkripsi industri modern (bcrypt hashing). E-put Food tidak pernah menjual atau membagikan data identitas pelanggan kepada pihak ketiga mana pun tanpa persetujuan Anda.</p>
            </section>

            <section>
              <h3>4. Hak Pengguna</h3>
              <p>Anda berhak melihat, memperbarui, atau meminta penghapusan akun serta data riwayat transaksi Anda dengan menghubungi tim bantuan E-put Food.</p>
            </section>
          </div>

          <div className="mt" style={{ marginTop: 32, textAlign: "center" }}>
            <Link href="/beranda" className="btn">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>

      <Foot />
    </div>
  );
}
