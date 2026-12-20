import { createFileRoute } from "@tanstack/react-router"
import { Check, Undo2, X } from "lucide-react"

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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { formatNumber } from "@/lib/demo-data"
import { useDemoStore } from "@/lib/demo-store"

export const Route = createFileRoute("/returns")({ component: ReturnsPage })

function ReturnsPage() {
  const { state, resolveReturn } = useDemoStore()

  const pending = state.returns.filter((r) => r.status === "pending").length
  const approved = state.returns.filter((r) => r.status === "approved").length
  const rejected = state.returns.filter((r) => r.status === "rejected").length

  const handleDecision = (
    returnId: string,
    requestNo: string,
    decision: "approved" | "rejected"
  ) => {
    resolveReturn(
      returnId,
      decision,
      decision === "approved"
        ? "Physically verified at warehouse — stock reconciled"
        : "Rejected after physical verification"
    )
    toast.add({
      title:
        decision === "approved"
          ? `Return ${requestNo} approved`
          : `Return ${requestNo} rejected`,
      description:
        decision === "approved"
          ? "Warehouse & distributor stock counts have been updated."
          : "No stock adjustment was performed.",
      type: decision === "approved" ? "success" : "info",
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">
          Return Management
        </h2>
        <p className="text-sm text-muted-foreground">
          Stock is updated only after returned goods are physically received, verified, and approved.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Verification</CardDescription>
            <CardTitle className="text-2xl text-amber-600 tabular-nums dark:text-amber-400">
              {pending}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Approved &amp; Restocked</CardDescription>
            <CardTitle className="text-2xl text-emerald-600 tabular-nums dark:text-emerald-400">
              {approved}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Rejected</CardDescription>
            <CardTitle className="text-2xl text-muted-foreground tabular-nums">
              {rejected}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Undo2 className="size-4 text-primary" />
            Distributor Return Requests
          </CardTitle>
          <CardDescription>
            Try approving a pending request to watch warehouse stock automatically increase.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 sm:px-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request No.</TableHead>
                <TableHead>Distributor</TableHead>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Verification Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.returns.map((ret) => {
                const dist = state.distributors.find(
                  (d) => d.id === ret.distributorId
                )
                const prod = state.products.find(
                  (p) => p.id === ret.productId
                )
                return (
                  <TableRow key={ret.id}>
                    <TableCell>
                      <div className="font-mono text-xs font-medium">
                        {ret.requestNo}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {ret.requestedAt}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{dist?.name}</TableCell>
                    <TableCell>
                      <div className="text-xs font-medium">{prod?.name}</div>
                      <div className="font-mono text-[10px] text-muted-foreground">
                        {prod?.sku}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {formatNumber(ret.quantity)}
                    </TableCell>
                    <TableCell className="max-w-[200px] text-xs">
                      <div>{ret.reason}</div>
                      {ret.verificationNote && (
                        <div className="mt-0.5 text-[11px] text-muted-foreground">
                          {ret.verificationNote}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          ret.status === "approved"
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 capitalize dark:text-emerald-400"
                            : ret.status === "pending"
                              ? "border-amber-500/30 bg-amber-500/10 text-amber-700 capitalize dark:text-amber-400"
                              : "border-rose-500/30 bg-rose-500/10 text-rose-700 capitalize dark:text-rose-400"
                        }
                      >
                        {ret.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {ret.status === "pending" ? (
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            size="xs"
                            onClick={() =>
                              handleDecision(ret.id, ret.requestNo, "approved")
                            }
                          >
                            <Check className="size-3" />
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() =>
                              handleDecision(ret.id, ret.requestNo, "rejected")
                            }
                          >
                            <X className="size-3" />
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Verified {ret.resolvedAt}
                        </span>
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
  )
}
