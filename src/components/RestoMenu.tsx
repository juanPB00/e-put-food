"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import FoodImage from "./FoodImage";
import { FEES, rp } from "@/lib/util";

type P = { 
  id: number; 
  name: string; 
  category: string; 
  price: number; 
  description: string | null; 
  emoji: string;
  image?: string | null;
};

const PAYMENT_METHODS = [
  { id: "QRIS", label: "QRIS Dinamis", sub: "Scan via GoPay, OVO, Dana, BCA, dll.", icon: "📱" },
  { id: "Transfer BCA", label: "BCA Virtual Account", sub: "Verifikasi otomatis 24 jam", icon: "🏦" },
  { id: "Transfer Mandiri", label: "Mandiri Virtual Account", sub: "Verifikasi instan", icon: "💳" },
  { id: "COD", label: "Tunai di Tempat (COD)", sub: "Bayar langsung ke kurir saat makanan tiba", icon: "💵" },
];

export default function RestoMenu({ 
  restoId, 
  restoName, 
  products, 
  address,
  isOpen = true
}: { 
  restoId: number; 
  restoName: string; 
  products: P[]; 
  address: string;
  isOpen?: boolean;
}) {
  const r = useRouter();
  const [qty, setQty] = useState<Record<number, number>>({});
  const [cat, setCat] = useState("Semua");
  const [query, setQuery] = useState("");
  const [voucher, setVoucher] = useState("");
  const [applied, setApplied] = useState(false);
  const [note, setNote] = useState("");
  const [addr, setAddr] = useState(address);
  const [payment, setPayment] = useState("QRIS");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);

  const cats = ["Semua", ...Array.from(new Set(products.map((p) => p.category)))];
  const shown = products.filter((p) => 
    (cat === "Semua" || p.category === cat) && 
    p.name.toLowerCase().includes(query.toLowerCase())
  );
  
  const lines = products.filter((p) => (qty[p.id] || 0) > 0);
  const subtotal = lines.reduce((a, p) => a + p.price * qty[p.id], 0);
  const disc = applied ? Math.min(FEES.voucher[voucher.toUpperCase()] || 0, subtotal) : 0;
  const total = subtotal + (lines.length ? FEES.shipping + FEES.service : 0) - disc;

  const add = (id: number, d: number) => {
    setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] || 0) + d) }));
  };

  async function handleOrderSubmit() {
    if (!addr.trim()) {
      return setErr("Mohon isi alamat pengantaran lengkap.");
    }
    setBusy(true); 
    setErr("");

    const res = await fetch("/api/orders", { 
      method: "POST", 
      headers: { "Content-Type": "application/json" }, 
      body: JSON.stringify({ 
        restoId, 
        items: lines.map((p) => ({ id: p.id, qty: qty[p.id] })), 
        note, 
        address: addr, 
        voucher: applied ? voucher : "",
        payment
      }) 
    });

    const d = await res.json(); 
    setBusy(false);

    if (res.ok) {
      r.push(d.redirect);
    } else {
      setErr(d.error || "Gagal membuat pesanan.");
      setShowPayModal(false);
    }
  }

  return (
    <div className="split">
      {/* Kolom Menu Makanan */}
      <div>
        <input 
          placeholder={`Cari menu di ${restoName}…`} 
          value={query} 
          onChange={(e) => setQuery(e.target.value)} 
          style={{ padding: "12px 16px" }}
        />
        
        <div className="chips">
          {cats.map((c) => (
            <button 
              key={c} 
              type="button"
              className={"chip" + (c === cat ? " on" : "")} 
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="row" style={{ marginTop: 12, marginBottom: 12 }}>
          <h2 className="grow">Daftar Menu Hidangan</h2>
          <small className="muted">{shown.length} pilihan menu</small>
        </div>

        <div className="g2">
          {shown.map((p) => (
            <div 
              key={p.id} 
              className="card" 
              style={{
                display: "flex", 
                flexDirection: "column",
                borderColor: (qty[p.id] || 0) > 0 ? "var(--or)" : "var(--line)",
                boxShadow: (qty[p.id] || 0) > 0 ? "0 4px 12px rgba(196,102,58,0.12)" : "none"
              }}
            >
              <FoodImage 
                src={p.image} 
                alt={p.name} 
                fallbackEmoji={p.emoji} 
                className="food-img" 
              />
              <span className="badge" style={{ alignSelf: "flex-start", fontSize: 11, marginBottom: 4 }}>
                {p.category}
              </span>
              <h3 style={{ fontSize: 16 }}>{p.name}</h3>
              <small className="muted" style={{ minHeight: 32, margin: "4px 0" }}>
                {p.description || "Hidangan istimewa disiapkan fresh sesuai pesanan."}
              </small>

              <div className="row mt" style={{ marginTop: "auto", paddingTop: 8 }}>
                <b className="grow" style={{ fontSize: 16, color: "var(--dark)" }}>{rp(p.price)}</b>
                {(qty[p.id] || 0) > 0 ? (
                  <span className="row" style={{ gap: 6 }}>
                    <button 
                      type="button"
                      className="btn sm ghost" 
                      onClick={() => add(p.id, -1)} 
                      aria-label="Kurangi"
                    >
                      −
                    </button>
                    <b style={{ minWidth: 20, textAlign: "center" }}>{qty[p.id]}</b>
                    <button 
                      type="button"
                      className="btn sm" 
                      onClick={() => add(p.id, 1)} 
                      aria-label="Tambah"
                    >
                      +
                    </button>
                  </span>
                ) : (
                  <button 
                    type="button"
                    className="btn sm ghost" 
                    onClick={() => add(p.id, 1)}
                    disabled={!isOpen}
                  >
                    + Tambah
                  </button>
                )}
              </div>
            </div>
          ))}

          {!shown.length && (
            <div className="empty card" style={{ gridColumn: "1 / -1" }}>
              Tidak ada menu hidangan yang sesuai dengan pencarian Anda.
            </div>
          )}
        </div>
      </div>

      {/* Kolom Keranjang Pesanan */}
      <aside className="card" style={{ position: "sticky", top: 80 }}>
        <div className="row">
          <h2 className="grow">Keranjang Pesanan</h2>
          <span className="badge or" style={{ fontWeight: 700 }}>
            {lines.reduce((a, p) => a + (qty[p.id] || 0), 0)} item
          </span>
        </div>

        {!lines.length ? (
          <div className="empty" style={{ padding: "40px 10px" }}>
            <span style={{ fontSize: 36, display: "block", marginBottom: 8 }}>🛒</span>
            Keranjang belanja masih kosong.<br />Pilih menu lezat di sebelah kiri.
          </div>
        ) : (
          <>
            <div className="sum" style={{ borderBottom: "1px solid var(--line)", paddingBottom: 10 }}>
              {lines.map((p) => (
                <div key={p.id}>
                  <span><b>{qty[p.id]}×</b> {p.name}</span>
                  <b>{rp(p.price * qty[p.id])}</b>
                </div>
              ))}
            </div>

            <label htmlFor="order-note">Catatan Khusus untuk Dapur</label>
            <input 
              id="order-note" 
              value={note} 
              onChange={(e) => setNote(e.target.value)} 
              placeholder="Contoh: Sambal dipisah, jangan pakai daun bawang" 
            />

            <label htmlFor="order-addr">Alamat Pengantaran Lengkap</label>
            <textarea 
              id="order-addr" 
              rows={2} 
              value={addr} 
              onChange={(e) => setAddr(e.target.value)} 
              placeholder="Jl. Cihapit No. 18, Bandung (Sertakan nomor rumah/patokan)" 
              required
            />

            <label>Metode Pembayaran</label>
            <div className="stack" style={{ gap: 8 }}>
              {PAYMENT_METHODS.map((pm) => (
                <div 
                  key={pm.id} 
                  className={`pay-option ${payment === pm.id ? "selected" : ""}`}
                  onClick={() => setPayment(pm.id)}
                >
                  <span style={{ fontSize: 20 }}>{pm.icon}</span>
                  <div className="grow">
                    <b style={{ fontSize: 13, display: "block" }}>{pm.label}</b>
                    <small className="muted">{pm.sub}</small>
                  </div>
                  {payment === pm.id && <span style={{ color: "var(--or)", fontWeight: 800 }}>✓</span>}
                </div>
              ))}
            </div>

            <label style={{ marginTop: 14 }}>Voucher Diskon</label>
            <div className="row">
              <input 
                value={voucher} 
                onChange={(e) => { setVoucher(e.target.value); setApplied(false); }} 
                placeholder="Masukkan kode HANGAT10" 
              />
              <button 
                type="button" 
                className="btn ghost sm" 
                onClick={() => setApplied(!!FEES.voucher[voucher.toUpperCase()])}
              >
                Terapkan
              </button>
            </div>
            {applied && <small className="ok">✓ Voucher HANGAT10 berhasil memotong Rp10.000!</small>}
            {voucher && !applied && <small className="muted">Gunakan kode kupon HANGAT10.</small>}

            <div className="sum mt">
              <div><span>Subtotal hidangan</span><span>{rp(subtotal)}</span></div>
              <div><span>Ongkos kirim kurir</span><span>{rp(FEES.shipping)}</span></div>
              <div><span>Biaya operasional & layanan</span><span>{rp(FEES.service)}</span></div>
              {disc > 0 && <div><span>Potongan voucher</span><span style={{ color: "var(--green)" }}>−{rp(disc)}</span></div>}
              <div className="tot">
                <span>Total Pembayaran</span>
                <span style={{ color: "var(--or)" }}>{rp(total)}</span>
              </div>
            </div>

            <div className="mt">
              <button 
                type="button" 
                className="btn full" 
                disabled={busy || !isOpen} 
                onClick={() => setShowPayModal(true)}
                style={{ padding: "14px 20px", fontSize: 15 }}
              >
                {!isOpen ? "Mitra Sedang Tutup" : `Lanjut Pembayaran (${rp(total)})`}
              </button>
            </div>

            <small className="muted" style={{ display: "block", textAlign: "center", marginTop: 8 }}>
              Pesanan langsung diteruskan ke mitra restoran setelah pembayaran dikonfirmasi.
            </small>

            {err && <small className="err">{err}</small>}
          </>
        )}
      </aside>

      {/* Modal Konfirmasi Pembayaran */}
      {showPayModal && (
        <div className="modal-overlay" onClick={() => setShowPayModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="row" style={{ marginBottom: 14 }}>
              <h2 className="grow">Konfirmasi & Pembayaran</h2>
              <button type="button" className="btn sm ghost" onClick={() => setShowPayModal(false)}>✕</button>
            </div>

            <div className="card or" style={{ marginBottom: 16 }}>
              <div className="row">
                <span style={{ fontSize: 28 }}>{PAYMENT_METHODS.find(m => m.id === payment)?.icon || "💳"}</span>
                <div>
                  <b>Metode: {payment}</b>
                  <small className="muted" style={{ display: "block" }}>
                    Total yang harus dibayar: <b style={{ color: "var(--or)", fontSize: 15 }}>{rp(total)}</b>
                  </small>
                </div>
              </div>
            </div>

            {payment === "QRIS" && (
              <div style={{ textAlign: "center", padding: "12px 0" }}>
                <p className="muted" style={{ fontSize: 12 }}>Scan kode QRIS E-put Food menggunakan aplikasi m-Banking atau E-Wallet apa pun</p>
                <div style={{ display: "inline-block", padding: 12, background: "#fff", border: "2px solid var(--line)", borderRadius: 14, margin: "10px 0" }}>
                  {/* Generated QR visual */}
                  <svg width="180" height="180" viewBox="0 0 100 100" fill="currentColor">
                    <path d="M0,0 h30 v30 h-30 z M5,5 v20 h20 v-20 z M10,10 h10 v10 h-10 z" />
                    <path d="M70,0 h30 v30 h-30 z M75,5 v20 h20 v-20 z M80,10 h10 v10 h-10 z" />
                    <path d="M0,70 h30 v30 h-30 z M5,75 v20 h20 v-20 z M10,80 h10 v10 h-10 z" />
                    <rect x="35" y="10" width="10" height="10" />
                    <rect x="50" y="5" width="15" height="10" />
                    <rect x="40" y="25" width="20" height="10" />
                    <rect x="35" y="40" width="30" height="20" />
                    <rect x="10" y="35" width="15" height="15" />
                    <rect x="75" y="35" width="20" height="15" />
                    <rect x="35" y="70" width="10" height="25" />
                    <rect x="50" y="75" width="20" height="10" />
                    <rect x="75" y="70" width="20" height="25" />
                  </svg>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "var(--dark)", marginTop: 4 }}>
                    NMID: ID102026EPUTFOOD01
                  </div>
                </div>
                <small className="muted" style={{ display: "block" }}>Batas waktu pembayaran: 15 menit</small>
              </div>
            )}

            {payment.startsWith("Transfer") && (
              <div className="card" style={{ padding: 16, background: "var(--teal2)", border: "1px solid var(--teal)" }}>
                <small className="muted">Nomor Rekening Virtual Account:</small>
                <div className="row" style={{ marginTop: 4, marginBottom: 8 }}>
                  <b style={{ fontSize: 18, letterSpacing: "0.05em", color: "var(--dark)" }}>
                    {payment.includes("BCA") ? "88012 0812 3456 7890" : "89012 0812 3456 7890"}
                  </b>
                  <button 
                    type="button" 
                    className="btn sm ghost" 
                    onClick={() => alert("Nomor Virtual Account disalin ke clipboard!")}
                  >
                    Salin
                  </button>
                </div>
                <small className="muted">Atas nama: <b>E-put Food Transaksi #{restoName}</b></small>
              </div>
            )}

            {payment === "COD" && (
              <div className="note" style={{ fontSize: 13, lineHeight: 1.5 }}>
                💵 Siapkan uang pas sebesar <b>{rp(total)}</b> untuk diserahkan langsung ke kurir E-put Food saat pesanan tiba di alamat Anda.
              </div>
            )}

            <div className="stack" style={{ gap: 10, marginTop: 20 }}>
              <button 
                type="button" 
                className="btn full" 
                disabled={busy} 
                onClick={handleOrderSubmit}
                style={{ padding: 12, fontSize: 15 }}
              >
                {busy ? "Memproses Transaksi..." : "Saya Sudah Bayar / Konfirmasi Pesanan"}
              </button>
              <button 
                type="button" 
                className="btn ghost full" 
                onClick={() => setShowPayModal(false)}
              >
                Ubah Pesanan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
