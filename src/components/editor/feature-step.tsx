import { draftFeature, type Draft, type FormFeature } from "@/contract/draft";
import { featureContent, type FeatureContent } from "@/contract/invitation";

export type FeatureFormProps = { draft: Draft; onSaved: () => void };

/** Lo que comparten: ruta, esquema y forma de guardar. */
export const featureStep = (draft: Draft, key: FormFeature) => ({
  prefix: key,
  path: `/invitations/${draft.id}/features/${key}`,
  schema: featureContent[key],
  wrap: (content: unknown) => ({ enabled: true, content }),
});

export const savedContent = <K extends FormFeature>(draft: Draft, key: K) =>
  draftFeature(draft, key).content as Partial<FeatureContent<K>> | undefined;

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-11 cursor-pointer rounded-lg px-3 text-sm text-danger wrap-anywhere hover:bg-surface"
    >
      {label}
    </button>
  );
}
