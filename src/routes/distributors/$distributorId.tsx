import * as React from "react"
import { Link, createFileRoute } from "@tanstack/react-router"
import {
  ArrowLeft,
  ArrowLeftRight,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import {
  calculateInvoiceTotals,
  formatINR,
  formatNumber,
  getDistributorTotals,
  getInitials,
} from "@/lib/demo-data"
import { useDemoStore } from "@/lib/demo-store"

export const Route = createFileRoute("/distributors/$distributorId")({
  component: DistributorDetailPage,
})

function DistributorDetailPage() {
  const { distributorId } = Route.useParams()
  const { state, dispatchStock } = useDemoStore()

  const distributor = state.distributors.find((d) => d.id === distributorId)
  const [supplyOpen, setSupplyOpen] = React.useState(false)
  const [productId, setProductId] = React.useState(state.products[0]?.id ?? "")
  const [quantity, setQuantity] = React.useState("50")
  const [notes, setNotes] = React.useState("")

  if (!distributor) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" nativeButton={false} render={<Link to="/distributors" />}>
          <ArrowLeft className="size-4" />
          Back to Distributors
        </Button>
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Distributor account not found.
          </CardContent>
        </Card>
      </div>
    )
  }

  const totals = getDistributorTotals(distributor)
  const distributorInvoices = state.invoices.filter(
    (inv) => inv.distributorId === distributor.id
  )
  const distributorPayments = state.payments.filter(
    (pay) => pay.distributorId === distributor.id
  )

  const handleQuickSupply = (e: React.FormEvent) => {
    e.preventDefault()
    const result = dispatchStock({
      distributorId: distributor.id,
      productId,
      quantity: Number(quantity),
      notes: notes.trim() || "Direct dispatch from distributor profile",
      sendWhatsApp: true,
    })
    if (!result.ok) {
      toast.add({
        title: "Cannot dispatch stock",
        description: result.error,
        type: "error",
      })
      return
    }
    toast.add({
      title: `Dispatched ${quantity} units`,
      description: `Challan ${result.dispatch?.challanNo} generated & WhatsApp notification sent.`,
      type: "success",
    })
    setSupplyOpen(false)
    setNotes("")
    setQuantity("50")
  }

  return (
    <div className="space-y-6">
      {/* Back + Header */}
      <div className="space-y-4">
        <Button variant="ghost" size="sm" nativeButton={false} render={<Link to="/distributors" />}>
          <ArrowLeft className="size-4" />
          Back to Distributors
        </Button>

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <Avatar className="size-12">
              <AvatarFallback className="bg-primary/10 text-base font-semibold text-primary">
                {getInitials(distributor.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold tracking-tight">
                  {distributor.name}
                </h2>
                <Badge
                  variant="outline"
                  className={
                    distributor.status === "active"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "border-zinc-500/30 bg-zinc-500/10 text-zinc-700 dark:text-zinc-300"
                  }
                >
                  {distributor.status === "active" ? "Active" : "Inactive"}
                </Badge>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="font-mono">{distributor.code}</span>
                <span>GSTIN: {distributor.gstin}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3" />
                  {distributor.city}, {distributor.state}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="size-3" />
                  {distributor.phone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="size-3" />
                  {distributor.email}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() =>
                toast.add({
                  title: "WhatsApp stock summary sent",
                  description: `Statement sent to ${distributor.phone} (demo).`,
                  type: "success",
                })
              }
            >
              <MessageSquare className="size-4" />
              WhatsApp Summary
            </Button>
            <Button onClick={() => setSupplyOpen(true)}>
              <ArrowLeftRight className="size-4" />
              Supply Stock
            </Button>
          </div>
        </div>
      </div>

      {/* Stock Formula Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Stock Supplied</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatNumber(totals.supplied)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Distributor Sales</CardDescription>
            <CardTitle className="text-2xl text-emerald-600 tabular-nums dark:text-emerald-400">
              {formatNumber(totals.sold)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Approved Returns</CardDescription>
            <CardTitle className="text-2xl text-amber-600 tabular-nums dark:text-amber-400">
              {formatNumber(totals.returned)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-primary/30 bg-primary/[0.04]">
          <CardHeader className="pb-1">
            <CardDescription className="text-primary">
              Remaining Stock
            </CardDescription>
            <CardTitle className="text-2xl text-primary tabular-nums">
              {formatNumber(totals.remaining)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription>Outstanding Balance</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatINR(distributor.outstandingBalance)}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-[11px] text-muted-foreground">
            Credit limit: {formatINR(distributor.creditLimit)}
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="stock">
        <TabsList>
          <TabsTrigger value="stock">
            Product Stock Ledger ({distributor.stockItems.length})
          </TabsTrigger>
          <TabsTrigger value="invoices">
            GST Invoices ({distributorInvoices.length})
          </TabsTrigger>
          <TabsTrigger value="payments">
            Payments ({distributorPayments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stock" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Stock Breakdown by Product</CardTitle>
              <CardDescription>
                Exact tracking of quantities supplied, sold by distributor, returned, and currently remaining.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0 sm:px-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Supplied</TableHead>
                    <TableHead className="text-right">Sold</TableHead>
                    <TableHead className="text-right">Returned</TableHead>
                    <TableHead className="text-right">Remaining</TableHead>
                    <TableHead className="w-[180px]">Sell-Through</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {distributor.stockItems.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No stock dispatched to this distributor yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    distributor.stockItems.map((item) => {
                      const product = state.products.find(
                        (p) => p.id === item.productId
                      )
                      const remaining =
                        item.supplied - item.sold - item.returned
                      const pct =
                        item.supplied > 0
                          ? Math.round((item.sold / item.supplied) * 100)
                          : 0
                      return (
                        <TableRow key={item.productId}>
                          <TableCell>
                            <div className="font-medium">
                              {product?.name ?? item.productId}
                            </div>
                            <div className="font-mono text-[11px] text-muted-foreground">
                              {product?.sku} • {product?.unit}
                            </div>
                          </TableCell>
                          <TableCell className="text-right font-medium tabular-nums">
                            {formatNumber(item.supplied)}
                          </TableCell>
                          <TableCell className="text-right font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                            {formatNumber(item.sold)}
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground tabular-nums">
                            {formatNumber(item.returned)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="secondary" className="font-semibold tabular-nums">
                              {formatNumber(remaining)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Progress value={pct} className="h-1.5 flex-1" />
                              <span className="w-9 text-right text-xs text-muted-foreground tabular-nums">
                                {pct}%
                              </span>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices" className="mt-4">
          <Card>
            <CardContent className="px-0 pt-6 sm:px-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice No.</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Tax Type</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {distributorInvoices.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No GST invoices recorded yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    distributorInvoices.map((inv) => {
                      const calc = calculateInvoiceTotals(inv)
                      return (
                        <TableRow key={inv.id}>
                          <TableCell className="font-mono font-medium">
                            {inv.invoiceNo}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {inv.date}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {inv.isInterState ? "IGST" : "CGST + SGST"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-medium tabular-nums">
                            {formatINR(calc.grandTotal)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                inv.paymentStatus === "paid"
                                  ? "default"
                                  : "secondary"
                              }
                              className="capitalize"
                            >
                              {inv.paymentStatus}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="mt-4">
          <Card>
            <CardContent className="px-0 pt-6 sm:px-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {distributorPayments.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No payments recorded yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    distributorPayments.map((pay) => (
                      <TableRow key={pay.id}>
                        <TableCell className="font-mono text-xs font-medium">
                          {pay.referenceNo}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {pay.date}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{pay.mode}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {formatINR(pay.amount)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className="capitalize"
                          >
                            {pay.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Supply Stock Modal */}
      <Dialog open={supplyOpen} onOpenChange={setSupplyOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Supply Stock to {distributor.name}</DialogTitle>
            <DialogDescription>
              Deducts from central warehouse and adds directly to this distributor&apos;s stock ledger.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleQuickSupply} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="quick-prod">Product</Label>
              <NativeSelect
                id="quick-prod"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full"
              >
                {state.products.map((p) => (
                  <NativeSelectOption key={p.id} value={p.id}>
                    {p.name} ({p.warehouseStock} avail.)
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="quick-qty">Quantity</Label>
              <Input
                id="quick-qty"
                type="number"
                min={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="quick-notes">Dispatch Note</Label>
              <Input
                id="quick-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Sent via transport LR #4412"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSupplyOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Dispatch &amp; Notify</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
