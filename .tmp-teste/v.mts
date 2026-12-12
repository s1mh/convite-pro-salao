import { db } from "@/lib/servidor/supabase";
const { data: c } = await db().from("customers").select("id").like("id", "cli_v_%");
for (const x of c ?? []) { const { count } = await db().from("delivery_orders").select("id", { count: "exact", head: true }).eq("customer_id", x.id); console.log(x.id.slice(0, 9) + "…", count); }
