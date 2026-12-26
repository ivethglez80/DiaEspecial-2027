"use client";

import { useTranslations } from "next-intl";
import { eventInputSchema, type Draft } from "@/contract/draft";
import { TextField } from "../text-field";
import { StepForm } from "./step-form";

export function EventForm({
  draft,
  timezones,
  onSaved,
}: {
  draft: Draft;
  timezones: string[];
  onSaved: () => void;
}) {
  const t = useTranslations("Editor.event");
  const [date, time] = draft.eventLocal?.split("T") ?? [];

  return (
    <StepForm
      prefix="event"
      path={`/invitations/${draft.id}/event`}
      schema={eventInputSchema}
      onSaved={onSaved}
      read={(text) => ({
        hosts: [0, 1].map((index) => ({
          name: text(`hosts.${index}.name`),
          altName: text(`hosts.${index}.altName`),
        })),
        eventLocal: `${text("eventLocal")}T${text("time")}`,
        timezone: text("timezone"),
        venue: {
          name: text("venue.name"),
          address: text("venue.address"),
          mapUrl: text("venue.mapUrl"),
        },
        message: text("message"),
      })}
    >
      {(errorOf) => (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            {([0, 1] as const).map((index) => (
              <TextField
                key={index}
                name={`event.hosts.${index}.name`}
                label={t("host", { number: index + 1 })}
                maxLength={40}
                defaultValue={draft.hosts?.[index].name}
                error={errorOf(`hosts.${index}.name`)}
              />
            ))}
          </div>
          <details
            open={draft.hosts?.some(({ altName }) => altName)}
            className="rounded-lg border border-border px-4"
          >
            <summary className="flex min-h-11 cursor-pointer items-center font-medium">
              {t("altNames")}
            </summary>
            <p className="text-sm text-muted">{t("altHint")}</p>
            <div className="grid gap-5 py-4 sm:grid-cols-2">
              {([0, 1] as const).map((index) => (
                <TextField
                  key={index}
                  name={`event.hosts.${index}.altName`}
                  label={t("host", { number: index + 1 })}
                  maxLength={40}
                  defaultValue={draft.hosts?.[index].altName}
                />
              ))}
            </div>
          </details>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              name="event.eventLocal"
              type="date"
              label={t("date")}
              defaultValue={date}
              error={errorOf("eventLocal", "date")}
            />
            <TextField name="event.time" type="time" label={t("time")} defaultValue={time} />
          </div>
          <div>
            <label htmlFor="event.timezone" className="block text-sm font-medium">
              {t("timezone")}
            </label>
            <select
              id="event.timezone"
              name="event.timezone"
              defaultValue={draft.timezone}
              className="mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3"
            >
              {timezones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <TextField
            name="event.venue.name"
            label={t("venue")}
            maxLength={80}
            defaultValue={draft.venue?.name}
            error={errorOf("venue.name")}
          />
          <TextField
            name="event.venue.address"
            label={t("address")}
            maxLength={160}
            defaultValue={draft.venue?.address}
            error={errorOf("venue.address")}
          />
          <TextField
            name="event.venue.mapUrl"
            type="url"
            label={t("mapUrl")}
            hint={t("mapHint")}
            defaultValue={draft.venue?.mapUrl}
            error={errorOf("venue.mapUrl", "link")}
          />
          <TextField
            multiline
            name="event.message"
            label={t("message")}
            maxLength={400}
            defaultValue={draft.message ?? undefined}
          />
        </>
      )}
    </StepForm>
  );
}
