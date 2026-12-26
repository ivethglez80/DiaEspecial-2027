"use client";

import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { localize } from "@/contract/catalog";
import { MAX_RECEIPT_BYTES, type Checkout, type PaymentMethod } from "@/contract/order";
import { shrinkImage } from "@/lib/image";
import { formatPesos } from "@/lib/money";
import { CopyButton } from "../copy-button";
import { primaryButton, quietButton } from "../styles";
import { SaveErrorMessage, useSave } from "../ui";

export function CheckoutPanel({
  invitationId,
  checkout: { order, quotes, transfer, mercadopago },
  isUpgrade,
}: {
  invitationId: string;
  checkout: Checkout;
  isUpgrade: boolean;
}) {
  const t = useTranslations("Checkout");
  const locale = useLocale();
  const format = useFormatter();
  const { save, isSaving, error } = useSave();
  const [planId, setPlanId] = useState(quotes[0]?.plan.id);
  const [isChanging, setIsChanging] = useState(false);
  const path = `/invitations/${invitationId}/orders`;

  if (order?.status === "review") {
    return (
      <div role="status">
        <p className="text-lg font-medium">{t("inReview")}</p>
        <p className="mt-1 text-muted">{t("inReviewHint")}</p>
      </div>
    );
  }

  if (order?.method === "transfer" && transfer && !isChanging) {
    const rows = [
      { label: t("total"), value: formatPesos(format, order.totalCents), copy: String(order.totalCents / 100) },
      { label: t("holder"), value: transfer.holder },
      { label: t("bank"), value: transfer.bank },
      { label: t("alias"), value: transfer.alias, copy: transfer.alias },
      { label: t("account"), value: transfer.account, copy: transfer.account },
    ];
    return (
      <div className="space-y-8">
        {order.note && (
          <div role="alert" className="rounded-lg border border-danger p-4">
            <p className="font-medium text-danger">{t("rejected")}</p>
            <p className="mt-1 wrap-anywhere">{order.note}</p>
          </div>
        )}
        <section>
          <h2 className="text-xl font-semibold">{t("transferStep")}</h2>
          <dl className="mt-3 divide-y divide-border border-y border-border">
            {rows
              .filter(({ value }) => value)
              .map(({ label, value, copy }) => (
                <div key={label} className="flex min-h-14 flex-wrap items-center gap-x-4 py-1">
                  <dt className="w-28 text-muted">{label}</dt>
                  <dd className="flex flex-1 items-center justify-between gap-2 font-medium wrap-anywhere">
                    {value}
                    {copy && <CopyButton value={copy} label={t("copy")} copiedLabel={t("copied")} />}
                  </dd>
                </div>
              ))}
          </dl>
        </section>
        <ReceiptUpload path={`${path}/${order.id}/receipt`} />
        <button type="button" onClick={() => setIsChanging(true)} className="min-h-11 cursor-pointer underline underline-offset-4">
          {t("changeMethod")}
        </button>
      </div>
    );
  }

  const quote = quotes.find(({ plan }) => plan.id === planId) ?? quotes[0];
  if (!quote) return <p>{t("nothingToPay")}</p>;
  if (!transfer && !mercadopago) return <p>{t("unavailable")}</p>;

  async function choose(method: PaymentMethod) {
    if (isSaving) return;
    const saved = await save("POST", path, { method, planId: quote.plan.id, totalCents: quote[method] });
    if (!saved) return;
    setIsChanging(false);
    const { url } = saved.data as { url: string | null };
    if (url) window.location.assign(url);
  }
  const saving = quote.mercadopago - quote.transfer;

  return (
    <div className="space-y-8">
      {isUpgrade && (
        <fieldset>
          <legend className="mb-3 font-semibold">{t("chooseUpgrade")}</legend>
          <div className="space-y-2">
            {quotes.map(({ plan, mercadopago: price }) => (
              <label
                key={plan.id}
                className="flex cursor-pointer gap-3 rounded-lg border border-border p-4 has-checked:border-accent has-checked:bg-surface"
              >
                <input
                  type="radio"
                  name="plan"
                  checked={plan.id === quote.plan.id}
                  onChange={() => setPlanId(plan.id)}
                  className="mt-1 size-4 shrink-0 accent-accent"
                />
                <span className="flex-1">
                  <span className="flex flex-wrap justify-between gap-x-4 font-medium">
                    {localize(plan.name, locale)}
                    <span>{t("difference", { price: formatPesos(format, price) })}</span>
                  </span>
                  <span className="block text-sm text-muted">{localize(plan.description, locale)}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <ul className="divide-y divide-border border-y border-border">
        {mercadopago && (
          <li className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div className="min-w-60 flex-1">
              <h2 className="text-lg font-semibold">Mercado Pago</h2>
              <p className="text-muted">{t("mercadopagoHint")}</p>
            </div>
            <button type="button" disabled={isSaving} onClick={() => choose("mercadopago")} className={primaryButton}>
              {t("payAmount", { price: formatPesos(format, quote.mercadopago) })}
            </button>
          </li>
        )}
        {transfer && (
          <li className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div className="min-w-60 flex-1">
              <h2 className="text-lg font-semibold">{t("transfer")}</h2>
              <p className="text-muted">
                {t("transferHint")}{" "}
                {saving > 0 && t("transferSaving", { price: formatPesos(format, saving) })}
              </p>
            </div>
            <button type="button" disabled={isSaving} onClick={() => choose("transfer")} className={quietButton}>
              {t("transferAmount", { price: formatPesos(format, quote.transfer) })}
            </button>
          </li>
        )}
      </ul>
      {order?.method === "mercadopago" && <p className="text-sm text-muted">{t("alreadyPaid")}</p>}
      <SaveErrorMessage error={error} />
    </div>
  );
}

function ReceiptUpload({ path }: { path: string }) {
  const t = useTranslations("Checkout");
  const { save, isSaving, error } = useSave();
  const [file, setFile] = useState<File | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [problem, setProblem] = useState<"missing" | "unreadable" | null>(null);
  const isBusy = isSaving || isPreparing;

  async function send() {
    if (!file) return setProblem("missing");
    setProblem(null);
    setIsPreparing(true);
    try {
      const body = file.type === "application/pdf" ? file : (await shrinkImage(file)).blob;
      if (body.size > MAX_RECEIPT_BYTES) throw new Error("Pesa demasiado");
      await save("POST", path, body);
    } catch {
      setProblem("unreadable");
    }
    setIsPreparing(false);
  }

  return (
    <section>
      <h2 className="text-xl font-semibold">{t("receiptStep")}</h2>
      <label htmlFor="receipt" className="mt-2 block text-muted">
        {t("receiptHint")}
      </label>
      <input
        id="receipt"
        type="file"
        accept="image/*,application/pdf"
        disabled={isBusy}
        onChange={(event) => {
          setFile(event.target.files?.[0] ?? null);
          setProblem(null);
        }}
        className="mt-3 block w-full text-sm file:mr-3 file:h-11 file:cursor-pointer file:rounded-lg file:border file:border-solid file:border-border file:bg-surface file:px-4 file:font-medium"
      />
      {problem && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {t(problem === "missing" ? "receiptMissing" : "receiptUnreadable")}
        </p>
      )}
      <div className="mt-4 space-y-3">
        <SaveErrorMessage error={error} />
        <button type="button" disabled={isBusy} onClick={send} className={primaryButton}>
          {isBusy ? t("sending") : t("sendReceipt")}
        </button>
      </div>
    </section>
  );
}
