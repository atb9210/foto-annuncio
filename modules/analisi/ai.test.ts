// La chiamata vera, con l'SDK finto: si controlla cosa parte e come si legge la risposta.
import { beforeEach, expect, test, vi } from "vitest";
import { chiedi } from "./ai";
import { rispostaAnalisi } from "./risposte";
import { simula } from "./simulata";

const { create } = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("@anthropic-ai/sdk", () => ({ default: class { messages = { create }; } }));
vi.mock("@/lib/env", () => ({ env: { AI_SIMULATA: false, AI_MODELLO: "claude-opus-5-5", ANTHROPIC_API_KEY: "finta" } }));

const domanda = { istruzioni: "regole", schema: rispostaAnalisi, dati: { note: "segreto" }, immagini: ["QUJD"] };
const risponde = (testo: string, stop_reason = "end_turn") => create.mockResolvedValueOnce({
  stop_reason, content: [{ type: "thinking", thinking: "" }, { type: "text", text: testo }],
  usage: { input_tokens: 10, output_tokens: 20 },
});
const buona = async () => JSON.stringify(await simula(rispostaAnalisi));
const token = { tokenIngresso: 10, tokenUscita: 20 };
beforeEach(() => create.mockReset());

test("la richiesta usa schema ed effort, senza strumenti né parametri non ammessi", async () => {
  risponde(await buona());
  expect(await chiedi(domanda)).toMatchObject({ dati: { marca: "Lumix" }, ...token });
  const [corpo, opzioni] = create.mock.calls[0]!;
  expect(Object.keys(corpo).sort()).toEqual(["max_tokens", "messages", "model", "output_config", "system"]);
  expect(corpo.output_config).toMatchObject({ effort: "low", format: { type: "json_schema" } });
  expect(corpo.output_config.format.schema).toMatchObject({ type: "object", additionalProperties: false });
  expect(corpo.messages[0].content.map((c: { type: string }) => c.type)).toEqual(["image", "text"]);
  expect(corpo.system).not.toContain("segreto");
  expect(opzioni.signal).toBeInstanceOf(AbortSignal);
});

test("rifiuto, risposta tagliata o forma sbagliata valgono come fallimento, con i token contati", async () => {
  for (const motivo of ["refusal", "max_tokens"]) {
    risponde(await buona(), motivo);
    expect(await chiedi(domanda)).toEqual({ dati: null, ...token });
  }
  for (const testo of ["non è json", '{"tipo": 3}', ""]) {
    risponde(testo);
    expect(await chiedi(domanda)).toEqual({ dati: null, ...token });
  }
});

test("un errore del servizio non scrive il contenuto nei log", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  create.mockRejectedValueOnce(new Error("400 segreto"));
  expect((await chiedi(domanda)).dati).toBeNull();
  expect(log).toHaveBeenCalledOnce();
  expect(JSON.stringify(log.mock.calls)).not.toContain("segreto");
  log.mockRestore();
});
