import Link from "next/link";
import Shell from "@/components/Shell";
import PrintButton from "@/components/PrintButton";
import { requireRole } from "@/lib/auth";
import { q, q1 } from "@/lib/db";
import { jam, rp, tgl } from "@/lib/util";

export default async function AdminLaporanPage({ searchParams }: { searchParams: { p?: string } }) {
  const s = await requireRole("admin");
  const period = searchParams.p || "7d";

  let filterClause = "1=1";
  if (period === "today") {
    filterClause = "(o.created_at AT TIME ZONE 'Asia/Jakarta')::date = (now() AT TIME ZONE 'Asia/Jakarta')::date";
  } else if (period === "7d") {
    filterClause = "o.created_at >= (now() - interval '7 days')";
  } else if (period === "30d") {
    filterClause = "o.created_at >= (now() - interval '30 days')";
  }

  const [platformStats, restoBreakdown, txList] = await Promise.all([
    q1(`SELECT 
          COALESCE(sum(total) FILTER (WHERE status='done'), 0)::int AS gmv,
          COALESCE(sum(service_fee) FILTER (WHERE status='done'), 0)::int AS platform_revenue,
          COALESCE(sum(shipping) FILTER (WHERE status='done'), 0)::int AS courier_payout,
          COALESCE(sum(subtotal) FILTER (WHERE status='done'), 0)::int AS resto_payout,
          count(*) FILTER (WHERE status='done')::int AS completed_orders,
          count(*) FILTER (WHERE status='rejected')::int AS rejected_orders,
          count(*)::int AS total_orders
        FROM orders o 
        WHERE ${filterClause}`),

    q(`SELECT r.id, r.name, count(o.id)::int AS order_count,
              COALESCE(sum(o.subtotal) FILTER (WHERE o.status='done'), 0)::int AS resto_revenue
       FROM restaurants r
       LEFT JOIN orders o ON o.resto_id=r.id AND ${filterClause}
       GROUP BY r.id, r.name
       ORDER BY resto_revenue DESC`),

    q(`SELECT o.id, o.code, o.created_at, o.total, o.service_fee, o.shipping, o.payment, o.status,
              u.name AS user_name, r.name AS resto_name, k.name AS kurir_name
       FROM orders o
       JOIN users u ON u.id=o.user_id
       JOIN restaurants r ON r.id=o.resto_id
       LEFT JOIN users k ON k.id=o.kurir_id
       WHERE ${filterClause}
       ORDER BY o.id DESC LIMIT 50`),
  ]);

  return (
    <Shell s={s} at="/admin/laporan">
      <div className="stack" style={{ gap: 24 }}>
        <div className="row wrap2" style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div className="eyebrow">Laporan Finansial & Operasional Platform</div>
            <h1 style={{ marginTop: 4 }}>Laporan Transaksi E-put Food</h1>
            <p className="muted">Ringkasan arus kas GMV, bagi hasil mitra restoran, pendapatan ongkir kurir, dan biaya layanan.</p>
          </div>

          <PrintButton />
        </div>

        {/* Filter Periode */}
        <div className="chips" style={{ margin: 0 }}>
          <Link className={"chip" + (period === "today" ? " on" : "")} href="/admin/laporan?p=today">Hari Ini</Link>
          <Link className={"chip" + (period === "7d" ? " on" : "")} href="/admin/laporan?p=7d">7 Hari Terakhir</Link>
          <Link className={"chip" + (period === "30d" ? " on" : "")} href="/admin/laporan?p=30d">30 Hari Terakhir</Link>
          <Link className={"chip" + (period === "all" ? " on" : "")} href="/admin/laporan?p=all">Semua Riwayat</Link>
        </div>

        {/* Ringkasan Finansial */}
        <div className="g4">
          <div className="card stat" style={{ borderTop: "4px solid var(--dark)" }}>
            <small className="muted">Total Nilai Transaksi (GMV)</small>
            <b>{rp(platformStats.gmv)}</b>
            <small className="muted">{platformStats.completed_orders} pesanan selesai</small>
          </div>

          <div className="card stat" style={{ borderTop: "4px solid var(--or)" }}>
            <small className="muted">Pendapatan Platform (Fee)</small>
            <b style={{ color: "var(--or)" }}>{rp(platformStats.platform_revenue)}</b>
            <small className="muted">Biaya layanan sistem E-put</small>
          </div>

          <div className="card stat" style={{ borderTop: "4px solid var(--green)" }}>
            <small className="muted">Penyaluran ke Mitra Resto</small>
            <b style={{ color: "var(--green)" }}>{rp(platformStats.resto_payout)}</b>
            <small className="muted">Subtotal hidangan makanan</small>
          </div>

          <div className="card stat" style={{ borderTop: "4px solid #3b82f6" }}>
            <small className="muted">Penyaluran ke Mitra Kurir</small>
            <b style={{ color: "#2563eb" }}>{rp(platformStats.courier_payout)}</b>
            <small className="muted">Total ongkos kirim disalurkan</small>
          </div>
        </div>

        {/* Performa Mitra Restoran */}
        <div className="card">
          <div className="row" style={{ marginBottom: 14 }}>
            <h2 className="grow">Kontribusi Penjualan per Mitra Restoran</h2>
            <small className="muted">{restoBreakdown.length} mitra terdaftar</small>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>Nama Mitra Restoran</th>
                  <th>Pesanan Masuk</th>
                  <th>Total Omset Hidangan</th>
                  <th>Rata-rata per Pesanan</th>
                </tr>
              </thead>
              <tbody>
                {restoBreakdown.map((rb) => (
                  <tr key={rb.id}>
                    <td><b>{rb.name}</b></td>
                    <td>{rb.order_count} pesanan</td>
                    <td><b style={{ color: "var(--dark)" }}>{rp(rb.resto_revenue)}</b></td>
                    <td>{rb.order_count > 0 ? rp(Math.round(rb.resto_revenue / rb.order_count)) : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tabel Lengkap Transaksi Platform */}
        <div className="card">
          <div className="row" style={{ marginBottom: 14 }}>
            <h2 className="grow">Audit Rincian Transaksi Platform</h2>
            <small className="muted">{txList.length} transaksi ditampilkan</small>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>Kode Order</th>
                  <th>Waktu</th>
                  <th>Pelanggan</th>
                  <th>Mitra Restoran</th>
                  <th>Mitra Kurir</th>
                  <th>Metode</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {txList.map((t) => (
                  <tr key={t.id}>
                    <td className="b">#{t.code}</td>
                    <td>
                      {tgl(t.created_at)}<br />
                      <small className="muted">{jam(t.created_at)} WIB</small>
                    </td>
                    <td>{t.user_name}</td>
                    <td><b>{t.resto_name}</b></td>
                    <td>{t.kurir_name ? t.kurir_name : <small className="muted">Belum ada</small>}</td>
                    <td><span className="badge">{t.payment}</span></td>
                    <td><b>{rp(t.total)}</b></td>
                    <td>
                      <span className={"badge" + (t.status === "done" ? " g" : t.status === "rejected" ? " r" : " or")}>
                        {t.status === "done" ? "Selesai" : t.status === "rejected" ? "Ditolak" : t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Shell>
  );
}
