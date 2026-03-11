"use client";

import type { ReactNode } from "react";
import { Toaster } from "sonner";

import { StoreProvider } from "@/lib/store";
import { StoreFilterProvider } from "@/lib/store-filter";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <StoreFilterProvider>
        {children}
        <Toaster
          richColors
          position="top-right"
          toastOptions={{
            style: {
              background: "#0f1623",
              color: "#f1f5f9",
              border: "1px solid #1e2d42",
            },
          }}
        />
      </StoreFilterProvider>
    </StoreProvider>
  );
}
