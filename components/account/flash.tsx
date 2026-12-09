import { AlertCircle, CheckCircle2 } from "lucide-react";

export function AccountFlash({
  status,
  error,
  labels = {},
}: {
  status?: string;
  error?: string;
  labels?: Record<string, string>;
}) {
  if (error) {
    return (
      <div className="flex items-start gap-2 rounded-2xl bg-coral-light px-4 py-3 text-[0.78rem] font-medium text-coral-dark">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        {error}
      </div>
    );
  }

  if (!status) return null;

  return (
    <div className="flex items-start gap-2 rounded-2xl bg-sage/70 px-4 py-3 text-[0.78rem] font-medium text-moss-dark">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      {labels[status] ?? "Perubahan berhasil disimpan."}
    </div>
  );
}

export function readAccountQuery(query: Record<string, string | string[] | undefined>) {
  return {
    status: typeof query.status === "string" ? query.status : undefined,
    error: typeof query.error === "string" ? query.error : undefined,
  };
}
