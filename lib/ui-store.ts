import { create } from "zustand";
import type { Transaction, TransactionType } from "./types";

interface UIState {
  txDialogOpen: boolean;
  editingTx: Transaction | null;
  defaultType: TransactionType;
  mobileNavOpen: boolean;
  openTxDialog: (tx?: Transaction | null, type?: TransactionType) => void;
  closeTxDialog: () => void;
  setMobileNav: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  txDialogOpen: false,
  editingTx: null,
  defaultType: "expense",
  mobileNavOpen: false,
  openTxDialog: (tx = null, type = "expense") =>
    set({ txDialogOpen: true, editingTx: tx, defaultType: tx?.type ?? type }),
  closeTxDialog: () => set({ txDialogOpen: false, editingTx: null }),
  setMobileNav: (open) => set({ mobileNavOpen: open }),
}));
