"use client";

import { useTranslations } from "next-intl";
import { useState, type ComponentType, type Dispatch, type ReactNode, type SetStateAction } from "react";
import type { Draft, FormFeature } from "@/contract/draft";
import { GODPARENT_ROLES, PARTY_ROLES, type FeatureContent } from "@/contract/invitation";
import { PhotoField } from "../photo-field";
import { quietButton } from "../styles";
import { TextField } from "../text-field";
import { MoveButtons, moveItem } from "../ui";
import { featureStep, RemoveButton, savedContent, type FeatureFormProps } from "./feature-step";
import { GroupError, StepForm } from "./step-form";

// Formularios de las secciones especiales.

/** El `id` es solo para la pantalla: el esquema lo descarta al guardar. */
type Item = { id: string };
const withId = <T extends object>(item: T) => ({ ...item, id: crypto.randomUUID() as string });
/** Un campo vacío es como no ponerlo. */
const orNothing = (value?: string) => value?.trim() || undefined;

/** Lista de cosas iguales: se suman, se ordenan y se quitan. */
function Items<T extends Item>({
  items,
  onChange,
  max,
  empty,
  nameOf,
  addLabel,
  error,
  children,
}: {
  items: T[];
  /** Siempre sobre lo último: una foto puede terminar de subir mientras se escribe. */
  onChange: Dispatch<SetStateAction<T[]>>;
  max: number;
  empty: () => T;
  /** Cómo nombrar cada una en los botones. */
  nameOf: (item: T) => string | undefined;
  addLabel: string;
  error?: string;
  children: (item: T, change: (next: Partial<T>) => void, index: number) => ReactNode;
}) {
  const t = useTranslations("Editor.special");
  return (
    <>
      {items.length > 0 && (
        <ol className="space-y-4">
          {items.map((item, index) => {
            const name = nameOf(item) || t("item", { number: index + 1 });
            return (
              <li key={item.id} className="rounded-lg border border-border p-4">
                <div className="space-y-4">
                  {children(
                    item,
                    (next) =>
                      onChange((all) => all.map((other) => (other.id === item.id ? { ...other, ...next } : other))),
                    index,
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <MoveButtons name={name} index={index} count={items.length} disabled={false} onMove={(to) => onChange((all) => moveItem(all, index, to))} />
                  <RemoveButton label={t("remove", { name })} onClick={() => onChange((all) => all.filter((other) => other.id !== item.id))} />
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <GroupError message={error} />
      {items.length < max && (
        <button type="button" onClick={() => onChange((all) => [...all, empty()])} className={quietButton}>
          {addLabel}
        </button>
      )}
    </>
  );
}

function Select<T extends string>({ name, label, value, options, onChange }: { name: string; label: string; value: T; options: readonly { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <select
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 text-base"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ReceptionForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.special");
  const tEvent = useTranslations("Editor.event");
  const saved = savedContent(draft, "reception");
  return (
    <StepForm
      {...featureStep(draft, "reception")}
      onSaved={onSaved}
      read={(text) => ({
        time: text("time") ?? "",
        venue: { name: text("venue.name") ?? "", address: text("venue.address") ?? "", mapUrl: text("venue.mapUrl") },
      })}
    >
      {(errorOf) => (
        <>
          <p className="max-w-prose text-muted">{t("receptionIntro")}</p>
          <TextField name="reception.time" type="time" label={tEvent("time")} defaultValue={saved?.time} error={errorOf("time")} />
          <TextField name="reception.venue.name" label={tEvent("venue")} maxLength={80} defaultValue={saved?.venue?.name} error={errorOf("venue.name")} />
          <TextField name="reception.venue.address" label={tEvent("address")} maxLength={160} defaultValue={saved?.venue?.address} error={errorOf("venue.address")} />
          <TextField name="reception.venue.mapUrl" type="url" label={tEvent("mapUrl")} hint={tEvent("mapHint")} maxLength={500} defaultValue={saved?.venue?.mapUrl} error={errorOf("venue.mapUrl", "link")} />
        </>
      )}
    </StepForm>
  );
}

function ParentsForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.special");
  const saved = savedContent(draft, "parents");
  const label = (index: 0 | 1) =>
    draft.hosts ? t("parentsOf", { name: draft.hosts[index].name }) : t("parentsNumber", { number: index + 1 });
  return (
    <StepForm {...featureStep(draft, "parents")} onSaved={onSaved} read={(text) => ({ one: text("one"), two: text("two") })}>
      {(errorOf) => (
        <>
          <TextField name="parents.one" label={label(0)} hint={t("parentsHint")} maxLength={120} defaultValue={saved?.one} error={errorOf("one")} />
          <TextField name="parents.two" label={label(1)} maxLength={120} defaultValue={saved?.two} />
        </>
      )}
    </StepForm>
  );
}

function GodparentsForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.special");
  const tRole = useTranslations("Invitation.godparents.roles");
  type Pair = FeatureContent<"godparents">["items"][number] & Item;
  const empty = (): Pair => withId({ role: "honor", names: "" });
  const [items, setItems] = useState<Pair[]>(() => savedContent(draft, "godparents")?.items?.map(withId) ?? [empty()]);
  return (
    <StepForm {...featureStep(draft, "godparents")} onSaved={onSaved} read={() => ({ items: items })}>
      {(errorOf) => (
        <Items items={items} onChange={setItems} max={12} empty={empty} nameOf={({ names }) => names} addLabel={t("addGodparents")} error={errorOf("items", "one")}>
          {(item, change, index) => (
            <div className="grid gap-4 sm:grid-cols-2">
              <Select name={`godparents.items.${index}.role`} label={t("role")} value={item.role} options={GODPARENT_ROLES.map((role) => ({ value: role, label: tRole(role) }))} onChange={(role) => change({ role })} />
              <TextField name={`godparents.items.${index}.names`} label={t("names")} maxLength={120} value={item.names} onChange={(event) => change({ names: event.target.value })} error={errorOf(`items.${index}.names`)} />
            </div>
          )}
        </Items>
      )}
    </StepForm>
  );
}

function PartyForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.special");
  const tRole = useTranslations("Invitation.party.roles");
  type Member = FeatureContent<"party">["people"][number] & Item;
  const empty = (): Member => withId({ name: "", role: "bridesmaid" });
  const [people, setPeople] = useState<Member[]>(() => savedContent(draft, "party")?.people?.map(withId) ?? [empty()]);
  const [uploads, setUploads] = useState(0);
  return (
    <StepForm {...featureStep(draft, "party")} isBusy={uploads > 0} onSaved={onSaved} read={() => ({ people: people })}>
      {(errorOf) => (
        <Items items={people} onChange={setPeople} max={20} empty={empty} nameOf={({ name }) => name} addLabel={t("addPerson")} error={errorOf("people", "one")}>
          {(person, change, index) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name={`party.people.${index}.name`} label={t("name")} maxLength={60} value={person.name} onChange={(event) => change({ name: event.target.value })} error={errorOf(`people.${index}.name`)} />
                <Select name={`party.people.${index}.role`} label={t("role")} value={person.role} options={PARTY_ROLES.map((role) => ({ value: role, label: tRole(role) }))} onChange={(role) => change({ role })} />
              </div>
              <PhotoField invitationId={draft.id} feature="party" name={person.name || t("item", { number: index + 1 })} url={person.photo} onChange={(photo) => change({ photo })} onUploading={(isUploading) => setUploads((count) => count + (isUploading ? 1 : -1))} />
            </>
          )}
        </Items>
      )}
    </StepForm>
  );
}

function StoryForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.special");
  type Moment = FeatureContent<"story">["items"][number] & Item;
  const empty = (): Moment => withId({ title: "", date: "", text: "" });
  const [items, setItems] = useState<Moment[]>(() => savedContent(draft, "story")?.items?.map(withId) ?? [empty()]);
  return (
    <StepForm
      {...featureStep(draft, "story")}
      onSaved={onSaved}
      read={() => ({ items: items.map((item) => ({ ...item, date: orNothing(item.date) })) })}
    >
      {(errorOf) => (
        <Items items={items} onChange={setItems} max={10} empty={empty} nameOf={({ title }) => title} addLabel={t("addMoment")} error={errorOf("items", "one")}>
          {(item, change, index) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField name={`story.items.${index}.title`} label={t("title")} maxLength={80} value={item.title} onChange={(event) => change({ title: event.target.value })} error={errorOf(`items.${index}.title`)} />
                <TextField name={`story.items.${index}.date`} label={t("when")} hint={t("whenHint")} maxLength={40} value={item.date ?? ""} onChange={(event) => change({ date: event.target.value })} />
              </div>
              <Area name={`story.items.${index}.text`} label={t("text")} maxLength={500} value={item.text} onText={(text) => change({ text })} error={errorOf(`items.${index}.text`)} />
            </>
          )}
        </Items>
      )}
    </StepForm>
  );
}

/** Texto de varias líneas controlado. */
function Area({ onText, ...field }: { name: string; label: string; maxLength: number; value: string; error?: string; onText: (text: string) => void }) {
  return <TextField multiline {...field} onChange={(event) => onText(event.target.value)} />;
}

function MemorialForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.special");
  const saved = savedContent(draft, "memorial");
  return (
    <StepForm
      {...featureStep(draft, "memorial")}
      onSaved={onSaved}
      read={(text) => ({
        names: (text("names") ?? "").split("\n").map((name) => name.trim()).filter(Boolean),
        message: text("message"),
      })}
    >
      {(errorOf) => (
        <>
          <TextField multiline name="memorial.names" label={t("namesByLine")} maxLength={900} defaultValue={saved?.names?.join("\n")} error={errorOf("names")} />
          <TextField multiline name="memorial.message" label={t("message")} maxLength={300} defaultValue={saved?.message} />
        </>
      )}
    </StepForm>
  );
}

function TeaCeremonyForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.special");
  const tEvent = useTranslations("Editor.event");
  const saved = savedContent(draft, "teaCeremony");
  return (
    <StepForm
      {...featureStep(draft, "teaCeremony")}
      onSaved={onSaved}
      read={(text) => ({ time: text("time") ?? "", place: text("place"), relatives: text("relatives"), note: text("note") })}
    >
      {(errorOf) => (
        <>
          <TextField name="teaCeremony.time" type="time" label={tEvent("time")} defaultValue={saved?.time} error={errorOf("time")} />
          <TextField name="teaCeremony.place" label={t("place")} maxLength={120} defaultValue={saved?.place} />
          <TextField multiline name="teaCeremony.relatives" label={t("relatives")} hint={t("relativesHint")} maxLength={300} defaultValue={saved?.relatives} />
          <TextField multiline name="teaCeremony.note" label={t("note")} maxLength={300} defaultValue={saved?.note} />
        </>
      )}
    </StepForm>
  );
}

function LodgingForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.special");
  type Place = FeatureContent<"lodging">["items"][number] & Item;
  const saved = savedContent(draft, "lodging");
  const empty = (): Place => withId({ name: "", note: "", link: "" });
  const [items, setItems] = useState<Place[]>(() => saved?.items?.map(withId) ?? [empty()]);
  return (
    <StepForm
      {...featureStep(draft, "lodging")}
      onSaved={onSaved}
      read={(text) => {
        const transport = text("transport");
        const isBlank = items.every(({ name, note, link }) => !name.trim() && !note && !link);
        return {
          // Con solo el transporte también alcanza.
          items: transport && isBlank ? [] : items.map(({ name, note, link }) => ({ name, note: orNothing(note), link: orNothing(link) })),
          transport,
        };
      }}
    >
      {(errorOf) => (
        <>
          <Items items={items} onChange={setItems} max={8} empty={empty} nameOf={({ name }) => name} addLabel={t("addPlace")} error={errorOf("items", "one")}>
            {(item, change, index) => (
              <>
                <TextField name={`lodging.items.${index}.name`} label={t("placeName")} maxLength={80} value={item.name} onChange={(event) => change({ name: event.target.value })} error={errorOf(`items.${index}.name`)} />
                <TextField name={`lodging.items.${index}.note`} label={t("note")} maxLength={200} value={item.note ?? ""} onChange={(event) => change({ note: event.target.value })} />
                <TextField name={`lodging.items.${index}.link`} type="url" label={t("link")} maxLength={500} value={item.link ?? ""} onChange={(event) => change({ link: event.target.value })} error={errorOf(`items.${index}.link`, "link")} />
              </>
            )}
          </Items>
          <TextField multiline name="lodging.transport" label={t("transport")} hint={t("transportHint")} maxLength={500} defaultValue={saved?.transport} />
        </>
      )}
    </StepForm>
  );
}

function LivestreamForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.special");
  const saved = savedContent(draft, "livestream");
  return (
    <StepForm {...featureStep(draft, "livestream")} onSaved={onSaved} read={(text) => ({ url: text("url") ?? "", note: text("note") })}>
      {(errorOf) => (
        <>
          <TextField name="livestream.url" type="url" label={t("streamUrl")} hint={t("streamHint")} maxLength={500} defaultValue={saved?.url} error={errorOf("url", "link")} />
          <TextField multiline name="livestream.note" label={t("note")} maxLength={200} defaultValue={saved?.note} />
        </>
      )}
    </StepForm>
  );
}

function FaqForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.special");
  type Entry = FeatureContent<"faq">["items"][number] & Item;
  const empty = (): Entry => withId({ question: "", answer: "" });
  const [items, setItems] = useState<Entry[]>(() => savedContent(draft, "faq")?.items?.map(withId) ?? [empty()]);
  return (
    <StepForm {...featureStep(draft, "faq")} onSaved={onSaved} read={() => ({ items: items })}>
      {(errorOf) => (
        <Items items={items} onChange={setItems} max={15} empty={empty} nameOf={({ question }) => question} addLabel={t("addQuestion")} error={errorOf("items", "one")}>
          {(item, change, index) => (
            <>
              <TextField name={`faq.items.${index}.question`} label={t("question")} maxLength={160} value={item.question} onChange={(event) => change({ question: event.target.value })} error={errorOf(`items.${index}.question`)} />
              <Area name={`faq.items.${index}.answer`} label={t("answer")} maxLength={500} value={item.answer} onText={(answer) => change({ answer })} error={errorOf(`items.${index}.answer`)} />
            </>
          )}
        </Items>
      )}
    </StepForm>
  );
}

function GiftsForm({ draft, onSaved }: FeatureFormProps) {
  const t = useTranslations("Editor.special");
  return (
    <StepForm {...featureStep(draft, "gifts")} onSaved={onSaved} read={(text) => ({ message: text("message") })}>
      {() => (
        <>
          <p className="max-w-prose text-muted">{t("giftsIntro")}</p>
          <TextField multiline name="gifts.message" label={t("message")} maxLength={300} defaultValue={savedContent(draft, "gifts")?.message} />
        </>
      )}
    </StepForm>
  );
}

export const specialForms = {
  reception: ReceptionForm,
  parents: ParentsForm,
  godparents: GodparentsForm,
  party: PartyForm,
  story: StoryForm,
  memorial: MemorialForm,
  teaCeremony: TeaCeremonyForm,
  lodging: LodgingForm,
  livestream: LivestreamForm,
  faq: FaqForm,
  gifts: GiftsForm,
} satisfies Partial<Record<FormFeature, ComponentType<{ draft: Draft; onSaved: () => void }>>>;
