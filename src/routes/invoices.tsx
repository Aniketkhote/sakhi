import * as React from "react"
import { createFileRoute } from "@tanstack/react-router"
import {
  Eye,
  FileText,
  MessageSquare,
  Printer,
  Search,
} from "lucide-react"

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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import {
  COMPANY_INFO,
  calculateInvoiceTotals,
  formatINR,
  type Invoice,
} from "@/lib/demo-data"
import { useDemoStore } from "@/lib/demo-store"

export const Route = createFileRoute("/invoices")({ component: InvoicesPage })

function InvoicesPage() {
  const { state } = useDemoStore()
  const [query, setQuery] = React.useState("")
  const [selectedInvoice, setSelectedInvoice] = React.useState<Invoice | null>(
    null
  )

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.invoices.filter((inv) => {
      const dist = state.distributors.find((d) => d.id === inv.distributorId)
      if (!q) return true
      return (
        inv.invoiceNo.toLowerCase().includes(q) ||
        dist?.name.toLowerCase().includes(q) ||
        dist?.gstin.toLowerCase().includes(q)
      )
    })
  }, [state.invoices, state.distributors, query])

  const summary = state.invoices.reduce(
    (acc, inv) => {
      const t = calculateInvoiceTotals(inv)
      acc.taxable += t.taxableValue
      acc.tax += t.totalTax
      acc.total += t.grandTotal
      acc.paid += inv.paidAmount
      return acc
    },
    { taxable: 0, tax: 0, total: 0, paid: 0 }
  )

  const selectedDistributor = selectedInvoice
    ? state.distributors.find((d) => d.id === selectedInvoice.distributorId)
    : undefined
  const selectedTotals = selectedInvoice
    ? calculateInvoiceTotals(selectedInvoice)
    : undefined

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          GST Billing &amp; Invoices
        </h2>
        <p className="text-sm text-muted-foreground">
          Review generated GST sales invoices with HSN codes, CGST/SGST/IGST splits, PDF preview, and WhatsApp sharing.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Billed (Incl. GST)</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatINR(summary.total)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Taxable Value</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatINR(summary.taxable)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total GST Collected</CardDescription>
            <CardTitle className="text-2xl text-primary tabular-nums">
              {formatINR(summary.tax)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Payment Received</CardDescription>
            <CardTitle className="text-2xl text-emerald-600 tabular-nums dark:text-emerald-400">
              {formatINR(summary.paid)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search invoice no., distributor, GSTIN..."
              className="pl-8"
            />
          </div>
        </CardHeader>
        <CardContent className="px-0 sm:px-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice No.</TableHead>
                <TableHead>Distributor</TableHead>
                <TableHead>Date / Due</TableHead>
                <TableHead>GST Split</TableHead>
                <TableHead className="text-right">Taxable</TableHead>
                <TableHead className="text-right">Grand Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((inv) => {
                const dist = state.distributors.find(
                  (d) => d.id === inv.distributorId
                )
                const calc = calculateInvoiceTotals(inv)
                return (
                  <TableRow key={inv.id}>
                    <TableCell className="font-mono text-xs font-medium">
                      {inv.invoiceNo}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{dist?.name}</div>
                      <div className="font-mono text-[10px] text-muted-foreground">
                        {dist?.gstin}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">
                      <div>{inv.date}</div>
                      <div className="text-muted-foreground">
                        Due {inv.dueDate}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[11px]">
                        {inv.isInterState ? "IGST" : "CGST + SGST"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatINR(calc.taxableValue)}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {formatINR(calc.grandTotal)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          inv.paymentStatus === "paid"
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 capitalize dark:text-emerald-400"
                            : inv.paymentStatus === "partial"
                              ? "border-amber-500/30 bg-amber-500/10 text-amber-700 capitalize dark:text-amber-400"
                              : "border-rose-500/30 bg-rose-500/10 text-rose-700 capitalize dark:text-rose-400"
                        }
                      >
                        {inv.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => setSelectedInvoice(inv)}
                        >
                          <Eye className="size-3" />
                          Preview
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          title="Share via WhatsApp"
                          onClick={() =>
                            toast.add({
                              title: "Invoice PDF shared via WhatsApp",
                              description: `${inv.invoiceNo} sent to ${dist?.phone} (demo).`,
                              type: "success",
                            })
                          }
                        >
                          <MessageSquare className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Printable GST Tax Invoice Modal */}
      <Dialog
        open={Boolean(selectedInvoice)}
        onOpenChange={(open) => !open && setSelectedInvoice(null)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="size-4 text-primary" />
              Tax Invoice Preview
            </DialogTitle>
          </DialogHeader>

          {selectedInvoice && selectedDistributor && selectedTotals && (
            <div className="rounded-xl border bg-white p-6 text-xs text-zinc-900">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-emerald-700">
                    {COMPANY_INFO.name}
                  </h3>
                  <p className="mt-1 max-w-xs text-zinc-600">
                    {COMPANY_INFO.address}
                  </p>
                  <p className="mt-1 font-mono text-[11px]">
                    GSTIN: {COMPANY_INFO.gstin}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold tracking-wider text-emerald-700 uppercase">
                    Tax Invoice
                  </span>
                  <p className="mt-2 font-mono text-sm font-bold">
                    {selectedInvoice.invoiceNo}
                  </p>
                  <p className="text-zinc-600">
                    Date: {selectedInvoice.date}
                  </p>
                  <p className="text-zinc-600">
                    Due Date: {selectedInvoice.dueDate}
                  </p>
                </div>
              </div>

              <Separator className="my-4 bg-zinc-200" />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                    Bill To
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    {selectedDistributor.name}
                  </p>
                  <p className="text-zinc-600">
                    {selectedDistributor.city}, {selectedDistributor.state}
                  </p>
                  <p className="font-mono text-[11px]">
                    GSTIN: {selectedDistributor.gstin}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-[10px] font-semibold tracking-wider text-zinc-500 uppercase">
                    Place of Supply
                  </p>
                  <p className="mt-1 font-medium">
                    {selectedInvoice.placeOfSupply}
                  </p>
                  <p className="text-zinc-600">
                    {selectedInvoice.isInterState
                      ? "Inter-State Supply (IGST)"
                      : "Intra-State Supply (CGST + SGST)"}
                  </p>
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-lg border border-zinc-200">
                <table className="w-full text-left">
                  <thead className="bg-zinc-50 text-[11px] text-zinc-600">
                    <tr>
                      <th className="p-2.5">Description</th>
                      <th className="p-2.5">HSN</th>
                      <th className="p-2.5 text-right">Qty</th>
                      <th className="p-2.5 text-right">Rate</th>
                      <th className="p-2.5 text-right">GST</th>
                      <th className="p-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200">
                    {selectedInvoice.items.map((item) => (
                      <tr key={item.productId}>
                        <td className="p-2.5 font-medium">
                          {item.productName}
                        </td>
                        <td className="p-2.5 font-mono text-[11px] text-zinc-600">
                          {item.hsnCode}
                        </td>
                        <td className="p-2.5 text-right tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="p-2.5 text-right tabular-nums">
                          {formatINR(item.unitPrice)}
                        </td>
                        <td className="p-2.5 text-right tabular-nums">
                          {item.gstRate}%
                        </td>
                        <td className="p-2.5 text-right font-medium tabular-nums">
                          {formatINR(item.quantity * item.unitPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex justify-end">
                <div className="w-full max-w-[260px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-zinc-600">Taxable Value</span>
                    <span className="tabular-nums">
                      {formatINR(selectedTotals.taxableValue)}
                    </span>
                  </div>
                  {selectedInvoice.isInterState ? (
                    <div className="flex justify-between">
                      <span className="text-zinc-600">IGST</span>
                      <span className="tabular-nums">
                        {formatINR(selectedTotals.igst)}
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between">
                        <span className="text-zinc-600">CGST</span>
                        <span className="tabular-nums">
                          {formatINR(selectedTotals.cgst)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-600">SGST</span>
                        <span className="tabular-nums">
                          {formatINR(selectedTotals.sgst)}
                        </span>
                      </div>
                    </>
                  )}
                  <Separator className="my-1 bg-zinc-200" />
                  <div className="flex justify-between text-sm font-bold">
                    <span>Grand Total</span>
                    <span className="tabular-nums">
                      {formatINR(selectedTotals.grandTotal)}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-6 text-[10px] text-zinc-500">
                Note: This is a computer-generated demo GST invoice format. Final tax rules and templates will be configured with the client&apos;s accountant.
              </p>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                if (!selectedInvoice) return
                toast.add({
                  title: "Sent via WhatsApp",
                  description: `${selectedInvoice.invoiceNo} shared with ${selectedDistributor?.name}.`,
                  type: "success",
                })
              }}
            >
              <MessageSquare className="size-4" />
              Share on WhatsApp
            </Button>
            <Button
              onClick={() => {
                toast.add({
                  title: "Opening print / PDF view",
                  type: "info",
                })
                window.print()
              }}
            >
              <Printer className="size-4" />
              Print / Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
