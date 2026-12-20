import { Link, createFileRoute } from "@tanstack/react-router"
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  IndianRupee,
  PackageCheck,
  TrendingUp,
  Undo2,
  Users,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts"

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
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  MONTHLY_TREND,
  formatINR,
  formatNumber,
  getDistributorTotals,
} from "@/lib/demo-data"
import { useDemoStore } from "@/lib/demo-store"

export const Route = createFileRoute("/")({ component: OverviewPage })

const chartConfig = {
  supplied: {
    label: "Stock Supplied",
    color: "var(--chart-3)",
  },
  sold: {
    label: "Distributor Sales",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

function OverviewPage() {
  const { state } = useDemoStore()

  const totalWarehouseStock = state.products.reduce(
    (sum, p) => sum + p.warehouseStock,
    0
  )
  const warehouseValue = state.products.reduce(
    (sum, p) => sum + p.warehouseStock * p.unitPrice,
    0
  )
  const lowStockProducts = state.products.filter(
    (p) => p.warehouseStock <= p.reorderLevel
  )

  const activeDistributors = state.distributors.filter(
    (d) => d.status === "active"
  ).length
  const outstandingTotal = state.distributors.reduce(
    (sum, d) => sum + d.outstandingBalance,
    0
  )

  const networkTotals = state.distributors.reduce(
    (acc, d) => {
      const t = getDistributorTotals(d)
      acc.supplied += t.supplied
      acc.sold += t.sold
      acc.returned += t.returned
      acc.remaining += t.remaining
      return acc
    },
    { supplied: 0, sold: 0, returned: 0, remaining: 0 }
  )

  const sellThrough =
    networkTotals.supplied > 0
      ? Math.round((networkTotals.sold / networkTotals.supplied) * 100)
      : 0

  const pendingReturns = state.returns.filter((r) => r.status === "pending")

  const topDistributors = [...state.distributors]
    .map((d) => ({ distributor: d, totals: getDistributorTotals(d) }))
    .sort((a, b) => b.totals.sold - a.totals.sold)
    .slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Header strip */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Good morning, Admin
          </h2>
          <p className="text-sm text-muted-foreground">
            Real-time snapshot of warehouse stock, distributor holdings, and sales across your network.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" nativeButton={false} render={<Link to="/distributors" />}>
            <Users className="size-4" />
            View Distributors
          </Button>
          <Button nativeButton={false} render={<Link to="/distribution" />}>
            <ArrowLeftRight className="size-4" />
            Dispatch Stock
          </Button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">
              Warehouse Stock
            </CardDescription>
            <div className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Boxes className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight tabular-nums">
              {formatNumber(totalWarehouseStock)}
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                units
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Est. value {formatINR(warehouseValue)} •{" "}
              <span className="font-medium text-amber-600 dark:text-amber-400">
                {lowStockProducts.length} low stock
              </span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">
              Active Distributors
            </CardDescription>
            <div className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Users className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight tabular-nums">
              {activeDistributors}
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                / {state.distributors.length} demo accounts
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Holding{" "}
              <span className="font-medium text-foreground">
                {formatNumber(networkTotals.remaining)} units
              </span>{" "}
              in field stock
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">
              Network Sell-Through
            </CardDescription>
            <div className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
              <TrendingUp className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-bold tracking-tight tabular-nums">
                {sellThrough}%
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">
                {formatNumber(networkTotals.sold)} / {formatNumber(networkTotals.supplied)}
              </span>
            </div>
            <Progress value={sellThrough} className="h-1.5" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-medium">
              Outstanding Receivables
            </CardDescription>
            <div className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
              <IndianRupee className="size-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight tabular-nums">
              {formatINR(outstandingTotal)}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-rose-600 dark:text-rose-400">
                {pendingReturns.length} pending returns
              </span>{" "}
              awaiting verification
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics + Stock Alerts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>Stock Supplied vs Distributor Sales</CardTitle>
              <CardDescription>
                Monthly movement across the distribution network (Jul – Dec 2026)
              </CardDescription>
            </div>
            <Badge variant="outline" className="hidden sm:inline-flex">
              Units
            </Badge>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[280px] w-full">
              <BarChart data={MONTHLY_TREND} barGap={6}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
                />
                <ChartTooltip
                  cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                  content={<ChartTooltipContent />}
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  dataKey="supplied"
                  fill="var(--color-supplied)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="sold"
                  fill="var(--color-sold)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          {/* Live Network Stock Formula */}
          <Card className="border-primary/20 bg-primary/[0.03]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">
                  Live Distributor Stock Ledger
                </CardTitle>
                <PackageCheck className="size-4 text-primary" />
              </div>
              <CardDescription className="text-xs">
                Automatic balance tracking: Supplied − Sold − Returned
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between rounded-md bg-background px-3 py-2 ring-1 ring-border">
                <span className="text-muted-foreground">Total Supplied</span>
                <span className="font-semibold tabular-nums">
                  {formatNumber(networkTotals.supplied)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-background px-3 py-2 ring-1 ring-border">
                <span className="text-muted-foreground">Distributor Sales</span>
                <span className="font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                  − {formatNumber(networkTotals.sold)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-background px-3 py-2 ring-1 ring-border">
                <span className="text-muted-foreground">Approved Returns</span>
                <span className="font-semibold text-amber-600 tabular-nums dark:text-amber-400">
                  − {formatNumber(networkTotals.returned)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md bg-primary px-3 py-2.5 text-primary-foreground">
                <span className="font-medium">Remaining with Distributors</span>
                <span className="text-base font-bold tabular-nums">
                  {formatNumber(networkTotals.remaining)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Low Stock Alerts */}
          <Card className="flex-1">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-4 text-amber-500" />
                <CardTitle className="text-sm">Low Stock Alerts</CardTitle>
              </div>
              <Button
                variant="ghost"
                size="xs"
                nativeButton={false}
                render={<Link to="/inventory" />}
              >
                Restock
                <ArrowRight className="size-3" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {lowStockProducts.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  All products are comfortably above reorder levels.
                </p>
              ) : (
                lowStockProducts.slice(0, 4).map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-2 rounded-lg border p-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {product.sku} • Reorder at {product.reorderLevel}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="shrink-0 border-amber-500/30 bg-amber-500/10 text-amber-700 tabular-nums dark:text-amber-400"
                    >
                      {product.warehouseStock} left
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Tables: Top Distributors + Recent Stock Logs */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Top Distributors</CardTitle>
              <CardDescription>
                Click any distributor to inspect their full stock ledger
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link to="/distributors" />}
            >
              View All
              <ArrowUpRight className="size-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="px-0 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Distributor</TableHead>
                  <TableHead className="text-right">Supplied</TableHead>
                  <TableHead className="text-right">Sold</TableHead>
                  <TableHead className="text-right">Remaining</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topDistributors.map(({ distributor, totals }) => (
                  <TableRow key={distributor.id} className="group">
                    <TableCell>
                      <Link
                        to="/distributors/$distributorId"
                        params={{ distributorId: distributor.id }}
                        className="block"
                      >
                        <div className="font-medium group-hover:text-primary">
                          {distributor.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {distributor.city}, {distributor.state}
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatNumber(totals.supplied)}
                    </TableCell>
                    <TableCell className="text-right font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                      {formatNumber(totals.sold)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      <Badge variant="secondary" className="tabular-nums">
                        {formatNumber(totals.remaining)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatINR(distributor.outstandingBalance)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Stock Activity</CardTitle>
              <CardDescription>Latest warehouse movements</CardDescription>
            </div>
            <Button variant="ghost" size="icon-sm" nativeButton={false} render={<Link to="/returns" />}>
              <Undo2 className="size-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {state.stockLogs.slice(0, 6).map((log) => {
              const product = state.products.find((p) => p.id === log.productId)
              const isPositive = log.quantityChange >= 0
              return (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 border-b pb-2.5 last:border-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium">
                      {product?.name ?? "Product"}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                      {log.reason}
                    </p>
                    <span className="text-[10px] text-muted-foreground">
                      {log.date}
                    </span>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      isPositive
                        ? "shrink-0 border-emerald-500/30 bg-emerald-500/10 text-emerald-700 tabular-nums dark:text-emerald-400"
                        : "shrink-0 border-zinc-500/30 bg-zinc-500/10 text-zinc-700 tabular-nums dark:text-zinc-300"
                    }
                  >
                    {isPositive ? "+" : ""}
                    {log.quantityChange}
                  </Badge>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
