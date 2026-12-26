"use client";

import { useTranslations } from "next-intl";
import { useOptimistic, useTransition } from "react";
import type { TemplateState } from "@/contract/catalog";
import type { TemplateOption } from "@/invitations/catalog";
import { Checkbox, MoveButtons, moveItem, SaveErrorMessage, useSave } from "../ui";

type Item = TemplateState & TemplateOption & { preview: string };

export function TemplateList({ templates }: { templates: Item[] }) {
  const t = useTranslations("Admin");
  const { save, error } = useSave();
  const [isPending, startTransition] = useTransition();
  // Muestra el cambio enseguida; si no se pudo guardar, vuelve solo atrás.
  const [items, setItems] = useOptimistic(templates);

  const update = (next: Item[]) =>
    startTransition(async () => {
      setItems(next);
      await save(
        "PUT",
        "/admin/templates",
        next.map(({ key, isActive }) => ({ key, isActive })),
      );
    });

  return (
    <>
      <SaveErrorMessage error={error} />
      <ul className="divide-y divide-border border-y border-border">
        {items.map((item, index) => (
          <li key={item.key} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-5">
            <div className="min-w-0 flex-1 basis-72">
              <h2 className="text-lg font-semibold">{item.name}</h2>
              <p className="text-sm text-muted">{item.description}</p>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {item.palettes.map(({ key, name, colors }) => (
                  <li key={key} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="flex -space-x-1.5">
                      {colors.map((color) => (
                        <span
                          key={color}
                          style={{ backgroundColor: color }}
                          className="size-4 rounded-full border border-background"
                        />
                      ))}
                    </span>
                    {name}
                  </li>
                ))}
              </ul>
              <a
                href={item.preview}
                target="_blank"
                className="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4"
              >
                {t("templates.preview")}
              </a>
            </div>
            <Checkbox
              label={t("templates.isActive")}
              checked={item.isActive}
              disabled={isPending}
              onChange={(event) =>
                update(items.map((other) => (other === item ? { ...item, isActive: event.target.checked } : other)))
              }
            />
            <MoveButtons
              name={item.name}
              index={index}
              count={items.length}
              disabled={isPending}
              onMove={(to) => update(moveItem(items, index, to))}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
