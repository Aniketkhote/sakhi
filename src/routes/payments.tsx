import * as React from "react"
import { createFileRoute } from "@tanstack/react-router"
import { CreditCard, Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { formatINR, type PaymentRecord } from "@/lib/demo-data"
import { useDemoStore } from "@/lib/demo-store"

export const Route = createFileRoute("/payments")({ component: PaymentsPage })

function PaymentsPage() {
  const { state, recordPayment } = useDemoStore()
  const [open, setOpen] = React.useState(false)

  const [distributorId, setDistributorId] = React.useState(
    state.distributors[0]?.id ?? ""
  )
  const [amount, setAmount] = React.useState("25000")
  const [mode, setMode] = React.useState<PaymentRecord["mode"]>("UPI")
  const [referenceNo, setReferenceNo] = React.useState("")
  const [notes, setNotes] = React.useState("")

  const totalReceived = state.payments
    .filter((p) => p.status === "success")
    .reduce((sum, p) => sum + p.amount, 0)
  const pendingAmount = state.payments
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + p.amount, 0)
  const outstandingTotal = state.distributors.reduce(
    (sum, d) => sum + d.outstandingBalance,
    0
  )

  const handleRecord = (e: React.FormEvent) => {
    e.preventDefault()
    const numAmount = Number(amount)
    if (!numAmount || numAmount <= 0) return
    const ref =
      referenceNo.trim() ||
      `${mode === "Razorpay" ? "RZP_" : mode === "UPI" ? "UPI" : "TXN"}${Date.now().toString().slice(-8)}`
    const dist = state.distributors.find((d) => d.id === distributorId)

    recordPayment({
      distributorId,
      amount: numAmount,
      mode,
      referenceNo: ref,
      status: "success",
      notes: notes.trim() || "Recorded via Admin Panel",
    })
    toast.add({
      title: "Payment recorded",
      description: `${formatINR(numAmount)} received from ${dist?.name} (${ref}).`,
      type: "success",
    })
    setOpen(false)
    setReferenceNo("")
    setNotes("")
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Payments &amp; Reconciliation
          </h2>
          <p className="text-sm text-muted-foreground">
            Track online gateway payments, UPI/NEFT settlements, partial payments, and outstanding distributor balances.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="size-4" />
          Record Payment
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Collected</CardDescription>
            <CardTitle className="text-2xl text-emerald-600 tabular-nums dark:text-emerald-400">
              {formatINR(totalReceived)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Confirmed transactions in demo
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Clearance</CardDescription>
            <CardTitle className="text-2xl text-amber-600 tabular-nums dark:text-amber-400">
              {formatINR(pendingAmount)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Cheques &amp; pending gateway callbacks
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Outstanding</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatINR(outstandingTotal)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Receivable across all distributors
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transaction History</CardTitle>
          <CardDescription>
            Includes Razorpay online payments, UPI, NEFT/RTGS, and cheques
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 sm:px-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference No.</TableHead>
                <TableHead>Distributor</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.payments.map((pay) => {
                const dist = state.distributors.find(
                  (d) => d.id === pay.distributorId
                )
                return (
                  <TableRow key={pay.id}>
                    <TableCell className="font-mono text-xs font-medium">
                      {pay.referenceNo}
                    </TableCell>
                    <TableCell className="font-medium">{dist?.name}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {pay.date}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="gap-1">
                        <CreditCard className="size-3" />
                        {pay.mode}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {formatINR(pay.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          pay.status === "success"
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 capitalize dark:text-emerald-400"
                            : pay.status === "pending"
                              ? "border-amber-500/30 bg-amber-500/10 text-amber-700 capitalize dark:text-amber-400"
                              : "border-rose-500/30 bg-rose-500/10 text-rose-700 capitalize dark:text-rose-400"
                        }
                      >
                        {pay.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                      {pay.notes}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record Distributor Payment</DialogTitle>
            <DialogDescription>
              Automatically deducts from the distributor&apos;s outstanding balance.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRecord} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="pay-dist">Distributor</Label>
              <NativeSelect
                id="pay-dist"
                value={distributorId}
                onChange={(e) => setDistributorId(e.target.value)}
                className="w-full"
              >
                {state.distributors.map((d) => (
                  <NativeSelectOption key={d.id} value={d.id}>
                    {d.name} (Due: {formatINR(d.outstandingBalance)})
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pay-amt">Amount (₹)</Label>
                <Input
                  id="pay-amt"
                  type="number"
                  min={1}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pay-mode">Payment Mode</Label>
                <NativeSelect
                  id="pay-mode"
                  value={mode}
                  onChange={(e) =>
                    setMode(e.target.value as PaymentRecord["mode"])
                  }
                  className="w-full"
                >
                  <NativeSelectOption value="UPI">UPI</NativeSelectOption>
                  <NativeSelectOption value="Razorpay">
                    Razorpay Gateway
                  </NativeSelectOption>
                  <NativeSelectOption value="NEFT/RTGS">
                    NEFT / RTGS
                  </NativeSelectOption>
                  <NativeSelectOption value="Cheque">Cheque</NativeSelectOption>
                  <NativeSelectOption value="Cash">Cash</NativeSelectOption>
                </NativeSelect>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pay-ref">Reference / UTR No.</Label>
              <Input
                id="pay-ref"
                value={referenceNo}
                onChange={(e) => setReferenceNo(e.target.value)}
                placeholder="Auto-generated if left blank"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pay-notes">Notes</Label>
              <Input
                id="pay-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Partial settlement against December billing"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save Payment</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
