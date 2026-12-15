// Annunci finti per un utente esistente: npm run db:semina -- email
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { user } from "@/modules/accessi/schema";
import { semina } from "@/modules/demo/semina";

const email = process.argv[2] ?? "";
const [chi] = await db.select({ id: user.id }).from(user).where(eq(user.email, email));
if (!chi) {
  console.error("Utente non trovato. Uso: npm run db:semina -- email");
  process.exit(1);
}
console.log(`Caricati ${await semina(chi.id)} annunci finti.`);
