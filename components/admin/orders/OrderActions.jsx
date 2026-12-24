"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, X } from "lucide-react";
import { cancelOrderAction, setOrderStatusAction } from "@/actions/order-actions";

const initialState = { success: false, message: "" };

const nextStatus = {
  pending: { status: "confirmed", label: "Confirm" },
  confirmed: { status: "processing", label: "Start processing" },
  processing: { status: "shipped", label: "Mark shipped" },
  shipped: { status: "delivered", label: "Mark delivered" },
};

export default function OrderActions({ orderId, status }) {
  const router = useRouter();
  const [statusState, statusAction, statusPending] = useActionState(setOrderStatusAction, initialState);
  const [cancelState, cancelAction, cancelPending] = useActionState(cancelOrderAction, initialState);

  useEffect(() => {
    if (statusState.success || cancelState.success) router.refresh();
  }, [statusState.success, cancelState.success, router]);

  const next = nextStatus[status];
  const message = statusState.message || cancelState.message;

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex items-center justify-end gap-1.5">
        {next && (
          <form action={statusAction}>
            <input type="hidden" name="orderId" value={orderId} />
            <input type="hidden" name="status" value={next.status} />
            <button type="submit" disabled={statusPending || cancelPending} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md bg-store-primary px-2.5 text-[10px] font-semibold text-white hover:bg-brand-deep-green disabled:cursor-not-allowed disabled:opacity-50">
              {statusPending ? <LoaderCircle size={12} className="animate-spin" /> : <Check size={12} />}
              {next.label}
            </button>
          </form>
        )}
        {["pending", "confirmed", "processing"].includes(status) && (
          <form action={cancelAction}>
            <input type="hidden" name="orderId" value={orderId} />
            <button type="submit" disabled={statusPending || cancelPending} className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-rose-200 px-2.5 text-[10px] font-semibold text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50">
              {cancelPending ? <LoaderCircle size={12} className="animate-spin" /> : <X size={12} />}
              Cancel
            </button>
          </form>
        )}
      </div>
      {message && <p role="alert" className="max-w-[220px] text-right text-[10px] text-rose-600">{message}</p>}
    </div>
  );
}
