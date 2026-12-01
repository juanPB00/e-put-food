import Link from "next/link";
import Shell from "@/components/Shell";
import FoodImage from "@/components/FoodImage";
import { requireRole } from "@/lib/auth";
import { q, q1 } from "@/lib/db";
import { STATUS, rp } from "@/lib/util";

export default async function Beranda({ searchParams }: { searchParams: { q?: string; c?: string } }) {
  const s = await requireRole("user");
  const term = (searchParams.q || "").trim(), cat = searchParams.c || "";
  const rate = `(SELECT round(avg(rt.food)::numeric,1)::float FROM ratings rt JOIN orders o ON o.id=rt.order_id WHERE o.resto_id=r.id)`;
  
  const [restos, cats, products, active] = await Promise.all([
    q(`SELECT r.*, ${rate} AS rating FROM restaurants r JOIN users u ON u.id=r.owner_id AND u.status='approved'
       WHERE ($1='' OR r.name ILIKE '%'||$1||'%' OR EXISTS(SELECT 1 FROM products p WHERE p.resto_id=r.id AND p.available AND p.name ILIKE '%'||$1||'%'))
       AND ($2='' OR r.category=$2) ORDER BY r.id`, [term, cat]),
    q("SELECT DISTINCT r.category FROM restaurants r JOIN users u ON u.id=r.owner_id AND u.status='approved' ORDER BY 1"),
    term ? q(`SELECT p.*, r.name AS resto FROM products p JOIN restaurants r ON r.id=p.resto_id JOIN users u ON u.id=r.owner_id AND u.status='approved'
              WHERE p.available AND p.name ILIKE '%'||$1||'%' LIMIT 8`, [term]) : Promise.resolve([]),
    q1("SELECT o.id,o.code,o.status,r.name AS resto FROM orders o JOIN restaurants r ON r.id=o.resto_id WHERE o.user_id=$1 AND o.status NOT IN ('done','rejected') ORDER BY o.id DESC LIMIT 1", [s.id]),
  ]);

  const first = s.name.split(" ")[0];

  return (
    <Shell s={s} at="/beranda">
      <div className="stack" style={{ gap: 24 }}>
        {/* Hero Section */}
        <section className="hello" style={{ position: "relative", overflow: "hidden" }}>
          <div style={{ maxWidth: 640 }}>
            <span className="badge g">Dapur Kuliner Terbaik di Bandung</span>
            <h1 style={{ marginTop: 12, fontSize: 32 }}>
              Halo, {first}.<br />Mau makan enak apa hari ini?
            </h1>
            <p className="muted" style={{ fontSize: 14 }}>
              Dari dapur mitra restoran tetangga ke meja makanmu. Pesan mudah, cepat, dan hangat sampai tujuan.
            </p>
            <div className="row wrap2" style={{ marginTop: 16 }}>
              <span className="badge" style={{ padding: "6px 14px", fontSize: 13 }}>
                🎁 Kode promo: <b>HANGAT10</b> (Hemat Rp10.000)
              </span>
            </div>
          </div>
          <div style={{ width: 220, height: 160, flexShrink: 0, borderRadius: 16, overflow: "hidden", boxShadow: "0 8px 24px rgba(21,64,58,0.2)" }}>
            <img 
              src="/images/hero/hero-food.jpg" 
              alt="E-put Food Spesial" 
              style={{ width: "100%", height: "100%", objectFit: "cover" }} 
            />
          </div>
        </section>

        {/* Search Bar */}
        <form className="row" method="GET" action="/beranda">
          <input 
            name="q" 
            defaultValue={term} 
            placeholder="Cari nasi ayam, soto, mie ayam, camilan, atau nama resto…" 
            style={{ fontSize: 14, padding: "12px 18px" }}
          />
          {cat && <input type="hidden" name="c" value={cat} />}
          <button className="btn" style={{ padding: "12px 24px" }}>Cari</button>
        </form>

        {/* Kategori Chips */}
        <div className="chips" style={{ margin: 0 }}>
          <Link className={"chip" + (!cat ? " on" : "")} href={term ? `/beranda?q=${encodeURIComponent(term)}` : "/beranda"}>
            Semua Menu
          </Link>
          {cats.map((c) => (
            <Link 
              key={c.category} 
              className={"chip" + (cat === c.category ? " on" : "")} 
              href={`/beranda?c=${encodeURIComponent(c.category)}${term ? `&q=${encodeURIComponent(term)}` : ""}`}
            >
              {c.category}
            </Link>
          ))}
        </div>

        {/* Produk Pencarian */}
        {products.length > 0 && (
          <div>
            <h2>Menu yang cocok dengan “{term}”</h2>
            <div className="g4" style={{ marginTop: 12 }}>
              {products.map((p) => (
                <Link key={p.id} href={`/resto/${p.resto_id}`} className="card" style={{ transition: "transform .15s" }}>
                  <div className="row">
                    <FoodImage src={p.image} alt={p.name} fallbackEmoji={p.emoji} className="food-img sm" />
                    <div>
                      <b>{p.name}</b>
                      <br />
                      <small className="muted">{p.resto}</small>
                      <br />
                      <b style={{ color: "var(--or)" }}>{rp(p.price)}</b>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Daftar Mitra Restoran */}
        <div>
          <div className="row" style={{ marginBottom: 14 }}>
            <h2 className="grow">{term ? `Mitra Restoran untuk “${term}”` : "Pilihan Mitra Restoran Terpopuler"}</h2>
            <small className="muted">{restos.length} mitra siap melayani</small>
          </div>

          {restos.length === 0 ? (
            <div className="empty card">
              <span style={{ fontSize: 36, display: "block", marginBottom: 8 }}>🔍</span>
              Belum ada mitra restoran atau menu yang cocok dengan pencarian Anda. Coba kata kunci lainnya.
            </div>
          ) : (
            <div className="g4">
              {restos.map((r) => (
                <div key={r.id} className="card" style={{ display: "flex", flexDirection: "column" }}>
                  <div style={{ position: "relative" }}>
                    <FoodImage 
                      src={r.image || "/images/resto/warung-mba-taza.jpg"} 
                      alt={r.name} 
                      fallbackEmoji={r.emoji} 
                      className="resto-img" 
                    />
                    {r.is_open === false ? (
                      <span className="badge r" style={{ position: "absolute", top: 8, right: 8 }}>
                        Tutup Sementara
                      </span>
                    ) : r.morning_status ? (
                      <span className="badge g" style={{ position: "absolute", top: 8, right: 8 }}>
                        {r.morning_status}
                      </span>
                    ) : null}
                  </div>

                  <div className="row" style={{ marginTop: 6, marginBottom: 4 }}>
                    {r.promo && <span className="badge" style={{ fontSize: 11 }}>{r.promo}</span>}
                    <span className="grow" />
                    <small style={{ fontWeight: 700, color: "var(--dark)" }}>
                      {r.rating ? `★ ${r.rating}` : "★ 5.0"}
                    </small>
                  </div>

                  <h3 style={{ marginTop: 4 }}>{r.name}</h3>
                  <small className="muted">{r.category} • {r.open_hours || "09.00–21.00 WIB"}</small>
                  
                  <p style={{ marginTop: 6, marginBottom: 14 }}>
                    <small>{r.address || "Bandung"} • Ongkir Rp10.000</small>
                  </p>

                  <div style={{ marginTop: "auto" }}>
                    <Link 
                      href={`/resto/${r.id}`} 
                      className={`btn full ${r.is_open === false ? "ghost" : ""}`}
                    >
                      {r.is_open === false ? "Lihat Menu (Tutup)" : "Buka Menu & Pesan"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
