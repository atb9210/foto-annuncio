"use client";

export default function Errore() {
  return (
    <div className="p-8 text-center">
      <p role="alert">La pagina non si è caricata.</p>
      <button onClick={() => location.reload()} className="pulsante pulsante-pieno mt-4">Riprova</button>
    </div>
  );
}
