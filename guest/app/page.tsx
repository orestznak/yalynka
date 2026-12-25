"use client";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// Квадрат 600×600 із центру фото, JPEG ~60–100 КБ
async function toSquareJpeg(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 600;
    canvas.getContext("2d")!.drawImage(
      img,
      (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side,
      0, 0, 600, 600
    );
    return await new Promise((ok, fail) =>
      canvas.toBlob((b) => (b ? ok(b) : fail()), "image/jpeg", 0.82)
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

type Photo = { id: string; blob: Blob; preview: string };

export default function GuestPage() {
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.preview); }, [photo]);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const blob = await toSquareJpeg(file);
      // randomUUID працює лише через HTTPS або localhost
      setPhoto({ id: crypto.randomUUID(), blob, preview: URL.createObjectURL(blob) });
      setError("");
    } catch {
      setError("Не вдалося відкрити фото. Зробіть ще одне.");
    }
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!photo || !name.trim() || !consent) return;
    setStatus("sending");
    setError("");
    const path = `${photo.id}.jpg`;
    try {
      const up = await supabase.storage
        .from("selfies")
        .upload(path, photo.blob, { contentType: "image/jpeg" });
      // повторна спроба: файл міг уже завантажитися
      if (up.error && !/exists|duplicate/i.test(up.error.message)) throw up.error;

      const { error } = await supabase
        .from("guests")
        .insert({ id: photo.id, name: name.trim(), photo_path: path });
      if (error && error.code !== "23505") throw error;
      setStatus("done");
    } catch {
      setStatus("idle");
      setError("Фото не відправилося. Перевірте інтернет і натисніть ще раз.");
    }
  }

  const done = status === "done";

  return (
    <main>
      <h1>{done ? "Ви на ялинці!" : "Станьте іграшкою на ялинці"}</h1>

      <form onSubmit={send}>
        <label className={`bauble ${done ? "swing" : ""}`}>
          {photo
            ? <img src={photo.preview} alt="Ваше селфі" />
            : <span>Зробити селфі</span>}
          <input type="file" accept="image/*" capture="user" onChange={pick}
                 disabled={status !== "idle"} />
        </label>

        {done ? (
          <p role="status">{name.trim()}, знайдіть себе на великому екрані.</p>
        ) : (
          <>
            {photo && <p className="hint">Торкніться кульки, щоб перезняти</p>}
            <input className="name" value={name} maxLength={30} placeholder="Ваше ім’я"
                   aria-label="Ваше ім’я" autoComplete="given-name"
                   onChange={(e) => setName(e.target.value)} />
            <label className="consent">
              <input type="checkbox" checked={consent}
                     onChange={(e) => setConsent(e.target.checked)} />
              Погоджуюся, що моє фото та ім’я покажуть на екрані й збережуть в архіві свята
            </label>
            <button disabled={!photo || !name.trim() || !consent || status === "sending"}>
              {status === "sending" ? "Вішаємо…" : "Повісити на ялинку"}
            </button>
          </>
        )}
        {error && <p className="error" role="alert">{error}</p>}
      </form>
    </main>
  );
}
