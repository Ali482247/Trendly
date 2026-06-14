import { useCallback, useState } from "react";

export function usePersistentPending() {
  const [isPendingAfterSuccess, setIsPendingAfterSuccess] = useState(false);

  const beginPersistentPending = useCallback(() => {
    setIsPendingAfterSuccess(true);
  }, []);

  const resetPersistentPending = useCallback(() => {
    setIsPendingAfterSuccess(false);
  }, []);

  return {
    isPendingAfterSuccess,
    beginPersistentPending,
    resetPersistentPending,
  };
}
