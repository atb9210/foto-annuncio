// Crea un utente da terminale: la password si scrive qui e non si vede.
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { z } from "zod";
import { auth } from "@/lib/auth";

let muto = false;
const uscita = new Writable({
  write: (testo, _, fatto) => { if (!muto) process.stdout.write(testo); fatto(); },
});
const domande = createInterface({ input: process.stdin, output: uscita, terminal: true });
const chiedi = async (testo: string, nascosta = false) => {
  process.stdout.write(testo);
  muto = nascosta;
  const risposta = await domande.question("");
  muto = false;
  if (nascosta) process.stdout.write("\n");
  return risposta;
};

const name = (await chiedi("Nome: ")).trim();
const email = z.email().parse((await chiedi("Email: ")).trim().toLowerCase());
const password = await chiedi("Password (almeno 12 caratteri): ", true);
const ripetuta = await chiedi("Ripeti la password: ", true);
domande.close();
if (password.length < 12 || password !== ripetuta) {
  console.error("Password troppo corta o diversa: utente non creato.");
  process.exit(1);
}

const { internalAdapter, password: cifra } = await auth.$context;
const user = await internalAdapter.createUser({ name, email, emailVerified: true }, { method: "email-password" });
await internalAdapter.linkAccount({
  userId: user.id, accountId: user.id, providerId: "credential", password: await cifra.hash(password),
});
console.log("Utente creato. La 2FA è facoltativa: si attiva dal profilo.");
process.exit(0);
