import * as React from "react"
import { Link, createFileRoute } from "@tanstack/react-router"
import {
  ArrowRight,
  CheckCircle2,
  MessageSquare,
  Send,
  Truck,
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
import { Checkbox } from "@/components/ui/checkbox"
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
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { formatINR, formatNumber } from "@/lib/demo-data"
import { useDemoStore } from "@/lib/demo-store"

export const Route = createFileRoute("/distribution")({
  component: DistributionPage,
})

function DistributionPage() {
  const { state, dispatchStock } = useDemoStore()

  const activeDistributors = state.distributors.filter(
    (d) => d.status === "active"
  )
  const [distributorId, setDistributorId] = React.useState(
    activeDistributors[0]?.id ?? ""
  )
  const [productId, setProductId] = React.useState(state.products[0]?.id ?? "")
  const [quantity, setQuantity] = React.useState("100")
  const [notes, setNotes] = React.useState("")
  const [sendWhatsApp, setSendWhatsApp] = React.useState(true)

  const selectedProduct = state.products.find((p) => p.id === productId)
  const selectedDistributor = state.distributors.find(
    (d) => d.id === distributorId
  )
  const numericQty = Math.max(0, Number(quantity) || 0)
  const taxableValue = selectedProduct ? numericQty * selectedProduct.unitPrice : 0
  const gstAmount = selectedProduct
    ? (taxableValue * selectedProduct.gstRate) / 100
    : 0
  const grandTotal = taxableValue + gstAmount

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault()
    const result = dispatchStock({
      distributorId,
      productId,
      quantity: numericQty,
      notes: notes.trim(),
      sendWhatsApp,
    })
    if (!result.ok) {
      toast.add({
        title: "Dispatch failed",
        description: result.error,
        type: "error",
      })
      return
    }
    toast.add({
      title: `Challan ${result.dispatch?.challanNo} created`,
      description: `${numericQty} units dispatched to ${selectedDistributor?.name}${sendWhatsApp ? " • WhatsApp alert sent" : ""}.`,
      type: "success",
    })
    setNotes("")
    setQuantity("50")
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          Stock Distribution
        </h2>
        <p className="text-sm text-muted-foreground">
          Supply stock from central warehouse to any distributor with automatic stock deduction and challan tracking.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Dispatch Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Truck className="size-4 text-primary" />
              New Stock Dispatch
            </CardTitle>
            <CardDescription>
              Updates warehouse &amp; distributor balances instantly
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleDispatch} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="dsp-dist">Select Distributor</Label>
                <NativeSelect
                  id="dsp-dist"
                  value={distributorId}
                  onChange={(e) => setDistributorId(e.target.value)}
                  className="w-full"
                >
                  {activeDistributors.map((d) => (
                    <NativeSelectOption key={d.id} value={d.id}>
                      {d.name} ({d.city})
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dsp-prod">Select Product</Label>
                <NativeSelect
                  id="dsp-prod"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full"
                >
                  {state.products.map((p) => (
                    <NativeSelectOption key={p.id} value={p.id}>
                      {p.name} — {formatNumber(p.warehouseStock)} avail.
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="dsp-qty">Quantity</Label>
                  {selectedProduct && (
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      Warehouse: {formatNumber(selectedProduct.warehouseStock)}{" "}
                      {selectedProduct.unit}
                    </span>
                  )}
                </div>
                <Input
                  id="dsp-qty"
                  type="number"
                  min={1}
                  max={selectedProduct?.warehouseStock}
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dsp-notes">Transport / LR Note</Label>
                <Textarea
                  id="dsp-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Dispatched via VRL Logistics LR #9910"
                />
              </div>

              <label className="flex items-center gap-2.5 rounded-lg border bg-muted/30 p-3 text-xs">
                <Checkbox
                  checked={sendWhatsApp}
                  onCheckedChange={(checked) => setSendWhatsApp(Boolean(checked))}
                />
                <div>
                  <span className="font-medium">Send WhatsApp Notification</span>
                  <p className="text-[11px] text-muted-foreground">
                    Auto-share dispatch challan with distributor on approval
                  </p>
                </div>
              </label>

              {/* Live Value Preview */}
              {selectedProduct && (
                <div className="space-y-1.5 rounded-lg border border-primary/20 bg-primary/[0.04] p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Taxable Value</span>
                    <span className="tabular-nums">{formatINR(taxableValue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      GST ({selectedProduct.gstRate}%)
                    </span>
                    <span className="tabular-nums">{formatINR(gstAmount)}</span>
                  </div>
                  <div className="flex justify-between border-t border-primary/15 pt-1.5 text-sm font-semibold text-primary">
                    <span>Estimated Total</span>
                    <span className="tabular-nums">{formatINR(grandTotal)}</span>
                  </div>
                </div>
              )}

              <Button type="submit" className="w-full">
                <Send className="size-4" />
                Dispatch Stock Now
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Dispatch History Table */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Recent Dispatch History</CardTitle>
            <CardDescription>
              {state.dispatches.length} challans recorded in demo session
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Challan</TableHead>
                  <TableHead>Distributor</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-center">WhatsApp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.dispatches.map((dsp) => {
                  const dist = state.distributors.find(
                    (d) => d.id === dsp.distributorId
                  )
                  const prod = state.products.find(
                    (p) => p.id === dsp.productId
                  )
                  return (
                    <TableRow key={dsp.id}>
                      <TableCell>
                        <div className="font-mono text-xs font-medium">
                          {dsp.challanNo}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {dsp.date}
                        </div>
                      </TableCell>
                      <TableCell>
                        {dist ? (
                          <Link
                            to="/distributors/$distributorId"
                            params={{ distributorId: dist.id }}
                            className="inline-flex items-center gap-1 text-xs font-medium hover:text-primary"
                          >
                            {dist.name}
                            <ArrowRight className="size-3" />
                          </Link>
                        ) : (
                          "Distributor"
                        )}
                        <div className="text-[11px] text-muted-foreground">
                          {dist?.city}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[180px] truncate text-xs font-medium">
                          {prod?.name}
                        </div>
                        <div className="max-w-[180px] truncate text-[11px] text-muted-foreground">
                          {dsp.notes}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatNumber(dsp.quantity)}
                      </TableCell>
                      <TableCell className="text-center">
                        {dsp.whatsappSent ? (
                          <Badge
                            variant="outline"
                            className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          >
                            <CheckCircle2 className="mr-1 size-3" />
                            Sent
                          </Badge>
                        ) : (
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() =>
                              toast.add({
                                title: "WhatsApp challan sent",
                                description: `${dsp.challanNo} shared with ${dist?.phone}`,
                                type: "success",
                              })
                            }
                          >
                            <MessageSquare className="size-3" />
                            Send
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
