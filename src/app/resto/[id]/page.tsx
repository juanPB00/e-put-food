import Link from "next/link";
import { notFound } from "next/navigation";
import RestoMenu from "@/components/RestoMenu";
import Shell from "@/components/Shell";
import FoodImage from "@/components/FoodImage";
import { requireRole } from "@/lib/auth";
import { q, q1 } from "@/lib/db";

export default async function RestoPage({ params }: { params: { id: string } }) {
  const s = await requireRole("user");
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();

  const r = await q1(
    `SELECT r.*, 
       (SELECT round(avg(rt.food)::numeric,1)::float FROM ratings rt JOIN orders o ON o.id=rt.order_id WHERE o.resto_id=r.id) AS rating,
       (SELECT count(*)::int FROM ratings rt JOIN orders o ON o.id=rt.order_id WHERE o.resto_id=r.id) AS reviews
     FROM restaurants r 
     JOIN users u ON u.id=r.owner_id AND u.status='approved' 
     WHERE r.id=$1`, 
    [id]
  );
  if (!r) notFound();

  const [products, me] = await Promise.all([
    q("SELECT id,name,category,price,description,emoji,image FROM products WHERE resto_id=$1 AND available ORDER BY id", [id]),
    q1("SELECT details->>'address' AS address FROM users WHERE id=$1", [s.id]),
  ]);

  return (
    <Shell s={s} at="/beranda">
      <div className="stack" style={{ gap: 20 }}>
        <small>
          <Link href="/beranda" className="link" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            ← Kembali ke daftar mitra restoran
          </Link>
        </small>

        <section className="card" style={{ padding: 24, display: "flex", gap: 24, alignItems: "center" }}>
          <div style={{ width: 140, height: 110, borderRadius: 12, overflow: "hidden", flexShrink: 0 }}>
            <FoodImage 
              src={r.image || "/images/resto/warung-mba-taza.jpg"} 
              alt={r.name} 
              fallbackEmoji={r.emoji} 
              className="resto-img" 
              style={{ width: "100%", height: "100%", objectFit: "cover", margin: 0 }} 
            />
          </div>
          <div className="grow">
            <div className="row wrap2" style={{ gap: 8, marginBottom: 6 }}>
              {r.is_open === false ? (
                <span className="badge r">Tutup Sementara</span>
              ) : (
                <span className="badge g">● {r.morning_status || "Buka"} • {r.open_hours || "09.00–21.00 WIB"}</span>
              )}
              {r.promo && <span className="badge">{r.promo}</span>}
            </div>
            <h1 style={{ margin: "2px 0 4px", fontSize: 26 }}>{r.name}</h1>
            <p className="muted" style={{ margin: "2px 0 6px" }}>
              {r.category} • {r.address || "Bandung"}
            </p>
            <small style={{ fontWeight: 600 }}>
              ★ {r.rating ?? "5.0"} {r.reviews ? `(${r.reviews} ulasan pelanggan)` : "(Mitra Tepercaya)"} • Estimasi antar 20–30 mnt
            </small>
          </div>
        </section>

        {r.is_open === false && (
          <div className="card or" style={{ padding: "14px 20px" }}>
            ⚠️ <b>Mitra restoran sedang tutup saat ini.</b> Anda masih dapat melihat daftar menu, namun pemesanan baru dapat dilakukan saat restoran dibuka kembali.
          </div>
        )}

        <RestoMenu 
          restoId={r.id} 
          restoName={r.name} 
          products={products} 
          address={me?.address || ""} 
          isOpen={r.is_open !== false}
        />
      </div>
    </Shell>
  );
}
