import Link from "next/link";
import { Logo } from "./Shell";

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-page">
      <header className="top">
        <Logo />
        <span className="grow" />
        <Link href="/syarat-ketentuan" className="link" style={{ fontSize: 13 }}>
          Butuh bantuan & FAQ?
        </Link>
      </header>
      <main className="auth">
        <section className="hero">
          <span className="badge g">Dari dapur lokal, untuk kamu</span>
          <h1 style={{ marginTop: 14 }}>Rasa rumahan. Hangat di setiap perjalanan.</h1>
          <p style={{ color: "var(--green)" }}>
            Makanan favorit dari tetangga terbaik. Dipesan mudah, diantar dengan sepenuh hati oleh E-put Food.
          </p>
          <img 
            src="/images/hero/hero-food.jpg" 
            alt="E-put Food Kelezatan Lokal" 
            className="plate"
          />
          <p className="mt">
            <b>1.200+ mitra resto pilihan, satu rasa percaya.</b>
            <br />
            <small>Teman makan harian andalan keluarga & warga Bandung.</small>
          </p>
        </section>
        <section>{children}</section>
      </main>
      <footer className="foot">
        <span>© 2026 E-put Food. Hangat sampai tujuan.</span>
        <span className="row" style={{ gap: 16 }}>
          <Link href="/kebijakan-privasi" className="link" style={{ color: "var(--muted)" }}>Kebijakan Privasi</Link>
          <span>•</span>
          <Link href="/syarat-ketentuan" className="link" style={{ color: "var(--muted)" }}>Syarat & Ketentuan</Link>
        </span>
      </footer>
    </div>
  );
}
