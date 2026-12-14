import { useEffect, useState } from "react";
import CoverCard from "../../components/CoverCard";
import PlaceCard from "../../components/PlaceCard";
import ShareButton from "../../components/ShareButton";
import { CopyButton, Toggle } from "../../components/ui";
import { MEALS, MOMENT_LABEL, oneOf } from "../../lib";
import { staySharePayload } from "../../share";
import { useStay } from "../../stay";
import { toast } from "../../toast";

export default function AdminStay() {
  const { slug, snap, adminKey, call } = useStay();
  const { name, start_date, end_date, first_meal, last_meal } = snap.stay;
  const [form, setForm] = useState({ name, start_date, end_date, first_meal, last_meal });
  // Repris du serveur seulement quand ces champs changent : enregistrer le lieu ne vide pas la saisie en cours.
  useEffect(
    () => setForm({ name, start_date, end_date, first_meal, last_meal }),
    [name, start_date, end_date, first_meal, last_meal],
  );

  const origin = window.location.origin;
  const publicLink = `${origin}/s/${slug}`;
  const adminLink = `${origin}/s/${slug}/admin?key=${adminKey}`;

  async function save(e: React.SubmitEvent) {
    e.preventDefault();
    const shrinking = form.start_date > snap.stay.start_date || form.end_date < snap.stay.end_date;
    if (shrinking && !confirm("Les présences, menus et corvées hors de la nouvelle période seront supprimés. Continuer ?")) return;
    if ((await call("PATCH", "/stay", form, { admin: true })) !== undefined) toast("Séjour enregistré");
  }

  const stats = {
    households: snap.households.length,
    adults: snap.persons.filter((p) => p.kind === "adult").length,
    children: snap.persons.filter((p) => p.kind === "child").length,
    noPresence: snap.persons.filter((p) => !snap.presences.some((pr) => pr.person_id === p.id)).length,
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>Liens de partage</h2>
        <div className="share">
          <div>
            <div className="small muted">Lien famille — à envoyer à tout le monde</div>
            <code>{publicLink}</code>
          </div>
          <div className="share-actions">
            <ShareButton payload={staySharePayload(snap.stay, origin)} label="Partager le lien famille" />
            <CopyButton text={publicLink} />
          </div>
        </div>
        <div className="share">
          <div>
            <div className="small muted">Lien organisateur — donne tous les droits, à ne pas diffuser</div>
            <code className="secret">{adminLink}</code>
          </div>
          <CopyButton text={adminLink} />
        </div>
        <p className="hint">Le lien famille suffit pour inviter tout le monde ; le lien organisateur ouvre la configuration du séjour.</p>
      </section>

      <section className="card">
        <h2>En bref</h2>
        <div className="stats">
          <div>
            <strong>{stats.households}</strong>
            <span>foyers</span>
          </div>
          <div>
            <strong>{stats.adults}</strong>
            <span>adultes</span>
          </div>
          <div>
            <strong>{stats.children}</strong>
            <span>enfants</span>
          </div>
          <div className={stats.noPresence ? "warn" : ""}>
            <strong>{stats.noPresence}</strong>
            <span>sans présence</span>
          </div>
        </div>
      </section>

      <CoverCard />

      <PlaceCard />

      <section className="card">
        <h2>Dates du séjour</h2>
        <form className="form" onSubmit={(e) => void save(e)}>
          <label>
            Nom
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <div className="row2">
            <label>
              Arrivée
              <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} required />
            </label>
            <label>
              Premier repas
              <select value={form.first_meal} onChange={(e) => setForm({ ...form, first_meal: oneOf(MEALS, e.target.value) })}>
                {MEALS.map((m) => (
                  <option key={m} value={m}>
                    {MOMENT_LABEL[m]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="row2">
            <label>
              Départ
              <input type="date" value={form.end_date} min={form.start_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} required />
            </label>
            <label>
              Dernier repas
              <select value={form.last_meal} onChange={(e) => setForm({ ...form, last_meal: oneOf(MEALS, e.target.value) })}>
                {MEALS.map((m) => (
                  <option key={m} value={m}>
                    {MOMENT_LABEL[m]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button type="submit" className="btn btn-primary">Enregistrer</button>
        </form>
      </section>

      <section className="card">
        <h2>Règles des corvées</h2>
        <Toggle
          label="Séparer les couples (jamais sur la même corvée)"
          checked={snap.stay.separate_couples}
          onChange={(v) => void call("PATCH", "/stay", { separate_couples: v }, { admin: true })}
        />
      </section>
    </div>
  );
}
