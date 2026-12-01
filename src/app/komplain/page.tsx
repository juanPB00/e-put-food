import Link from "next/link";
import Shell from "@/components/Shell";
import { requireRole } from "@/lib/auth";
import { q } from "@/lib/db";
import { jam, rp, tgl } from "@/lib/util";

export default async function KomplainPage() {
  const s = await requireRole("user");

  const [complaints, completedOrders] = await Promise.all([
    q(`SELECT c.*, o.code, o.total, r.name AS resto_name 
       FROM complaints c 
       JOIN orders o ON o.id=c.order_id 
       JOIN restaurants r ON r.id=o.resto_id 
       WHERE c.user_id=$1 
       ORDER BY c.id DESC`, [s.id]),

    q(`SELECT o.id, o.code, o.created_at, o.total, r.name AS resto_name
       FROM orders o
       JOIN restaurants r ON r.id=o.resto_id
       WHERE o.user_id=$1 AND o.status='done'
       ORDER BY o.id DESC LIMIT 5`, [s.id]),
  ]);

  return (
    <Shell s={s} at="/komplain">
      <div className="stack" style={{ gap: 24 }}>
        <div>
          <div className="eyebrow">Pusat Bantuan & Komplain</div>
          <h1 style={{ marginTop: 4 }}>Bantuan & Penanganan Masalah Pesanan</h1>
          <p className="muted">Kami siap membantu menyelesaikan kendala hidangan, keterlambatan, atau pengembalian dana transaksi Anda.</p>
        </div>

        <div className="g2">
          {/* Riwayat Komplain */}
          <div className="card">
            <div className="row" style={{ marginBottom: 14 }}>
              <h2 className="grow">Riwayat Pengajuan Komplain</h2>
              <span className="badge or">{complaints.length} diajukan</span>
            </div>

            {complaints.length === 0 ? (
              <div className="empty">
                <span style={{ fontSize: 32, display: "block", marginBottom: 6 }}>🛡️</span>
                Anda belum pernah mengajukan komplain pesanan.
              </div>
            ) : (
              <div className="stack" style={{ gap: 14 }}>
                {complaints.map((c) => (
                  <div key={c.id} style={{ borderBottom: "1px solid var(--line)", paddingBottom: 14 }}>
                    <div className="row">
                      <span className={"badge" + (c.status === "open" ? "" : c.status === "refunded" ? " g" : " r")}>
                        {c.status === "open" ? "Sedang Ditinjau Admin" : c.status === "refunded" ? "Refund Disetujui ✓" : "Klaim Ditolak"}
                      </span>
                      <span className="grow" />
                      <small className="muted">{tgl(c.created_at)}</small>
                    </div>

                    <h3 style={{ marginTop: 6 }}>{c.title}</h3>
                    <small className="muted">{c.resto_name} • Pesanan #{c.code} • {rp(c.total)}</small>
                    {c.body && <p className="muted" style={{ marginTop: 6, fontStyle: "italic" }}>“{c.body}”</p>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ajukan Komplain dari Pesanan Terakhir */}
          <div className="card">
            <h2>Pilih Pesanan untuk Dikomplain</h2>
            <p className="muted">Klik pesanan yang ingin Anda laporkan untuk membuka formulir komplain:</p>

            {completedOrders.length === 0 ? (
              <div className="empty">
                Belum ada pesanan selesai yang dapat diajukan komplain.
              </div>
            ) : (
              <div className="stack" style={{ gap: 10, marginTop: 12 }}>
                {completedOrders.map((o) => (
                  <Link 
                    key={o.id} 
                    href={`/pesanan/${o.id}`} 
                    className="card teal" 
                    style={{ padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}
                  >
                    <div>
                      <b>#{o.code}</b> • {o.resto_name}
                      <small className="muted" style={{ display: "block" }}>{tgl(o.created_at)} • {rp(o.total)}</small>
                    </div>
                    <span className="btn sm ghost">Buka Form Komplain →</span>
                  </Link>
                ))}
              </div>
            )}

            <div className="note" style={{ marginTop: 18 }}>
              💡 Tim Admin E-put Food merespons laporan komplain dalam waktu 1x24 jam kerja.
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
