"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { retryEmailDelivery } from "@/app/admin/(dashboard)/email-logs/actions";

export function RetryEmailButton({ id }: { id: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => startTransition(async () => {
        const result = await retryEmailDelivery(id);
        if (result.ok) {
          toast.success("Email retry completed.");
          router.refresh();
        } else {
          toast.error(result.error);
        }
      })}
    >
      {pending ? "Retrying..." : "Retry"}
    </Button>
  );
}
