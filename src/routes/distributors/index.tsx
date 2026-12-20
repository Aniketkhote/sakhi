import * as React from "react"
import { Link, createFileRoute } from "@tanstack/react-router"
import {
  ArrowRight,
  Building2,
  MapPin,
  Plus,
  Search,
  UserPlus,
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
import { Switch } from "@/components/ui/switch"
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
  formatINR,
  formatNumber,
  getDistributorTotals,
  getInitials,
} from "@/lib/demo-data"
import { useDemoStore } from "@/lib/demo-store"

export const Route = createFileRoute("/distributors/")({
  component: DistributorsPage,
})

function DistributorsPage() {
  const { state, addDistributor, toggleDistributorStatus } = useDemoStore()

  const [query, setQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<"all" | "active" | "inactive">("all")
  const [addOpen, setAddOpen] = React.useState(false)

  // Add Distributor form
  const [name, setName] = React.useState("")
  const [ownerName, setOwnerName] = React.useState("")
  const [phone, setPhone] = React.useState("+91 ")
  const [email, setEmail] = React.useState("")
  const [city, setCity] = React.useState("")
  const [distState, setDistState] = React.useState("Maharashtra")
  const [gstin, setGstin] = React.useState("")
  const [creditLimit, setCreditLimit] = React.useState("400000")

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.distributors.filter((d) => {
      if (statusFilter !== "all" && d.status !== statusFilter) return false
      if (!q) return true
      return (
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.ownerName.toLowerCase().includes(q) ||
        d.gstin.toLowerCase().includes(q)
      )
    })
  }, [state.distributors, query, statusFilter])

  const activeCount = state.distributors.filter((d) => d.status === "active").length
  const totalRemaining = state.distributors.reduce(
    (sum, d) => sum + getDistributorTotals(d).remaining,
    0
  )
  const totalOutstanding = state.distributors.reduce(
    (sum, d) => sum + d.outstandingBalance,
    0
  )

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !ownerName.trim() || !city.trim()) return
    addDistributor({
      name: name.trim(),
      ownerName: ownerName.trim(),
      phone: phone.trim(),
      email: email.trim() || "orders@distributor.in",
      city: city.trim(),
      state: distState.trim() || "Maharashtra",
      gstin: gstin.trim().toUpperCase() || "27AABCD0000A1Z5",
      status: "active",
      creditLimit: Number(creditLimit) || 400000,
    })
    toast.add({
      title: "Distributor onboarded",
      description: `${name.trim()} is now active in the network.`,
      type: "success",
    })
    setName("")
    setOwnerName("")
    setPhone("+91 ")
    setEmail("")
    setCity("")
    setGstin("")
    setAddOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Distributor Network
          </h2>
          <p className="text-sm text-muted-foreground">
            Monitor supplied stock, recorded sales, remaining quantities, and account status for every distributor.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <UserPlus className="size-4" />
          Add Distributor
        </Button>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Distributors</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {state.distributors.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Target scale: ~300 distributors
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Accounts</CardDescription>
            <CardTitle className="text-2xl text-emerald-600 tabular-nums dark:text-emerald-400">
              {activeCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {state.distributors.length - activeCount} inactive / paused
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Remaining Field Stock</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatNumber(totalRemaining)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Units currently held by distributors
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Outstanding</CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {formatINR(totalOutstanding)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Across active &amp; inactive accounts
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, code, city, GSTIN..."
              className="pl-8"
            />
          </div>
          <NativeSelect
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "active" | "inactive")
            }
            className="w-[160px]"
          >
            <NativeSelectOption value="all">All Statuses</NativeSelectOption>
            <NativeSelectOption value="active">Active Only</NativeSelectOption>
            <NativeSelectOption value="inactive">Inactive Only</NativeSelectOption>
          </NativeSelect>
        </CardHeader>

        <CardContent className="px-0 sm:px-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Distributor</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Supplied</TableHead>
                <TableHead className="text-right">Sold</TableHead>
                <TableHead className="text-right">Returned</TableHead>
                <TableHead className="text-right">Remaining</TableHead>
                <TableHead className="text-right">Outstanding</TableHead>
                <TableHead className="text-center">Active</TableHead>
                <TableHead className="text-right">Ledger</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="h-28 text-center text-muted-foreground">
                    No distributors match your search.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((distributor) => {
                  const totals = getDistributorTotals(distributor)
                  return (
                    <TableRow key={distributor.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-8 shrink-0">
                            <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                              {getInitials(distributor.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <Link
                              to="/distributors/$distributorId"
                              params={{ distributorId: distributor.id }}
                              className="block truncate font-medium hover:text-primary"
                            >
                              {distributor.name}
                            </Link>
                            <div className="text-[11px] text-muted-foreground">
                              {distributor.code} • {distributor.ownerName}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-xs">
                          <MapPin className="size-3 text-muted-foreground" />
                          <span>
                            {distributor.city}, {distributor.state}
                          </span>
                        </div>
                        <div className="font-mono text-[10px] text-muted-foreground">
                          {distributor.gstin}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatNumber(totals.supplied)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                        {formatNumber(totals.sold)}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground tabular-nums">
                        {formatNumber(totals.returned)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        <Badge variant="secondary" className="font-semibold tabular-nums">
                          {formatNumber(totals.remaining)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {distributor.outstandingBalance === 0 ? (
                          <span className="text-emerald-600 dark:text-emerald-400">
                            Settled
                          </span>
                        ) : (
                          formatINR(distributor.outstandingBalance)
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <Switch
                          checked={distributor.status === "active"}
                          onCheckedChange={() => {
                            toggleDistributorStatus(distributor.id)
                            toast.add({
                              title: `Distributor ${distributor.status === "active" ? "deactivated" : "activated"}`,
                              description: distributor.name,
                              type: "info",
                            })
                          }}
                          aria-label={`Toggle ${distributor.name} active status`}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="xs"
                          nativeButton={false}
                          render={
                            <Link
                              to="/distributors/$distributorId"
                              params={{ distributorId: distributor.id }}
                            />
                          }
                        >
                          View
                          <ArrowRight className="size-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Distributor Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Onboard New Distributor</DialogTitle>
            <DialogDescription>
              Create a distributor profile with GSTIN, territory, and credit limit.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="dist-name">Business / Firm Name</Label>
                <Input
                  id="dist-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Om Sai Enterprises"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dist-owner">Contact Person</Label>
                <Input
                  id="dist-owner"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dist-phone">Phone / WhatsApp</Label>
                <Input
                  id="dist-phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="dist-email">Email</Label>
                <Input
                  id="dist-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="orders@firmname.in"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dist-city">City</Label>
                <Input
                  id="dist-city"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Kolhapur"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dist-state">State</Label>
                <Input
                  id="dist-state"
                  required
                  value={distState}
                  onChange={(e) => setDistState(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dist-gstin">GSTIN</Label>
                <Input
                  id="dist-gstin"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                  placeholder="27AABCD0000A1Z5"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dist-credit">Credit Limit (₹)</Label>
                <Input
                  id="dist-credit"
                  type="number"
                  min={0}
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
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
                <Plus className="size-4" />
                <Building2 className="hidden" />
                Add Distributor
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
