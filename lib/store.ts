import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  Account,
  AppData,
  Asset,
  Budget,
  Category,
  Goal,
  Liability,
  Plan,
  Profile,
  RecurringRule,
  Transaction,
} from "./types";
import { createEmptyData, createSeedData } from "./seed";
import { uid } from "./utils";
import { todayISO } from "./format";
import { isRuleDue, nextOnOrAfter, stepISO } from "./recurring";

type NewAccount = Omit<Account, "id" | "createdAt">;
type NewTransaction = Omit<Transaction, "id" | "createdAt">;
type NewCategory = Omit<Category, "id" | "isDefault">;
type NewBudget = Omit<Budget, "id">;
type NewAsset = Omit<Asset, "id">;
type NewLiability = Omit<Liability, "id">;
type NewGoal = Omit<Goal, "id">;
type NewRecurring = Omit<RecurringRule, "id" | "nextDueOn">;

export interface StoreState {
  hydrated: boolean;
  authenticated: boolean;
  data: AppData;

  // auth / session
  loginDemo: () => void;
  loginEmail: (email: string) => void;
  signup: (name: string, email: string) => void;
  logout: () => void;
  resetDemo: () => void;

  // profile
  updateProfile: (patch: Partial<Profile>) => void;
  completeOnboarding: (patch: Partial<Profile>) => void;
  setPlan: (plan: Plan) => void;

  // accounts
  addAccount: (a: NewAccount) => string;
  updateAccount: (id: string, patch: Partial<Account>) => void;
  deleteAccount: (id: string) => void;
  toggleArchiveAccount: (id: string) => void;

