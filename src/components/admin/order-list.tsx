"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { localize } from "@/contract/catalog";
import { rejectInputSchema, type AdminOrder } from "@/contract/order";
import { formatPesos } from "@/lib/money";
import { primaryButton, quietButton } from "../styles";
import { TextField } from "../text-field";
import { Badge, SaveErrorMessage, useSave } from "../ui";

export function OrderList({ orders }: { orders: AdminOrder[] }) {
  const t = useTranslations("Admin.orders");
  const groups = [
    { key: "toReview", list: orders.filter(({ status }) => status === "review") },
    { key: "attentionTitle", list: orders.filter(({ status, attention }) => attention && status !== "review") },
    { key: "history", list: orders.filter(({ status, attention }) => !attention && status !== "review") },
  ] as const;

  return (
    <div className="space-y-12">
      {groups.map(({ key, list }) =>
        list.length === 0 && key === "attentionTitle" ? null : (
          <section key={key}>
            <h2 className="text-xl font-semibold">{t(key)}</h2>
            {list.length === 0 ? (
              <p className="mt-2 text-muted">{t(key === "toReview" ? "nothingToReview" : "noHistory")}</p>
            ) : (
              <ul className="mt-3 divide-y divide-border border-y border-border">
                {list.map((order) => (
                  <OrderRow key={`${order.id}-${order.status}`} order={order} />
                ))}
              </ul>
            )}
          </section>
        ),
      )}
    </div>
  );
}

function OrderRow({ order }: { order: AdminOrder }) {
  const t = useTranslations("Admin.orders");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const format = useFormatter();
  const { save, isSaving, error } = useSave();
  const [note, setNote] = useState("");
  const [isMissing, setIsMissing] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const path = `/admin/orders/${order.id}`;
  const receipt = order.payments.find(({ hasReceipt }) => hasReceipt);
  const total = formatPesos(format, order.totalCents);

  return (
    <li className="py-5">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <p className="text-lg font-semibold wrap-anywhere">{order.invitationName}</p>
          <p className="wrap-anywhere">
            {order.customerName}, <a href={`mailto:${order.customerEmail}`} className="underline underline-offset-4">{order.customerEmail}</a>
          </p>
          <p className="text-sm text-muted">
            {t(order.isUpgrade ? "upgradeTo" : "planName", { plan: localize(order.planName, locale) })}{" "}
            {t(`method.${order.method}`)}{" "}
            {format.dateTime(new Date(order.createdAt), {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "America/Argentina/Buenos_Aires",
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge>{t(`status.${order.status}`)}</Badge>
          <p className="text-lg font-semibold tabular-nums">{total}</p>
        </div>
      </div>

      {order.attention && (
        <p className="mt-3 rounded-lg border border-danger p-3">{t(`attention.${order.attention}`)}</p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {receipt && (
          <a
            href={`/api/admin/orders/receipts/${receipt.id}`}
            target="_blank"
            className={quietButton}
          >
            {t("viewReceipt")}
          </a>
        )}
        {order.status === "review" && (
          <>
            <button type="button" onClick={() => dialog.current?.showModal()} className={primaryButton}>
              {t("approve")}
            </button>
            <button
              type="button"
              aria-expanded={isRejecting}
              onClick={() => setIsRejecting(!isRejecting)}
              className={`${quietButton} text-danger`}
            >
              {t("reject")}
            </button>
          </>
        )}
        {order.attention && (
          <button type="button" disabled={isSaving} onClick={() => save("POST", `${path}/resolve`, {})} className={quietButton}>
            {t("resolve")}
          </button>
        )}
      </div>

      {isRejecting && (
        <form
          noValidate
          className="mt-4 max-w-md space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            const input = rejectInputSchema.safeParse({ note });
            setIsMissing(!input.success);
            if (input.success && !isSaving) await save("POST", `${path}/reject`, input.data);
          }}
        >
          <TextField
            multiline
            name={`note-${order.id}`}
            label={t("reason")}
            hint={t("reasonHint")}
            maxLength={300}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            error={isMissing ? t("reasonMissing") : undefined}
          />
          <button type="submit" disabled={isSaving} className={quietButton}>
            {t("sendRejection")}
          </button>
        </form>
      )}
      <div className="mt-3 empty:hidden">
        <SaveErrorMessage error={error} />
      </div>

      <dialog
        ref={dialog}
        aria-labelledby={`approve-${order.id}`}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl border border-border bg-background p-6 text-foreground backdrop:bg-black/50"
      >
        <h2 id={`approve-${order.id}`} className="text-lg font-semibold">
          {t("approveTitle", { price: total })}
        </h2>
        <p className="mt-2 mb-6 text-muted">{t("approveText")}</p>
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className={quietButton}>
            {tCommon("cancel")}
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={async () => {
              await save("POST", `${path}/approve`, {});
              dialog.current?.close();
            }}
            className={primaryButton}
          >
            {t("approve")}
          </button>
        </div>
      </dialog>
    </li>
  );
}
