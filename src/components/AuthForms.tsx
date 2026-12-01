"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

async function post(url: string, body: any) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { ok: r.ok, d: await r.json().catch(() => ({})) };
}

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export function LoginForm() {
  const r = useRouter();
  const ROLES: [string, string][] = [["user", "User"], ["resto", "Mitra Restoran"], ["kurir", "Kurir"], ["admin", "Admin"]];
  const [role, setRole] = useState("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); 
    setBusy(true); 
    setErr("");
    const { ok, d } = await post("/api/auth/login", { email, password, role });
    setBusy(false);
    if (!ok) return setErr(d.error || "Gagal masuk. Periksa kembali email dan kata sandi.");
    r.push(d.redirect); 
    r.refresh();
  }

  return (
    <form onSubmit={submit} autoComplete="off">
      <div className="eyebrow">Selamat datang di E-put Food</div>
      <h1 style={{ marginTop: 8 }}>Senang bertemu lagi!</h1>
      <p className="muted">Masuk dan nikmati kemudahan pesan antar makanan favoritmu.</p>
      
      <label>Masuk sebagai</label>
      <div className="chips">
        {ROLES.map(([k, l]) => (
          <button type="button" key={k} className={"chip" + (role === k ? " on" : "")} onClick={() => setRole(k)}>
            {l}
          </button>
        ))}
      </div>

      <div>
        <label htmlFor="login-email">Alamat Email</label>
        <input 
          id="login-email" 
          type="email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          placeholder="Masukkan alamat email anda" 
          autoComplete="new-email"
          required 
        />
      </div>

      <div>
        <label htmlFor="login-pw">Kata Sandi</label>
        <div className="pw-wrap">
          <input 
            id="login-pw" 
            type={showPassword ? "text" : "password"} 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            placeholder="Masukkan kata sandi anda" 
            autoComplete="new-password"
            required 
          />
          <button 
            type="button" 
            className="pw-toggle" 
            onClick={() => setShowPassword(!showPassword)}
            title={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
          >
            <EyeIcon open={showPassword} />
          </button>
        </div>
      </div>

      <div className="mt">
        <button className="btn full" disabled={busy}>
          {busy ? "Memproses..." : `Masuk sebagai ${ROLES.find((x) => x[0] === role)![1]}`}
        </button>
      </div>

      {err && <small className="err">{err}</small>}

      <div className="note" style={{ marginTop: 16 }}>
        💡 Akun Mitra Restoran dan Kurir dapat digunakan setelah diverifikasi admin. Pilih Admin untuk akses manajemen.
      </div>

      <p className="mt muted" style={{ textAlign: "center", marginTop: 20 }}>
        Belum punya akun? <Link href="/register" className="or">Daftar sekarang</Link>
      </p>
      <p style={{ textAlign: "center", marginTop: 4 }}>
        <small className="muted">
          Ingin bergabung menjadi mitra kuliner? <Link href="/register?as=resto" className="or">Daftar Mitra Restoran</Link>
        </small>
      </p>
    </form>
  );
}

export function RegisterForm({ initial }: { initial: string }) {
  const r = useRouter();
  const [role, setRole] = useState(["kurir", "resto"].includes(initial) ? initial : "user");
  const [f, setF] = useState<Record<string, any>>({ 
    category: "Masakan rumahan",
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    agree: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const set = (k: string, v: any) => setF((x) => ({ ...x, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault(); 
    if (!f.agree) {
      return setErr("Anda wajib menyetujui Syarat & Ketentuan dan Kebijakan Privasi E-put Food.");
    }
    if (f.password !== f.confirm) {
      return setErr("Konfirmasi kata sandi tidak cocok.");
    }
    setBusy(true); 
    setErr("");
    const { ok, d } = await post("/api/auth/register", { ...f, role });
    setBusy(false);
    if (!ok) return setErr(d.error || "Gagal mendaftar. Silakan coba lagi.");
    if (d.redirect) { 
      r.push(d.redirect); 
      r.refresh(); 
    } else {
      setMsg(d.message || "Pendaftaran berhasil!");
    }
  }

  if (msg) {
    return (
      <div className="card" style={{ textAlign: "center", padding: 32 }}>
        <span style={{ fontSize: 48 }}>🎉</span>
        <h1 style={{ marginTop: 12 }}>Pendaftaran Berhasil!</h1>
        <p className="muted" style={{ margin: "14px 0 24px" }}>{msg}</p>
        <Link className="btn" href="/login">Menuju Halaman Masuk</Link>
      </div>
    );
  }

  return (
    <>
      <form onSubmit={submit} autoComplete="off">
        <div className="eyebrow">Daftar Akun Baru</div>
        <h1 style={{ marginTop: 8 }}>Yuk, jadi bagian E-put Food!</h1>
        <p className="muted">Satu langkah lebih dekat ke santapan lezat favoritmu.</p>

        <label>Daftar sebagai</label>
        <div className="chips">
          {[["user", "Pelanggan (User)"], ["kurir", "Mitra Kurir"], ["resto", "Mitra Restoran"]].map(([k, l]) => (
            <button type="button" key={k} className={"chip" + (role === k ? " on" : "")} onClick={() => setRole(k)}>
              {l}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="reg-name">Nama Lengkap</label>
          <input 
            id="reg-name" 
            type="text" 
            placeholder="Masukkan nama lengkap anda" 
            value={f.name || ""} 
            onChange={(e) => set("name", e.target.value)} 
            autoComplete="new-name"
            required 
          />
        </div>

        <div className="g2">
          <div>
            <label htmlFor="reg-email">Alamat Email</label>
            <input 
              id="reg-email" 
              type="email" 
              placeholder="nama@email.com" 
              value={f.email || ""} 
              onChange={(e) => set("email", e.target.value)} 
              autoComplete="new-email"
              required 
            />
          </div>
          <div>
            <label htmlFor="reg-phone">Nomor WhatsApp / HP</label>
            <input 
              id="reg-phone" 
              type="tel" 
              placeholder="Contoh: 08123456789" 
              value={f.phone || ""} 
              onChange={(e) => set("phone", e.target.value)} 
              autoComplete="new-phone"
              required 
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-pw">Kata Sandi</label>
          <div className="pw-wrap">
            <input 
              id="reg-pw" 
              type={showPassword ? "text" : "password"} 
              placeholder="Minimal 8 karakter" 
              value={f.password || ""} 
              onChange={(e) => set("password", e.target.value)} 
              autoComplete="new-password"
              required 
              minLength={8}
            />
            <button 
              type="button" 
              className="pw-toggle" 
              onClick={() => setShowPassword(!showPassword)}
              title={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
            >
              <EyeIcon open={showPassword} />
            </button>
          </div>
          <small className="muted">Kombinasikan huruf, angka, atau simbol agar lebih aman.</small>
        </div>

        <div>
          <label htmlFor="reg-confirm">Konfirmasi Kata Sandi</label>
          <div className="pw-wrap">
            <input 
              id="reg-confirm" 
              type={showConfirm ? "text" : "password"} 
              placeholder="Ulangi kata sandi anda" 
              value={f.confirm || ""} 
              onChange={(e) => set("confirm", e.target.value)} 
              autoComplete="new-password"
              required 
            />
            <button 
              type="button" 
              className="pw-toggle" 
              onClick={() => setShowConfirm(!showConfirm)}
              title={showConfirm ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
            >
              <EyeIcon open={showConfirm} />
            </button>
          </div>
        </div>

        {role === "kurir" && (
          <div className="stack" style={{ gap: 12, marginTop: 10 }}>
            <div className="g2">
              <div>
                <label>Jenis Kendaraan</label>
                <input placeholder="Contoh: Honda Vario" value={f.vehicle || ""} onChange={(e) => set("vehicle", e.target.value)} required />
              </div>
              <div>
                <label>Plat Nomor Kendaraan</label>
                <input placeholder="Contoh: D 1234 AB" value={f.plate || ""} onChange={(e) => set("plate", e.target.value)} required />
              </div>
            </div>
            <div className="g3">
              <div>
                <label>Nomor KTP</label>
                <input placeholder="16 digit NIK" value={f.ktp || ""} onChange={(e) => set("ktp", e.target.value)} required />
              </div>
              <div>
                <label>Nomor SIM C</label>
                <input placeholder="Nomor SIM C aktif" value={f.sim || ""} onChange={(e) => set("sim", e.target.value)} required />
              </div>
              <div>
                <label>Nomor STNK</label>
                <input placeholder="Nomor STNK sesuai plat" value={f.stnk || ""} onChange={(e) => set("stnk", e.target.value)} required />
              </div>
            </div>
          </div>
        )}

        {role === "resto" && (
          <div className="stack" style={{ gap: 12, marginTop: 10 }}>
            <div>
              <label>Nama Restoran / Rumah Makan</label>
              <input placeholder="Contoh: Warung Barokah" value={f.resto_name || ""} onChange={(e) => set("resto_name", e.target.value)} required />
            </div>
            <div>
              <label>Alamat Lengkap Restoran</label>
              <input placeholder="Contoh: Jl. Riau No. 42, Bandung" value={f.address || ""} onChange={(e) => set("address", e.target.value)} required />
            </div>
            <div>
              <label>Kategori Masakan</label>
              <select value={f.category} onChange={(e) => set("category", e.target.value)}>
                <option>Masakan rumahan</option>
                <option>Soto</option>
                <option>Nasi goreng</option>
                <option>Mie & bakso</option>
                <option>Camilan</option>
                <option>Minuman</option>
              </select>
            </div>
            <div className="g2">
              <div>
                <label>Nomor KTP Pemilik</label>
                <input placeholder="NIK KTP pemilik" value={f.ktp || ""} onChange={(e) => set("ktp", e.target.value)} required />
              </div>
              <div>
                <label>NIB / Izin Usaha (Opsional)</label>
                <input placeholder="Nomor NIB atau izin resto" value={f.nib || ""} onChange={(e) => set("nib", e.target.value)} />
              </div>
            </div>
          </div>
        )}

        <div style={{ marginTop: 16 }}>
          <label style={{ fontWeight: 400, display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer" }}>
            <input 
              type="checkbox" 
              style={{ width: "auto", marginTop: 3 }} 
              checked={!!f.agree} 
              onChange={(e) => set("agree", e.target.checked)} 
              required
            />
            <span>
              Saya telah membaca dan menyetujui{" "}
              <button 
                type="button" 
                className="link" 
                onClick={() => setShowTermsModal(true)}
                style={{ verticalAlign: "baseline" }}
              >
                Syarat & Ketentuan
              </button>{" "}
              serta{" "}
              <Link href="/kebijakan-privasi" className="link" target="_blank">
                Kebijakan Privasi
              </Link>{" "}
              E-put Food.
            </span>
          </label>
        </div>

        <div className="mt">
          <button className="btn full" disabled={busy}>
            {busy ? "Mendaftarkan..." : `Buat Akun ${role === "user" ? "User" : role === "kurir" ? "Mitra Kurir" : "Mitra Restoran"}`}
          </button>
        </div>

        {err && <small className="err">{err}</small>}

        {role !== "user" && (
          <div className="note">
            Akun {role === "kurir" ? "Mitra Kurir" : "Mitra Restoran"} akan diverifikasi admin E-put Food dalam 1x24 jam sebelum dapat aktif menerima pesanan.
          </div>
        )}

        <p className="mt muted" style={{ textAlign: "center", marginTop: 20 }}>
          Sudah memiliki akun? <Link href="/login" className="or">Masuk ke akun</Link>
        </p>
      </form>

      {/* Modal Syarat & Ketentuan */}
      {showTermsModal && (
        <div className="modal-overlay" onClick={() => setShowTermsModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="row" style={{ marginBottom: 16 }}>
              <h2 className="grow">Syarat & Ketentuan E-put Food</h2>
              <button type="button" className="btn sm ghost" onClick={() => setShowTermsModal(false)}>✕</button>
            </div>
            <div style={{ fontSize: 13, lineHeight: 1.6, color: "var(--ink)", maxHeight: 380, overflowY: "auto", paddingRight: 8 }}>
              <p><b>1. Ketentuan Umum</b><br />E-put Food adalah platform penghubung antara pelanggan, mitra kuliner, dan kurir lokal. Dengan mendaftar, Anda menyatakan data yang diisi adalah benar dan valid.</p>
              <p><b>2. Akun & Keamanan</b><br />Setiap pengguna bertanggung jawab penuh atas kerahasiaan kata sandi akun masing-masing. Dilarang memindahtangankan akun tanpa izin tertulis dari E-put Food.</p>
              <p><b>3. Pemesanan & Pembayaran</b><br />Pesanan yang telah dibayar akan diteruskan ke mitra restoran untuk disiapkan. Pembayaran dilakukan secara resmi melalui QRIS, Transfer Bank, E-Wallet, atau Tunai (COD).</p>
              <p><b>4. Mitra Restoran & Kurir</b><br />Mitra restoran wajib menjaga kebersihan, kualitas rasa, dan ketepatan menu. Mitra kurir berkewajiban mengantar pesanan dengan hati-hati dan tepat waktu.</p>
              <p><b>5. Pembatalan & Komplain</b><br />Komplain atas pesanan rusak atau keliru dapat diajukan dalam waktu maksimal 2 jam setelah pesanan tiba dan akan ditinjau secara adil oleh Admin E-put Food.</p>
            </div>
            <div className="mt row" style={{ justifyContent: "flex-end", marginTop: 20 }}>
              <button 
                type="button" 
                className="btn" 
                onClick={() => {
                  set("agree", true);
                  setShowTermsModal(false);
                }}
              >
                Saya Mengerti & Setuju
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
