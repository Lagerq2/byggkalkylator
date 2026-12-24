import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  Copy,
  Download,
  Link2,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { hashPrefix, shareUrl } from "./sharing";
import { maxBytes, readProject, writeProject } from "./serialization";
import { projectStorage } from "./storage";
import "./project-actions.css";

type Props<T> = {
  slug: string;
  data: T;
  valid: (value: unknown) => value is T;
  onLoad: (v: T) => void;
  onReset: () => void;
  list: string;
};

const invalidProject =
  "Kan inte läsa projektet. Kontrollera att det hör till den här kalkylatorn och har giltiga värden.";

export default function ProjectActions<T>({
  slug,
  data,
  valid,
  onLoad,
  onReset,
  list,
}: Props<T>) {
  const [names, setNames] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState("");
  const [message, setMessage] = useState({
    text: "",
    error: false,
    manual: "",
  });
  const fileInput = useRef<HTMLInputElement>(null);
  const disabled = !list.trim();
  const storage = projectStorage(slug);

  function report(text: string, error = false, manual = "") {
    setMessage({ text, error, manual });
  }

  function refresh() {
    try {
      const saved = storage.names();
      setNames(saved);
      setSelected((current) =>
        saved.includes(current) ? current : (saved[0] ?? ""),
      );
    } catch {
      report(
        "Lokal lagring är blockerad. Du kan fortfarande exportera JSON.",
        true,
      );
    }
  }

  function load(json: string, source: string, projectName = "") {
    const value = readProject(json, slug, valid);
    onLoad(value);
    setName(projectName);
    report(source);
  }

  const syncStorage = useEffectEvent(refresh);
  const loadHash = useEffectEvent(() => {
    const hash = window.location.hash;
    if (!hash.startsWith(hashPrefix)) return;
    try {
      load(
        decodeURIComponent(hash.slice(hashPrefix.length)),
        "Delat projekt inläst.",
      );
    } catch {
      report(invalidProject, true);
      return;
    }
    // Avoid restoring the shared values again after a reset and reload.
    try {
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search,
      );
    } catch {
      report("Projektet är inläst. Länken ligger kvar i adressfältet.");
    }
  });

  useEffect(() => {
    function sync() {
      syncStorage();
    }
    function fromLink() {
      loadHash();
    }
    sync();
    fromLink();
    window.addEventListener("storage", sync);
    window.addEventListener("hashchange", fromLink);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("hashchange", fromLink);
    };
  }, [slug]);

  function withProject(action: (json: string) => void) {
    let json: string;
    try {
      json = writeProject(slug, data, valid);
    } catch {
      report(
        "Projektet innehåller ogiltiga värden eller är större än 1 MiB.",
        true,
      );
      return;
    }
    action(json);
  }

  function save(json: string) {
    const title = name.trim();
    if (!title) return;
    try {
      if (
        storage.read(title) !== null &&
        !window.confirm(`Skriv över ”${title}”?`)
      )
        return;
      storage.save(title, json);
      setSelected(title);
      setName(title);
      report("Projektet sparades i den här webbläsaren.");
      refresh();
    } catch {
      report(
        "Kunde inte spara lokalt. Kontrollera lagringsutrymmet eller exportera JSON.",
        true,
      );
    }
  }

  function openSaved() {
    try {
      load(storage.read(selected) ?? "", "Projektet är inläst.", selected);
    } catch {
      report(invalidProject, true);
      refresh();
    }
  }

  function remove() {
    if (!window.confirm(`Ta bort ”${selected}” från den här webbläsaren?`))
      return;
    try {
      storage.remove(selected);
      if (name.trim() === selected) setName("");
      report("Projektet togs bort.");
      refresh();
    } catch {
      report("Kunde inte ta bort projektet.", true);
    }
  }

  async function copy(text: string, success: string) {
    try {
      await navigator.clipboard.writeText(text);
      report(success);
    } catch {
      report("Kopiera den markerade texten manuellt.", false, text);
    }
  }

  async function importFile(file: File) {
    if (file.size > maxBytes) {
      report("JSON-filen får vara högst 1 MiB.", true);
      return;
    }
    try {
      load(await file.text(), "Projektet importerades.");
    } catch {
      report(invalidProject, true);
    }
  }

  function download(json: string) {
    try {
      const url = URL.createObjectURL(
        new Blob([json], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slug}.json`;
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      link.click();
      report("JSON-filen är klar för nedladdning.");
    } catch {
      report("Kunde inte exportera projektet.", true);
    }
  }

  return (
    <section className="actions no-print" aria-label="Projekt och åtgärder">
      <div className="actions-row">
        <button
          type="button"
          className="primary"
          disabled={disabled}
          onClick={() => copy(list, "Inköpslistan kopierades.")}
        >
          <Copy />
          Kopiera inköpslista
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => window.print()}
        >
          <Printer />
          Skriv ut
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            withProject((json) =>
              copy(shareUrl(location.href, json), "Delningslänken kopierades."),
            )
          }
        >
          <Link2 />
          Kopiera länk
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => withProject(download)}
        >
          <Download />
          Exportera JSON
        </button>
        <button type="button" onClick={() => fileInput.current?.click()}>
          <Upload />
          Importera JSON
        </button>
        <input
          hidden
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          aria-label="Välj JSON-fil"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void importFile(file);
          }}
        />
        <button
          type="button"
          onClick={() => {
            onReset();
            setName("");
            report("Kalkylatorn återställdes.");
          }}
        >
          <RotateCcw />
          Återställ
        </button>
      </div>
      <div className="actions-storage">
        <div className="actions-row">
          <label>
            Projektnamn
            <input
              value={name}
              maxLength={100}
              placeholder="Mitt projekt"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <button
            type="button"
            disabled={disabled || !name.trim()}
            onClick={() => withProject(save)}
          >
            <Save />
            Spara lokalt
          </button>
        </div>
        {names.length > 0 && (
          <div className="actions-row">
            <label>
              Sparade projekt
              <select
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
              >
                {names.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={openSaved}>
              Ladda
            </button>
            <button
              type="button"
              onClick={remove}
              aria-label="Ta bort projekt"
              title="Ta bort projekt"
            >
              <Trash2 />
            </button>
          </div>
        )}
      </div>
      <div role="status" className={message.error ? "error" : "actions-status"}>
        {message.text}
      </div>
      {message.manual && (
        <textarea
          aria-label="Text att kopiera"
          readOnly
          value={message.manual}
          ref={(element) => {
            element?.select();
          }}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </section>
  );
}
