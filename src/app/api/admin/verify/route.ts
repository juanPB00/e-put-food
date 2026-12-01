import { NextResponse } from "next/server";
import { q, q1 } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== "admin") return NextResponse.json({ error: "Khusus admin." }, { status: 403 });
  const { id, decision, note } = await req.json();

  if (decision === "delete") {
    const targetId = Number(id);
    const u = await q1("SELECT * FROM users WHERE id=$1 AND role IN ('resto','kurir')", [targetId]);
    if (!u) return NextResponse.json({ error: "Akun mitra tidak ditemukan." }, { status: 404 });

    // Handle foreign key references safely
    if (u.role === "kurir") {
      await q("UPDATE orders SET kurir_id=NULL WHERE kurir_id=$1", [targetId]);
    } else if (u.role === "resto") {
      const rest = await q1("SELECT id FROM restaurants WHERE owner_id=$1", [targetId]);
      if (rest) {
        await q("DELETE FROM orders WHERE resto_id=$1", [rest.id]);
        await q("DELETE FROM restaurants WHERE id=$1", [rest.id]);
      }
    }

    await q("DELETE FROM users WHERE id=$1", [targetId]);
    return NextResponse.json({ ok: true, message: "Akun mitra berhasil dihapus." });
  }

  if (!["approved", "revision", "rejected"].includes(decision)) {
    return NextResponse.json({ error: "Keputusan tidak valid." }, { status: 400 });
  }

  if (decision !== "approved" && !String(note || "").trim()) {
    return NextResponse.json({ error: "Penolakan dan permintaan revisi wajib disertai alasan." }, { status: 400 });
  }

  await q1(
    "UPDATE users SET status=$1, review_note=$2 WHERE id=$3 AND role IN ('resto','kurir')",
    [decision, note || null, Number(id)]
  );

  return NextResponse.json({ ok: true });
}
