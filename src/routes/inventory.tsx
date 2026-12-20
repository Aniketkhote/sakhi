import * as React from "react"
import { Link, createFileRoute } from "@tanstack/react-router"
import {
  AlertTriangle,
  ArrowLeftRight,
  Barcode,
  Boxes,
  Plus,
  Printer,
  Search,
  SlidersHorizontal,
} from "lucide-react"

import { BarcodeSvg } from "@/components/barcode-svg"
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
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import {
  CATEGORIES,
  formatINR,
  formatNumber,
  type Product,
  type StockMovementType,
} from "@/lib/demo-data"
import { useDemoStore } from "@/lib/demo-store"

export const Route = createFileRoute("/inventory")({ component: InventoryPage })

function InventoryPage() {
  const { state, addProduct, adjustStock } = useDemoStore()

  const [query, setQuery] = React.useState("")
  const [categoryFilter, setCategoryFilter] = React.useState("all")
  const [lowStockOnly, setLowStockOnly] = React.useState(false)

  const [addOpen, setAddOpen] = React.useState(false)
  const [adjustProduct, setAdjustProduct] = React.useState<Product | null>(null)
  const [barcodeProduct, setBarcodeProduct] = React.useState<Product | null>(null)

  // Add Product form state
  const [newName, setNewName] = React.useState("")
  const [newSku, setNewSku] = React.useState("")
  const [newCategory, setNewCategory] = React.useState(CATEGORIES[0])
  const [newHsn, setNewHsn] = React.useState("34022010")
  const [newGst, setNewGst] = React.useState<"5" | "12" | "18" | "28">("18")
  const [newPrice, setNewPrice] = React.useState("180")
  const [newUnit, setNewUnit] = React.useState("Pcs")
  const [newStock, setNewStock] = React.useState("250")
  const [newReorder, setNewReorder] = React.useState("100")

  // Adjust Stock form state
  const [adjustType, setAdjustType] =
    React.useState<Extract<StockMovementType, "stock_in" | "adjustment" | "damage">>("stock_in")
  const [adjustQty, setAdjustQty] = React.useState("100")
  const [adjustReason, setAdjustReason] = React.useState("")

  const categories = React.useMemo(
    () => Array.from(new Set(state.products.map((p) => p.category))).sort(),
    [state.products]
  )

  const filteredProducts = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false
      if (lowStockOnly && p.warehouseStock > p.reorderLevel) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.hsnCode.toLowerCase().includes(q)
      )
    })
  }, [state.products, query, categoryFilter, lowStockOnly])

  const totalUnits = state.products.reduce((s, p) => s + p.warehouseStock, 0)
  const totalValue = state.products.reduce(
    (s, p) => s + p.warehouseStock * p.unitPrice,
    0
  )
  const lowStockCount = state.products.filter(
    (p) => p.warehouseStock <= p.reorderLevel
  ).length

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim() || !newSku.trim()) return
    const barcode = `89012345${String(Math.floor(10000 + Math.random() * 89999))}`
    addProduct({
      name: newName.trim(),
      sku: newSku.trim().toUpperCase(),
      category: newCategory,
      hsnCode: newHsn.trim() || "00000000",
      gstRate: Number(newGst) as 5 | 12 | 18 | 28,
      unitPrice: Math.max(1, Number(newPrice) || 1),
      unit: newUnit.trim() || "Pcs",
      barcode,
      warehouseStock: Math.max(0, Number(newStock) || 0),
      reorderLevel: Math.max(0, Number(newReorder) || 0),
    })
    toast.add({
      title: "Product added",
      description: `${newName.trim()} added with barcode ${barcode}`,
      type: "success",
    })
    setNewName("")
    setNewSku("")
    setAddOpen(false)
  }

  const handleAdjustStock = (e: React.FormEvent) => {
    e.preventDefault()
    if (!adjustProduct) return
    const qty = Number(adjustQty)
    if (!qty || qty === 0) return
    adjustStock(
      adjustProduct.id,
      adjustType,
      qty,
      adjustReason.trim() ||
        (adjustType === "stock_in"
          ? "Manual warehouse inward entry"
          : adjustType === "damage"
            ? "Damaged stock write-off"
            : "Physical stock count reconciliation")
    )
    toast.add({
      title: "Warehouse stock updated",
      description: `${adjustProduct.name} adjusted by ${adjustType === "damage" ? "-" : ""}${qty} ${adjustProduct.unit}.`,
      type: "success",
    })
    setAdjustProduct(null)
    setAdjustReason("")
    setAdjustQty("100")
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Company Inventory
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage products, HSN/GST rates, barcodes, and central warehouse stock levels.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" nativeButton={false} render={<Link to="/distribution" />}>
            <ArrowLeftRight className="size-4" />
            Dispatch Stock
          </Button>
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="size-4" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Products (SKUs)</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {state.products.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Across {categories.length} active categories
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Available Units</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatNumber(totalUnits)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Ready to supply to distributors
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Inventory Value</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatINR(totalValue)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Ex-GST wholesale valuation
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Low Stock Alerts</CardDescription>
            <CardTitle className="flex items-center gap-2 text-2xl text-amber-600 tabular-nums dark:text-amber-400">
              {lowStockCount}
              {lowStockCount > 0 && <AlertTriangle className="size-5" />}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Below configured reorder threshold
          </CardContent>
        </Card>
      </div>

      {/* Filter Toolbar + Table */}
      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by product, SKU, barcode, HSN..."
                className="pl-8"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <NativeSelect
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-[180px]"
              >
                <NativeSelectOption value="all">
                  All Categories
                </NativeSelectOption>
                {categories.map((cat) => (
                  <NativeSelectOption key={cat} value={cat}>
                    {cat}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
              <Button
                variant={lowStockOnly ? "default" : "outline"}
                size="sm"
                onClick={() => setLowStockOnly((v) => !v)}
              >
                <AlertTriangle className="size-3.5" />
                Low Stock ({lowStockCount})
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="px-0 sm:px-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>HSN / GST</TableHead>
                <TableHead className="text-right">Unit Price</TableHead>
                <TableHead className="text-right">Warehouse Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-28 text-center text-muted-foreground">
                    No matching products found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map((product) => {
                  const isLow = product.warehouseStock <= product.reorderLevel
                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="font-medium">{product.name}</div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          {product.sku} • {product.barcode}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-normal">
                          {product.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        <div className="font-mono">{product.hsnCode}</div>
                        <div className="text-muted-foreground">
                          GST {product.gstRate}%
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        <div className="font-medium">
                          {formatINR(product.unitPrice)}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          per {product.unit}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatNumber(product.warehouseStock)}
                      </TableCell>
                      <TableCell>
                        {isLow ? (
                          <Badge
                            variant="outline"
                            className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                          >
                            Low Stock
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          >
                            In Stock
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title="View Barcode Label"
                            onClick={() => setBarcodeProduct(product)}
                          >
                            <Barcode className="size-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => {
                              setAdjustProduct(product)
                              setAdjustType("stock_in")
                              setAdjustQty("100")
                            }}
                          >
                            <SlidersHorizontal className="size-3" />
                            Adjust
                          </Button>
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

      {/* Add Product Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
            <DialogDescription>
              Create a new SKU with HSN code, GST slab, and auto-generated barcode.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddProduct} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="prod-name">Product Name</Label>
                <Input
                  id="prod-name"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Lavender Floor Cleaner 1L"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-sku">SKU Code</Label>
                <Input
                  id="prod-sku"
                  required
                  value={newSku}
                  onChange={(e) => setNewSku(e.target.value)}
                  placeholder="e.g. SKH-HC-115"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-cat">Category</Label>
                <NativeSelect
                  id="prod-cat"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full"
                >
                  {CATEGORIES.map((c) => (
                    <NativeSelectOption key={c} value={c}>
                      {c}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-hsn">HSN Code</Label>
                <Input
                  id="prod-hsn"
                  value={newHsn}
                  onChange={(e) => setNewHsn(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-gst">GST Rate</Label>
                <NativeSelect
                  id="prod-gst"
                  value={newGst}
                  onChange={(e) =>
                    setNewGst(e.target.value as "5" | "12" | "18" | "28")
                  }
                  className="w-full"
                >
                  <NativeSelectOption value="5">5% GST</NativeSelectOption>
                  <NativeSelectOption value="12">12% GST</NativeSelectOption>
                  <NativeSelectOption value="18">18% GST</NativeSelectOption>
                  <NativeSelectOption value="28">28% GST</NativeSelectOption>
                </NativeSelect>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-price">Unit Price (₹)</Label>
                <Input
                  id="prod-price"
                  type="number"
                  min={1}
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-unit">Unit</Label>
                <Input
                  id="prod-unit"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  placeholder="Bottle / Pack / Pcs"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-stock">Opening Stock</Label>
                <Input
                  id="prod-stock"
                  type="number"
                  min={0}
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-reorder">Reorder Level</Label>
                <Input
                  id="prod-reorder"
                  type="number"
                  min={0}
                  value={newReorder}
                  onChange={(e) => setNewReorder(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                <Boxes className="size-4" />
                Save Product
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Adjust Stock Dialog */}
      <Dialog
        open={Boolean(adjustProduct)}
        onOpenChange={(open) => !open && setAdjustProduct(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust Warehouse Stock</DialogTitle>
            <DialogDescription>
              {adjustProduct
                ? `${adjustProduct.name} • Current stock: ${formatNumber(adjustProduct.warehouseStock)} ${adjustProduct.unit}`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdjustStock} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="adj-type">Adjustment Type</Label>
              <NativeSelect
                id="adj-type"
                value={adjustType}
                onChange={(e) =>
                  setAdjustType(
                    e.target.value as "stock_in" | "adjustment" | "damage"
                  )
                }
                className="w-full"
              >
                <NativeSelectOption value="stock_in">
                  Stock In (Add Inventory)
                </NativeSelectOption>
                <NativeSelectOption value="damage">
                  Damage / Write-off (Subtract)
                </NativeSelectOption>
                <NativeSelectOption value="adjustment">
                  Audit Adjustment (+ or −)
                </NativeSelectOption>
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adj-qty">Quantity</Label>
              <Input
                id="adj-qty"
                type="number"
                required
                value={adjustQty}
                onChange={(e) => setAdjustQty(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adj-reason">Reason / Reference</Label>
              <Textarea
                id="adj-reason"
                rows={2}
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="e.g. Production batch #2612 received"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAdjustProduct(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Update Stock</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Barcode Label Dialog */}
      <Dialog
        open={Boolean(barcodeProduct)}
        onOpenChange={(open) => !open && setBarcodeProduct(null)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Product Barcode Label</DialogTitle>
            <DialogDescription>
              Printable label ready for warehouse &amp; distributor scanning.
            </DialogDescription>
          </DialogHeader>
          {barcodeProduct && (
            <div className="rounded-xl border border-dashed bg-white p-4 text-zinc-900">
              <div className="text-center">
                <p className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                  Sakhi Distribution
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {barcodeProduct.name}
                </p>
                <p className="mt-0.5 text-xs text-zinc-600">
                  SKU: {barcodeProduct.sku} • HSN: {barcodeProduct.hsnCode}
                </p>
              </div>
              <BarcodeSvg value={barcodeProduct.barcode} className="my-3" />
              <div className="flex items-center justify-between border-t pt-2 text-xs">
                <span className="font-medium">
                  MRP: {formatINR(barcodeProduct.unitPrice)}
                </span>
                <span className="text-zinc-500">
                  GST {barcodeProduct.gstRate}%
                </span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setBarcodeProduct(null)}
            >
              Close
            </Button>
            <Button
              onClick={() => {
                toast.add({
                  title: "Label ready to print",
                  description: `Opening print preview for ${barcodeProduct?.sku}`,
                  type: "info",
                })
                window.print()
              }}
            >
              <Printer className="size-4" />
              Print Label
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
