import * as React from "react"
import {
  INITIAL_DEMO_STATE,
  type DemoState,
  type DispatchRecord,
  type Distributor,
  type PaymentRecord,
  type Product,
  type StockMovementType,
} from "./demo-data"

interface DemoContextValue {
  state: DemoState
  addProduct: (input: Omit<Product, "id" | "updatedAt">) => void
  adjustStock: (
    productId: string,
    type: Extract<StockMovementType, "stock_in" | "adjustment" | "damage">,
    quantity: number,
    reason: string
  ) => void
  addDistributor: (
    input: Omit<
      Distributor,
      "id" | "code" | "joinedAt" | "lastActivity" | "stockItems" | "outstandingBalance"
    >
  ) => void
  toggleDistributorStatus: (distributorId: string) => void
  dispatchStock: (input: {
    distributorId: string
    productId: string
    quantity: number
    notes: string
    sendWhatsApp: boolean
  }) => { ok: boolean; error?: string; dispatch?: DispatchRecord }
  recordPayment: (input: Omit<PaymentRecord, "id" | "date">) => void
  resolveReturn: (
    returnId: string,
    decision: "approved" | "rejected",
    verificationNote: string
  ) => void
  resetDemoData: () => void
}

const DemoContext = React.createContext<DemoContextValue | null>(null)

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<DemoState>(INITIAL_DEMO_STATE)

  const addProduct = React.useCallback(
    (input: Omit<Product, "id" | "updatedAt">) => {
      const id = `prod-${Date.now()}`
      setState((prev) => ({
        ...prev,
        products: [
          {
            ...input,
            id,
            updatedAt: todayIso(),
          },
          ...prev.products,
        ],
        stockLogs: [
          {
            id: `log-${Date.now()}`,
            productId: id,
            type: "stock_in",
            quantityChange: input.warehouseStock,
            reason: `New SKU added (${input.sku})`,
            date: todayIso(),
          },
          ...prev.stockLogs,
        ],
      }))
    },
    []
  )

  const adjustStock = React.useCallback(
    (
      productId: string,
      type: Extract<StockMovementType, "stock_in" | "adjustment" | "damage">,
      quantity: number,
      reason: string
    ) => {
      const delta = type === "damage" ? -Math.abs(quantity) : quantity
      setState((prev) => ({
        ...prev,
        products: prev.products.map((product) =>
          product.id === productId
            ? {
                ...product,
                warehouseStock: Math.max(0, product.warehouseStock + delta),
                updatedAt: todayIso(),
              }
            : product
        ),
        stockLogs: [
          {
            id: `log-${Date.now()}`,
            productId,
            type,
            quantityChange: delta,
            reason,
            date: todayIso(),
          },
          ...prev.stockLogs,
        ],
      }))
    },
    []
  )

  const addDistributor = React.useCallback(
    (
      input: Omit<
        Distributor,
        "id" | "code" | "joinedAt" | "lastActivity" | "stockItems" | "outstandingBalance"
      >
    ) => {
      setState((prev) => {
        const nextNum = prev.distributors.length + 1
        const code = `DIST-${String(nextNum).padStart(3, "0")}`
        const newDist: Distributor = {
          ...input,
          id: `dist-${Date.now()}`,
          code,
          joinedAt: todayIso(),
          lastActivity: "Just added",
          outstandingBalance: 0,
          stockItems: [],
        }
        return {
          ...prev,
          distributors: [newDist, ...prev.distributors],
        }
      })
    },
    []
  )

  const toggleDistributorStatus = React.useCallback((distributorId: string) => {
    setState((prev) => ({
      ...prev,
      distributors: prev.distributors.map((d) =>
        d.id === distributorId
          ? {
              ...d,
              status: d.status === "active" ? "inactive" : "active",
              lastActivity: "Status updated just now",
            }
          : d
      ),
    }))
  }, [])

  const dispatchStock = React.useCallback(
    (input: {
      distributorId: string
      productId: string
      quantity: number
      notes: string
      sendWhatsApp: boolean
    }) => {
      const product = state.products.find((p) => p.id === input.productId)
      const distributor = state.distributors.find((d) => d.id === input.distributorId)
      if (!product || !distributor) {
        return { ok: false, error: "Invalid product or distributor selected." }
      }
      if (input.quantity <= 0) {
        return { ok: false, error: "Quantity must be greater than 0." }
      }
      if (input.quantity > product.warehouseStock) {
        return {
          ok: false,
          error: `Only ${product.warehouseStock} ${product.unit} available in warehouse.`,
        }
      }

      const challanNo = `DC/2026-27/${String(419 + state.dispatches.length).padStart(4, "0")}`
      const dispatch: DispatchRecord = {
        id: `dsp-${Date.now()}`,
        challanNo,
        distributorId: input.distributorId,
        productId: input.productId,
        quantity: input.quantity,
        unitPrice: product.unitPrice,
        date: todayIso(),
        notes: input.notes || "Stock dispatched from central warehouse",
        whatsappSent: input.sendWhatsApp,
      }

      const dispatchValue = input.quantity * product.unitPrice * (1 + product.gstRate / 100)

      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === product.id
            ? {
                ...p,
                warehouseStock: p.warehouseStock - input.quantity,
                updatedAt: todayIso(),
              }
            : p
        ),
        distributors: prev.distributors.map((d) => {
          if (d.id !== distributor.id) return d
          const exists = d.stockItems.some((item) => item.productId === product.id)
          const stockItems = exists
            ? d.stockItems.map((item) =>
                item.productId === product.id
                  ? { ...item, supplied: item.supplied + input.quantity }
                  : item
              )
            : [
                ...d.stockItems,
                { productId: product.id, supplied: input.quantity, sold: 0, returned: 0 },
              ]
          return {
            ...d,
            stockItems,
            outstandingBalance: Math.round(d.outstandingBalance + dispatchValue),
            lastActivity: "Stock received just now",
          }
        }),
        dispatches: [dispatch, ...prev.dispatches],
        stockLogs: [
          {
            id: `log-${Date.now()}`,
            productId: product.id,
            type: "dispatch",
            quantityChange: -input.quantity,
            reason: `Dispatched to ${distributor.name} (${challanNo})`,
            date: todayIso(),
          },
          ...prev.stockLogs,
        ],
      }))

      return { ok: true, dispatch }
    },
    [state.dispatches.length, state.distributors, state.products]
  )

  const recordPayment = React.useCallback((input: Omit<PaymentRecord, "id" | "date">) => {
    setState((prev) => ({
      ...prev,
      payments: [
        {
          ...input,
          id: `pay-${Date.now()}`,
          date: todayIso(),
        },
        ...prev.payments,
      ],
      distributors:
        input.status === "success"
          ? prev.distributors.map((d) =>
              d.id === input.distributorId
                ? {
                    ...d,
                    outstandingBalance: Math.max(0, d.outstandingBalance - input.amount),
                    lastActivity: "Payment recorded just now",
                  }
                : d
            )
          : prev.distributors,
    }))
  }, [])

  const resolveReturn = React.useCallback(
    (returnId: string, decision: "approved" | "rejected", verificationNote: string) => {
      setState((prev) => {
        const ret = prev.returns.find((r) => r.id === returnId)
        if (!ret || ret.status !== "pending") return prev

        return {
          ...prev,
          returns: prev.returns.map((r) =>
            r.id === returnId
              ? {
                  ...r,
                  status: decision,
                  resolvedAt: todayIso(),
                  verificationNote,
                }
              : r
          ),
          products:
            decision === "approved"
              ? prev.products.map((p) =>
                  p.id === ret.productId
                    ? {
                        ...p,
                        warehouseStock: p.warehouseStock + ret.quantity,
                        updatedAt: todayIso(),
                      }
                    : p
                )
              : prev.products,
          distributors:
            decision === "approved"
              ? prev.distributors.map((d) => {
                  if (d.id !== ret.distributorId) return d
                  return {
                    ...d,
                    stockItems: d.stockItems.map((item) =>
                      item.productId === ret.productId
                        ? { ...item, returned: item.returned + ret.quantity }
                        : item
                    ),
                    lastActivity: "Return approved just now",
                  }
                })
              : prev.distributors,
          stockLogs:
            decision === "approved"
              ? [
                  {
                    id: `log-${Date.now()}`,
                    productId: ret.productId,
                    type: "return_in",
                    quantityChange: ret.quantity,
                    reason: `Approved return ${ret.requestNo}`,
                    date: todayIso(),
                  },
                  ...prev.stockLogs,
                ]
              : prev.stockLogs,
        }
      })
    },
    []
  )

  const resetDemoData = React.useCallback(() => {
    setState(INITIAL_DEMO_STATE)
  }, [])

  const value = React.useMemo(
    () => ({
      state,
      addProduct,
      adjustStock,
      addDistributor,
      toggleDistributorStatus,
      dispatchStock,
      recordPayment,
      resolveReturn,
      resetDemoData,
    }),
    [
      state,
      addProduct,
      adjustStock,
      addDistributor,
      toggleDistributorStatus,
      dispatchStock,
      recordPayment,
      resolveReturn,
      resetDemoData,
    ]
  )

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemoStore() {
  const ctx = React.useContext(DemoContext)
  if (!ctx) {
    throw new Error("useDemoStore must be used inside DemoProvider")
  }
  return ctx
}