  // categories
  addCategory: (c: NewCategory) => string;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // transactions
  addTransaction: (t: NewTransaction) => string;
  updateTransaction: (id: string, patch: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;

  // budgets
  addBudget: (b: NewBudget) => string;
  updateBudget: (id: string, patch: Partial<Budget>) => void;
  deleteBudget: (id: string) => void;

  // assets / liabilities
  addAsset: (a: NewAsset) => string;
  updateAsset: (id: string, patch: Partial<Asset>) => void;
  deleteAsset: (id: string) => void;
  addLiability: (l: NewLiability) => string;
  updateLiability: (id: string, patch: Partial<Liability>) => void;
  deleteLiability: (id: string) => void;

  // goals
  addGoal: (g: NewGoal) => string;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  contributeGoal: (id: string, amount: number) => void;

  // recurring
  addRecurring: (r: NewRecurring) => string;
  updateRecurring: (id: string, patch: Partial<RecurringRule>) => void;
  deleteRecurring: (id: string) => void;
  postRecurring: (id: string) => void; // create one transaction now, advance
  runDueRecurring: () => number; // auto-create all due (Pro); returns count
}

function txFromRule(rule: RecurringRule, occurredOn: string): Transaction {
  return {
    id: uid("txn"),
    type: rule.type,
    amount: rule.amount,
    accountId: rule.accountId,
    toAccountId: rule.type === "transfer" ? rule.toAccountId ?? null : null,
    categoryId: rule.type === "transfer" ? null : rule.categoryId ?? null,
    occurredOn,
    notes: rule.notes,
    tags: ["berulang"],
    isRecurring: true,
    createdAt: new Date().toISOString(),
  };
}

// `set` is zustand's setter; typed loosely here to avoid overload friction.
function patchData(
  set: (fn: any) => void,
  mutate: (d: AppData) => AppData,
) {
  set((s: StoreState) => ({ data: mutate(s.data) }));
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      authenticated: false,
      data: createSeedData(),

      loginDemo: () =>
        set({ authenticated: true, data: createSeedData() }),

      loginEmail: (email) =>
        set((s) => ({
          authenticated: true,
          data: { ...s.data, profile: { ...s.data.profile, email } },
        })),

      signup: (name, email) => {
        const profile: Profile = {
          id: uid("user"),
          name,
          email,
          currency: "IDR",
          monthlyIncome: 0,
          budgetCycleDay: 1,
          primaryGoal: "control_spending",
          plan: "free",
          onboarded: false,
        };
        set({ authenticated: true, data: createEmptyData(profile) });
      },

      logout: () => set({ authenticated: false }),

      resetDemo: () => set({ data: createSeedData() }),

      updateProfile: (patch) =>
        patchData(set, (d) => ({ ...d, profile: { ...d.profile, ...patch } })),

      completeOnboarding: (patch) =>
        patchData(set, (d) => ({
          ...d,
          profile: { ...d.profile, ...patch, onboarded: true },
        })),

      setPlan: (plan) =>
        patchData(set, (d) => ({ ...d, profile: { ...d.profile, plan } })),

      // accounts -----------------------------------------------------------
      addAccount: (a) => {
        const id = uid("acc");
        patchData(set, (d) => ({
          ...d,
          accounts: [
            ...d.accounts,
            { ...a, id, createdAt: new Date().toISOString() },
          ],
        }));
        return id;
      },
      updateAccount: (id, patch) =>
        patchData(set, (d) => ({
          ...d,
          accounts: d.accounts.map((x) =>
            x.id === id ? { ...x, ...patch } : x,
          ),
        })),
      deleteAccount: (id) =>
        patchData(set, (d) => ({
          ...d,
          accounts: d.accounts.filter((x) => x.id !== id),
          // remove transactions referencing the deleted account
          transactions: d.transactions.filter(
            (t) => t.accountId !== id && t.toAccountId !== id,
          ),
        })),
      toggleArchiveAccount: (id) =>
        patchData(set, (d) => ({
          ...d,
          accounts: d.accounts.map((x) =>
            x.id === id ? { ...x, isArchived: !x.isArchived } : x,
          ),
        })),

      // categories ---------------------------------------------------------
      addCategory: (c) => {
        const id = uid("cat");
        patchData(set, (d) => ({
          ...d,
          categories: [...d.categories, { ...c, id, isDefault: false }],
        }));
        return id;
      },
      updateCategory: (id, patch) =>
        patchData(set, (d) => ({
          ...d,
          categories: d.categories.map((x) =>
            x.id === id ? { ...x, ...patch } : x,
          ),
        })),
      deleteCategory: (id) =>
        patchData(set, (d) => ({
          ...d,
          categories: d.categories.filter((x) => x.id !== id),
          transactions: d.transactions.map((t) =>
            t.categoryId === id ? { ...t, categoryId: null } : t,
          ),
          budgets: d.budgets.filter((b) => b.categoryId !== id),
        })),

      // transactions -------------------------------------------------------
      addTransaction: (t) => {
        const id = uid("txn");
        patchData(set, (d) => ({
          ...d,
          transactions: [
            { ...t, id, createdAt: new Date().toISOString() },
            ...d.transactions,
          ],
        }));
        return id;
      },
      updateTransaction: (id, patch) =>
        patchData(set, (d) => ({
          ...d,
          transactions: d.transactions.map((x) =>
            x.id === id ? { ...x, ...patch } : x,
          ),
        })),
      deleteTransaction: (id) =>
        patchData(set, (d) => ({
          ...d,
          transactions: d.transactions.filter((x) => x.id !== id),
        })),

      // budgets ------------------------------------------------------------
      addBudget: (b) => {
        const id = uid("bud");
        patchData(set, (d) => ({ ...d, budgets: [...d.budgets, { ...b, id }] }));
        return id;
      },
      updateBudget: (id, patch) =>
        patchData(set, (d) => ({
          ...d,
          budgets: d.budgets.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        })),
      deleteBudget: (id) =>
        patchData(set, (d) => ({
          ...d,
          budgets: d.budgets.filter((x) => x.id !== id),
        })),

      // assets / liabilities ----------------------------------------------
      addAsset: (a) => {
        const id = uid("ast");
        patchData(set, (d) => ({ ...d, assets: [...d.assets, { ...a, id }] }));
        return id;
      },
      updateAsset: (id, patch) =>
        patchData(set, (d) => ({
          ...d,
          assets: d.assets.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        })),
      deleteAsset: (id) =>
        patchData(set, (d) => ({
          ...d,
          assets: d.assets.filter((x) => x.id !== id),
        })),
      addLiability: (l) => {
        const id = uid("lia");
        patchData(set, (d) => ({
          ...d,
          liabilities: [...d.liabilities, { ...l, id }],
        }));
        return id;
      },
      updateLiability: (id, patch) =>
        patchData(set, (d) => ({
          ...d,
          liabilities: d.liabilities.map((x) =>
            x.id === id ? { ...x, ...patch } : x,
          ),
        })),
      deleteLiability: (id) =>
        patchData(set, (d) => ({
          ...d,
          liabilities: d.liabilities.filter((x) => x.id !== id),
        })),

      // goals --------------------------------------------------------------
      addGoal: (g) => {
        const id = uid("goal");
        patchData(set, (d) => ({ ...d, goals: [...d.goals, { ...g, id }] }));
        return id;
      },
      updateGoal: (id, patch) =>
        patchData(set, (d) => ({
          ...d,
          goals: d.goals.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        })),
      deleteGoal: (id) =>
        patchData(set, (d) => ({
          ...d,
          goals: d.goals.filter((x) => x.id !== id),
        })),
      contributeGoal: (id, amount) =>
        patchData(set, (d) => ({
          ...d,
          goals: d.goals.map((x) =>
            x.id === id
              ? { ...x, currentAmount: x.currentAmount + amount }
              : x,
          ),
        })),

      // recurring -----------------------------------------------------------
      addRecurring: (r) => {
        const id = uid("rec");
        const nextDueOn = nextOnOrAfter(r.startDate, r.frequency, todayISO());
        patchData(set, (d) => ({
          ...d,
          recurringRules: [...d.recurringRules, { ...r, id, nextDueOn }],
        }));
        return id;
      },
      updateRecurring: (id, patch) =>
        patchData(set, (d) => ({
          ...d,
          recurringRules: d.recurringRules.map((x) =>
            x.id === id ? { ...x, ...patch } : x,
          ),
        })),
      deleteRecurring: (id) =>
        patchData(set, (d) => ({
          ...d,
          recurringRules: d.recurringRules.filter((x) => x.id !== id),
        })),
      postRecurring: (id) =>
        patchData(set, (d) => {
          const rule = d.recurringRules.find((x) => x.id === id);
          if (!rule) return d;
          const tx = txFromRule(rule, rule.nextDueOn);
          return {
            ...d,
            transactions: [tx, ...d.transactions],
            recurringRules: d.recurringRules.map((x) =>
              x.id === id
                ? { ...x, nextDueOn: stepISO(x.nextDueOn, x.frequency) }
                : x,
            ),
          };
        }),
      runDueRecurring: () => {
        const state = get();
        if (state.data.profile.plan !== "pro") return 0;
        const today = todayISO();
        let created = 0;
        patchData(set, (d) => {
          const newTx: Transaction[] = [];
          const rules = d.recurringRules.map((rule) => {
            if (!rule.autoCreate) return rule;
            let r = rule;
            let guard = 0;
            while (isRuleDue(r, today) && guard++ < 60) {
              newTx.push(txFromRule(r, r.nextDueOn));
              created++;
              r = { ...r, nextDueOn: stepISO(r.nextDueOn, r.frequency) };
            }
            return r;
          });
          return {
            ...d,
            transactions: [...newTx, ...d.transactions],
            recurringRules: rules,
          };
        });
        return created;
      },
    }),
    {
      name: "moneygement-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ authenticated: s.authenticated, data: s.data }),
      // Backfill any data keys added after a user's state was persisted so
      // older saved state never crashes newer code (e.g. recurringRules).
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<StoreState>;
        return {
          ...current,
          ...p,
          data: { ...current.data, ...(p.data ?? {}) },
        };
      },
      onRehydrateStorage: () => () => {
        useStore.setState({ hydrated: true });
      },
    },
  ),
);
