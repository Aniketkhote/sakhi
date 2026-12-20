import * as React from "react"
import { Link, useRouterState } from "@tanstack/react-router"
import {
  ArrowLeftRight,
  Boxes,
  FileText,
  LayoutDashboard,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Undo2,
  Users,
  Wallet,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { toast } from "@/components/ui/toast"
import { COMPANY_INFO } from "@/lib/demo-data"
import { useDemoStore } from "@/lib/demo-store"

const NAV_ITEMS = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
  { label: "Stock & Inventory", to: "/inventory", icon: Boxes },
  { label: "Distributors", to: "/distributors", icon: Users },
  { label: "Stock Distribution", to: "/distribution", icon: ArrowLeftRight },
] as const

const OPS_ITEMS = [
  { label: "GST Invoices", to: "/invoices", icon: FileText },
  { label: "Payments", to: "/payments", icon: Wallet },
  { label: "Returns", to: "/returns", icon: Undo2 },
] as const

const ROUTE_TITLES: Record<string, string> = {
  "/": "Business Overview",
  "/inventory": "Stock & Inventory Management",
  "/distributors": "Distributor Network",
  "/distribution": "Stock Distribution & Dispatch",
  "/invoices": "GST Billing & Invoices",
  "/payments": "Payments & Reconciliation",
  "/returns": "Return Requests & Verification",
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const { state, resetDemoData } = useDemoStore()

  const lowStockCount = state.products.filter(
    (p) => p.warehouseStock <= p.reorderLevel
  ).length
  const pendingReturnsCount = state.returns.filter(
    (r) => r.status === "pending"
  ).length

  const pageTitle = pathname.startsWith("/distributors/")
    ? "Distributor Stock Ledger"
    : (ROUTE_TITLES[pathname] ?? "Admin Console")

  const isActiveRoute = (to: string) => {
    if (to === "/") return pathname === "/"
    return pathname === to || pathname.startsWith(`${to}/`)
  }

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="sidebar" className="print:hidden">
        <SidebarHeader className="border-b border-sidebar-border/80 px-3 py-3">
          <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <ShieldCheck className="size-4" />
            </div>
            <div className="grid min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
              <span className="truncate text-sm font-semibold tracking-tight">
                Sakhi Admin
              </span>
              <span className="truncate text-[11px] text-muted-foreground">
                Inventory &amp; Distributors
              </span>
            </div>
          </Link>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Core Management</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon
                  const active = isActiveRoute(item.to)
                  return (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton
                        render={<Link to={item.to} />}
                        isActive={active}
                        tooltip={item.label}
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                      {item.to === "/inventory" && lowStockCount > 0 && (
                        <SidebarMenuBadge className="bg-amber-500/15 text-amber-700 dark:text-amber-400">
                          {lowStockCount}
                        </SidebarMenuBadge>
                      )}
                      {item.to === "/distributors" && (
                        <SidebarMenuBadge className="text-muted-foreground">
                          {state.distributors.length}
                        </SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Billing &amp; Operations</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {OPS_ITEMS.map((item) => {
                  const Icon = item.icon
                  const active = isActiveRoute(item.to)
                  return (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton
                        render={<Link to={item.to} />}
                        isActive={active}
                        tooltip={item.label}
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                      {item.to === "/returns" && pendingReturnsCount > 0 && (
                        <SidebarMenuBadge className="bg-rose-500/15 text-rose-700 dark:text-rose-400">
                          {pendingReturnsCount}
                        </SidebarMenuBadge>
                      )}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border/80 p-3">
          <div className="space-y-2.5 group-data-[collapsible=icon]:hidden">
            <div className="rounded-lg border border-dashed border-primary/30 bg-primary/5 p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-primary">
                  Interactive Demo
                </span>
                <Badge variant="outline" className="h-4 border-primary/30 px-1.5 text-[10px] text-primary">
                  Static
                </Badge>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                Changes update live in-browser. Reset anytime.
              </p>
              <Button
                variant="outline"
                size="xs"
                className="mt-2 w-full"
                onClick={() => {
                  resetDemoData()
                  toast.add({
                    title: "Demo data reset",
                    description: "Inventory and distributor records restored.",
                    type: "success",
                  })
                }}
              >
                <RotateCcw className="size-3" />
                Reset Demo Data
              </Button>
            </div>
            <div className="flex items-center gap-2.5 px-1">
              <Avatar className="size-7">
                <AvatarFallback className="bg-primary/10 text-[11px] font-medium text-primary">
                  AK
                </AvatarFallback>
              </Avatar>
              <div className="grid min-w-0 leading-tight">
                <span className="truncate text-xs font-medium">Aniket Khote</span>
                <span className="truncate text-[10px] text-muted-foreground">
                  Super Admin
                </span>
              </div>
            </div>
          </div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/80 print:hidden">
          <div className="flex items-center gap-2.5">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="h-4" />
            <div>
              <h1 className="text-sm font-semibold tracking-tight md:text-base">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className="hidden gap-1.5 text-[11px] font-normal sm:inline-flex"
            >
              <span className="size-1.5 rounded-full bg-emerald-500" />
              {COMPANY_INFO.name}
            </Badge>
            <Button
              variant="ghost"
              size="icon-sm"
              title="Reset demo data"
              className="sm:hidden"
              onClick={() => {
                resetDemoData()
                toast.add({
                  title: "Demo data reset",
                  type: "success",
                })
              }}
            >
              <RotateCw className="size-4" />
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
