export type StockMovementType = "stock_in" | "adjustment" | "damage" | "dispatch" | "return_in"

export interface Product {
  id: string
  sku: string
  name: string
  category: string
  hsnCode: string
  gstRate: 5 | 12 | 18 | 28
  unitPrice: number
  unit: string
  barcode: string
  warehouseStock: number
  reorderLevel: number
  updatedAt: string
}

export interface DistributorStockItem {
  productId: string
  supplied: number
  sold: number
  returned: number
}

export interface Distributor {
  id: string
  code: string
  name: string
  ownerName: string
  phone: string
  email: string
  city: string
  state: string
  gstin: string
  status: "active" | "inactive"
  creditLimit: number
  outstandingBalance: number
  joinedAt: string
  lastActivity: string
  stockItems: DistributorStockItem[]
}

export interface DispatchRecord {
  id: string
  challanNo: string
  distributorId: string
  productId: string
  quantity: number
  unitPrice: number
  date: string
  notes: string
  whatsappSent: boolean
}

export interface InvoiceItem {
  productId: string
  productName: string
  hsnCode: string
  quantity: number
  unitPrice: number
  gstRate: number
}

export interface Invoice {
  id: string
  invoiceNo: string
  distributorId: string
  date: string
  dueDate: string
  placeOfSupply: string
  isInterState: boolean
  items: InvoiceItem[]
  paymentStatus: "paid" | "partial" | "unpaid"
  paidAmount: number
}

export interface PaymentRecord {
  id: string
  referenceNo: string
  distributorId: string
  invoiceNo?: string
  amount: number
  mode: "UPI" | "NEFT/RTGS" | "Razorpay" | "Cheque" | "Cash"
  status: "success" | "pending" | "failed"
  date: string
  notes: string
}

export interface ReturnRequest {
  id: string
  requestNo: string
  distributorId: string
  productId: string
  quantity: number
  reason: string
  status: "pending" | "approved" | "rejected"
  requestedAt: string
  resolvedAt?: string
  verificationNote?: string
}

export interface StockLog {
  id: string
  productId: string
  type: StockMovementType
  quantityChange: number
  reason: string
  date: string
}

export interface DemoState {
  products: Product[]
  distributors: Distributor[]
  dispatches: DispatchRecord[]
  invoices: Invoice[]
  payments: PaymentRecord[]
  returns: ReturnRequest[]
  stockLogs: StockLog[]
}

export const COMPANY_INFO = {
  name: "Sakhi Distribution Pvt. Ltd.",
  tagline: "Central Admin & Inventory Console",
  address: "Plot 42, Chakan Industrial Area, Phase II, Pune, Maharashtra 410501",
  gstin: "27AABCS1429B1Z5",
  state: "Maharashtra",
  phone: "+91 77218 41821",
  email: "admin@sakhidistribution.in",
}

export const CATEGORIES = [
  "Home Care",
  "Personal Care",
  "Kitchen Essentials",
  "Packaged Foods",
  "Health & Wellness",
  "Electricals",
  "Stationery",
  "Beverages",
  "Baby Care",
  "Cleaning Tools",
]

export const MONTHLY_TREND = [
  { month: "Jul", supplied: 3120, sold: 2410, revenue: 1840000 },
  { month: "Aug", supplied: 3480, sold: 2780, revenue: 2150000 },
  { month: "Sep", supplied: 3890, sold: 3040, revenue: 2420000 },
  { month: "Oct", supplied: 4620, sold: 3890, revenue: 3180000 },
  { month: "Nov", supplied: 4210, sold: 3560, revenue: 2890000 },
  { month: "Dec", supplied: 4950, sold: 4120, revenue: 3460000 },
]

export const INITIAL_DEMO_STATE: DemoState = {
  products: [
    {
      id: "prod-1",
      sku: "SKH-HC-101",
      name: "UltraFresh Liquid Detergent 1L",
      category: "Home Care",
      hsnCode: "34022010",
      gstRate: 18,
      unitPrice: 240,
      unit: "Bottle",
      barcode: "8901234500101",
      warehouseStock: 2480,
      reorderLevel: 500,
      updatedAt: "2026-12-19",
    },
    {
      id: "prod-2",
      sku: "SKH-HC-102",
      name: "Lemon Dishwash Gel 500ml",
      category: "Home Care",
      hsnCode: "34022090",
      gstRate: 18,
      unitPrice: 125,
      unit: "Bottle",
      barcode: "8901234500102",
      warehouseStock: 3120,
      reorderLevel: 600,
      updatedAt: "2026-12-18",
    },
    {
      id: "prod-3",
      sku: "SKH-PC-201",
      name: "Herbal Aloe Body Wash 250ml",
      category: "Personal Care",
      hsnCode: "34013011",
      gstRate: 18,
      unitPrice: 185,
      unit: "Bottle",
      barcode: "8901234500201",
      warehouseStock: 420,
      reorderLevel: 500,
      updatedAt: "2026-12-19",
    },
    {
      id: "prod-4",
      sku: "SKH-PC-202",
      name: "Neem & Tulsi Bath Soap (Pack of 4)",
      category: "Personal Care",
      hsnCode: "34011190",
      gstRate: 12,
      unitPrice: 140,
      unit: "Pack",
      barcode: "8901234500202",
      warehouseStock: 4100,
      reorderLevel: 800,
      updatedAt: "2026-12-17",
    },
    {
      id: "prod-5",
      sku: "SKH-PF-301",
      name: "Cold-Pressed Groundnut Oil 1L",
      category: "Packaged Foods",
      hsnCode: "15089091",
      gstRate: 5,
      unitPrice: 310,
      unit: "Pouch",
      barcode: "8901234500301",
      warehouseStock: 1840,
      reorderLevel: 400,
      updatedAt: "2026-12-19",
    },
    {
      id: "prod-6",
      sku: "SKH-PF-302",
      name: "Organic Turmeric Powder 500g",
      category: "Packaged Foods",
      hsnCode: "09103030",
      gstRate: 5,
      unitPrice: 165,
      unit: "Pack",
      barcode: "8901234500302",
      warehouseStock: 265,
      reorderLevel: 350,
      updatedAt: "2026-12-16",
    },
    {
      id: "prod-7",
      sku: "SKH-KE-401",
      name: "Steel Scrubber Set (12 Pcs)",
      category: "Kitchen Essentials",
      hsnCode: "73231000",
      gstRate: 12,
      unitPrice: 95,
      unit: "Set",
      barcode: "8901234500401",
      warehouseStock: 3650,
      reorderLevel: 700,
      updatedAt: "2026-12-15",
    },
    {
      id: "prod-8",
      sku: "SKH-KE-402",
      name: "Food-Grade Aluminium Foil 18m",
      category: "Kitchen Essentials",
      hsnCode: "76071190",
      gstRate: 18,
      unitPrice: 155,
      unit: "Roll",
      barcode: "8901234500402",
      warehouseStock: 1490,
      reorderLevel: 400,
      updatedAt: "2026-12-18",
    },
    {
      id: "prod-9",
      sku: "SKH-HW-501",
      name: "Tulsi Ginger Immunity Drops 30ml",
      category: "Health & Wellness",
      hsnCode: "30049011",
      gstRate: 12,
      unitPrice: 220,
      unit: "Bottle",
      barcode: "8901234500501",
      warehouseStock: 180,
      reorderLevel: 300,
      updatedAt: "2026-12-19",
    },
    {
      id: "prod-10",
      sku: "SKH-BV-601",
      name: "Assam Masala CTC Tea 500g",
      category: "Beverages",
      hsnCode: "09024020",
      gstRate: 5,
      unitPrice: 260,
      unit: "Pack",
      barcode: "8901234500601",
      warehouseStock: 2150,
      reorderLevel: 450,
      updatedAt: "2026-12-18",
    },
    {
      id: "prod-11",
      sku: "SKH-EL-701",
      name: "LED Batten Tube Light 20W",
      category: "Electricals",
      hsnCode: "94051090",
      gstRate: 12,
      unitPrice: 340,
      unit: "Pcs",
      barcode: "8901234500701",
      warehouseStock: 1120,
      reorderLevel: 250,
      updatedAt: "2026-12-17",
    },
    {
      id: "prod-12",
      sku: "SKH-CT-801",
      name: "Microfiber Floor Mop Refill",
      category: "Cleaning Tools",
      hsnCode: "96039000",
      gstRate: 12,
      unitPrice: 175,
      unit: "Pcs",
      barcode: "8901234500801",
      warehouseStock: 980,
      reorderLevel: 300,
      updatedAt: "2026-12-16",
    },
    {
      id: "prod-13",
      sku: "SKH-BC-901",
      name: "Gentle Baby Wipes (72 Wipes)",
      category: "Baby Care",
      hsnCode: "34011990",
      gstRate: 12,
      unitPrice: 149,
      unit: "Pack",
      barcode: "8901234500901",
      warehouseStock: 1760,
      reorderLevel: 400,
      updatedAt: "2026-12-18",
    },
    {
      id: "prod-14",
      sku: "SKH-ST-951",
      name: "Spiral Notebook A4 (200 Pages)",
      category: "Stationery",
      hsnCode: "48202000",
      gstRate: 12,
      unitPrice: 110,
      unit: "Pcs",
      barcode: "8901234500951",
      warehouseStock: 1445,
      reorderLevel: 300,
      updatedAt: "2026-12-15",
    },
  ],
  distributors: [
    {
      id: "dist-1",
      code: "DIST-001",
      name: "Shree Ganesh Traders",
      ownerName: "Rajesh Kulkarni",
      phone: "+91 98220 11234",
      email: "rajesh@ganeshtraders.in",
      city: "Pune",
      state: "Maharashtra",
      gstin: "27AABCG4521M1Z2",
      status: "active",
      creditLimit: 500000,
      outstandingBalance: 48500,
      joinedAt: "2024-03-15",
      lastActivity: "2 hours ago",
      stockItems: [
        { productId: "prod-1", supplied: 100, sold: 30, returned: 0 },
        { productId: "prod-2", supplied: 180, sold: 115, returned: 5 },
        { productId: "prod-5", supplied: 120, sold: 82, returned: 0 },
        { productId: "prod-10", supplied: 90, sold: 64, returned: 0 },
      ],
    },
    {
      id: "dist-2",
      code: "DIST-002",
      name: "Navkar Enterprises",
      ownerName: "Hitesh Shah",
      phone: "+91 98250 44120",
      email: "orders@navkarenterprises.in",
      city: "Ahmedabad",
      state: "Gujarat",
      gstin: "24AAACN8832K1Z8",
      status: "active",
      creditLimit: 750000,
      outstandingBalance: 112400,
      joinedAt: "2024-01-10",
      lastActivity: "4 hours ago",
      stockItems: [
        { productId: "prod-1", supplied: 240, sold: 170, returned: 10 },
        { productId: "prod-4", supplied: 320, sold: 260, returned: 0 },
        { productId: "prod-7", supplied: 150, sold: 98, returned: 2 },
      ],
    },
    {
      id: "dist-3",
      code: "DIST-003",
      name: "Mahalaxmi Agencies",
      ownerName: "Sneha Deshmukh",
      phone: "+91 97650 88211",
      email: "sneha@mahalaxmiagency.in",
      city: "Nagpur",
      state: "Maharashtra",
      gstin: "27AAECM9012D1Z4",
      status: "active",
      creditLimit: 400000,
      outstandingBalance: 0,
      joinedAt: "2024-06-22",
      lastActivity: "Yesterday",
      stockItems: [
        { productId: "prod-2", supplied: 200, sold: 150, returned: 0 },
        { productId: "prod-3", supplied: 120, sold: 90, returned: 4 },
        { productId: "prod-6", supplied: 140, sold: 102, returned: 0 },
      ],
    },
    {
      id: "dist-4",
      code: "DIST-004",
      name: "Apex Distribution Hub",
      ownerName: "Vikram Reddy",
      phone: "+91 98490 33102",
      email: "vikram@apexhub.co.in",
      city: "Hyderabad",
      state: "Telangana",
      gstin: "36AABCA7711P1Z9",
      status: "active",
      creditLimit: 600000,
      outstandingBalance: 86200,
      joinedAt: "2024-04-05",
      lastActivity: "1 day ago",
      stockItems: [
        { productId: "prod-5", supplied: 210, sold: 145, returned: 0 },
        { productId: "prod-8", supplied: 160, sold: 108, returned: 6 },
        { productId: "prod-11", supplied: 110, sold: 72, returned: 0 },
      ],
    },
    {
      id: "dist-5",
      code: "DIST-005",
      name: "Deccan Retail Supply",
      ownerName: "Arjun Nair",
      phone: "+91 99001 55289",
      email: "arjun@deccansupply.in",
      city: "Bengaluru",
      state: "Karnataka",
      gstin: "29AABCD3345L1Z1",
      status: "active",
      creditLimit: 800000,
      outstandingBalance: 164000,
      joinedAt: "2023-11-18",
      lastActivity: "3 hours ago",
      stockItems: [
        { productId: "prod-1", supplied: 300, sold: 242, returned: 0 },
        { productId: "prod-10", supplied: 220, sold: 165, returned: 5 },
        { productId: "prod-13", supplied: 180, sold: 132, returned: 0 },
      ],
    },
    {
      id: "dist-6",
      code: "DIST-006",
      name: "Kaveri Distributors",
      ownerName: "Priya Subramanian",
      phone: "+91 98401 77432",
      email: "priya@kaveridist.in",
      city: "Chennai",
      state: "Tamil Nadu",
      gstin: "33AAACK2210R1Z7",
      status: "active",
      creditLimit: 450000,
      outstandingBalance: 32800,
      joinedAt: "2024-08-12",
      lastActivity: "2 days ago",
      stockItems: [
        { productId: "prod-4", supplied: 260, sold: 194, returned: 0 },
        { productId: "prod-9", supplied: 90, sold: 61, returned: 3 },
        { productId: "prod-12", supplied: 130, sold: 88, returned: 0 },
      ],
    },
    {
      id: "dist-7",
      code: "DIST-007",
      name: "Sahyadri Wholesale Mart",
      ownerName: "Prasad Joshi",
      phone: "+91 98231 66540",
      email: "prasad@sahyadrimart.in",
      city: "Nashik",
      state: "Maharashtra",
      gstin: "27AABCS6644N1Z3",
      status: "active",
      creditLimit: 350000,
      outstandingBalance: 21500,
      joinedAt: "2024-09-01",
      lastActivity: "5 hours ago",
      stockItems: [
        { productId: "prod-1", supplied: 140, sold: 95, returned: 0 },
        { productId: "prod-2", supplied: 160, sold: 118, returned: 0 },
        { productId: "prod-14", supplied: 120, sold: 76, returned: 0 },
      ],
    },
    {
      id: "dist-8",
      code: "DIST-008",
      name: "Rajputana Trade Links",
      ownerName: "Mahendra Singh",
      phone: "+91 98290 12377",
      email: "msingh@rajputanatradelinks.in",
      city: "Jaipur",
      state: "Rajasthan",
      gstin: "08AAACR5512B1Z5",
      status: "inactive",
      creditLimit: 300000,
      outstandingBalance: 74900,
      joinedAt: "2023-07-19",
      lastActivity: "18 days ago",
      stockItems: [
        { productId: "prod-6", supplied: 90, sold: 44, returned: 6 },
        { productId: "prod-7", supplied: 110, sold: 65, returned: 0 },
      ],
    },
  ],
  dispatches: [
    {
      id: "dsp-1",
      challanNo: "DC/2026-27/0418",
      distributorId: "dist-1",
      productId: "prod-1",
      quantity: 100,
      unitPrice: 240,
      date: "2026-12-19",
      notes: "Regular monthly stock replenishment",
      whatsappSent: true,
    },
    {
      id: "dsp-2",
      challanNo: "DC/2026-27/0417",
      distributorId: "dist-5",
      productId: "prod-10",
      quantity: 120,
      unitPrice: 260,
      date: "2026-12-18",
      notes: "Priority festive order via VRL Logistics",
      whatsappSent: true,
    },
    {
      id: "dsp-3",
      challanNo: "DC/2026-27/0416",
      distributorId: "dist-2",
      productId: "prod-4",
      quantity: 160,
      unitPrice: 140,
      date: "2026-12-17",
      notes: "Batch #NT-2612 dispatched",
      whatsappSent: true,
    },
    {
      id: "dsp-4",
      challanNo: "DC/2026-27/0415",
      distributorId: "dist-4",
      productId: "prod-11",
      quantity: 60,
      unitPrice: 340,
      date: "2026-12-16",
      notes: "Fragile — packed in double corrugated boxes",
      whatsappSent: false,
    },
    {
      id: "dsp-5",
      challanNo: "DC/2026-27/0414",
      distributorId: "dist-7",
      productId: "prod-2",
      quantity: 80,
      unitPrice: 125,
      date: "2026-12-15",
      notes: "Direct company van delivery",
      whatsappSent: true,
    },
  ],
  invoices: [
    {
      id: "inv-1",
      invoiceNo: "INV/2026-27/1084",
      distributorId: "dist-1",
      date: "2026-12-19",
      dueDate: "2027-01-03",
      placeOfSupply: "Maharashtra (27)",
      isInterState: false,
      items: [
        {
          productId: "prod-1",
          productName: "UltraFresh Liquid Detergent 1L",
          hsnCode: "34022010",
          quantity: 100,
          unitPrice: 240,
          gstRate: 18,
        },
        {
          productId: "prod-5",
          productName: "Cold-Pressed Groundnut Oil 1L",
          hsnCode: "15089091",
          quantity: 50,
          unitPrice: 310,
          gstRate: 5,
        },
      ],
      paymentStatus: "partial",
      paidAmount: 25000,
    },
    {
      id: "inv-2",
      invoiceNo: "INV/2026-27/1083",
      distributorId: "dist-2",
      date: "2026-12-17",
      dueDate: "2027-01-01",
      placeOfSupply: "Gujarat (24)",
      isInterState: true,
      items: [
        {
          productId: "prod-4",
          productName: "Neem & Tulsi Bath Soap (Pack of 4)",
          hsnCode: "34011190",
          quantity: 160,
          unitPrice: 140,
          gstRate: 12,
        },
        {
          productId: "prod-7",
          productName: "Steel Scrubber Set (12 Pcs)",
          hsnCode: "73231000",
          quantity: 100,
          unitPrice: 95,
          gstRate: 12,
        },
      ],
      paymentStatus: "unpaid",
      paidAmount: 0,
    },
    {
      id: "inv-3",
      invoiceNo: "INV/2026-27/1082",
      distributorId: "dist-3",
      date: "2026-12-14",
      dueDate: "2026-12-29",
      placeOfSupply: "Maharashtra (27)",
      isInterState: false,
      items: [
        {
          productId: "prod-2",
          productName: "Lemon Dishwash Gel 500ml",
          hsnCode: "34022090",
          quantity: 120,
          unitPrice: 125,
          gstRate: 18,
        },
      ],
      paymentStatus: "paid",
      paidAmount: 17700,
    },
    {
      id: "inv-4",
      invoiceNo: "INV/2026-27/1081",
      distributorId: "dist-5",
      date: "2026-12-12",
      dueDate: "2026-12-27",
      placeOfSupply: "Karnataka (29)",
      isInterState: true,
      items: [
        {
          productId: "prod-10",
          productName: "Assam Masala CTC Tea 500g",
          hsnCode: "09024020",
          quantity: 120,
          unitPrice: 260,
          gstRate: 5,
        },
        {
          productId: "prod-13",
          productName: "Gentle Baby Wipes (72 Wipes)",
          hsnCode: "34011990",
          quantity: 80,
          unitPrice: 149,
          gstRate: 12,
        },
      ],
      paymentStatus: "partial",
      paidAmount: 20000,
    },
  ],
  payments: [
    {
      id: "pay-1",
      referenceNo: "RZP_PY99281724",
      distributorId: "dist-1",
      invoiceNo: "INV/2026-27/1084",
      amount: 25000,
      mode: "Razorpay",
      status: "success",
      date: "2026-12-19",
      notes: "Online partial payment via distributor portal",
    },
    {
      id: "pay-2",
      referenceNo: "NEFT2612168831",
      distributorId: "dist-3",
      invoiceNo: "INV/2026-27/1082",
      amount: 17700,
      mode: "NEFT/RTGS",
      status: "success",
      date: "2026-12-16",
      notes: "Full invoice settlement",
    },
    {
      id: "pay-3",
      referenceNo: "UPI63512904412",
      distributorId: "dist-5",
      invoiceNo: "INV/2026-27/1081",
      amount: 20000,
      mode: "UPI",
      status: "success",
      date: "2026-12-15",
      notes: "Part payment received on company VPA",
    },
    {
      id: "pay-4",
      referenceNo: "CHQ-440219",
      distributorId: "dist-4",
      amount: 45000,
      mode: "Cheque",
      status: "pending",
      date: "2026-12-14",
      notes: "Awaiting bank clearance",
    },
    {
      id: "pay-5",
      referenceNo: "RZP_PY99281102",
      distributorId: "dist-2",
      amount: 35000,
      mode: "Razorpay",
      status: "failed",
      date: "2026-12-13",
      notes: "Bank timeout — retry link sent via WhatsApp",
    },
  ],
  returns: [
    {
      id: "ret-1",
      requestNo: "RET/2026-27/0089",
      distributorId: "dist-1",
      productId: "prod-2",
      quantity: 12,
      reason: "Damaged caps during transit",
      status: "pending",
      requestedAt: "2026-12-19",
    },
    {
      id: "ret-2",
      requestNo: "RET/2026-27/0088",
      distributorId: "dist-4",
      productId: "prod-8",
      quantity: 8,
      reason: "Crushed outer cartons received",
      status: "pending",
      requestedAt: "2026-12-18",
    },
    {
      id: "ret-3",
      requestNo: "RET/2026-27/0087",
      distributorId: "dist-2",
      productId: "prod-1",
      quantity: 10,
      reason: "Batch recall verification",
      status: "approved",
      requestedAt: "2026-12-12",
      resolvedAt: "2026-12-14",
      verificationNote: "Physically verified & restocked to Warehouse Bay B",
    },
    {
      id: "ret-4",
      requestNo: "RET/2026-27/0086",
      distributorId: "dist-6",
      productId: "prod-9",
      quantity: 5,
      reason: "Customer cancelled bulk order",
      status: "rejected",
      requestedAt: "2026-12-10",
      resolvedAt: "2026-12-11",
      verificationNote: "Outer seal opened — ineligible for restock",
    },
  ],
  stockLogs: [
    {
      id: "log-1",
      productId: "prod-1",
      type: "dispatch",
      quantityChange: -100,
      reason: "Dispatched to Shree Ganesh Traders (DC/2026-27/0418)",
      date: "2026-12-19",
    },
    {
      id: "log-2",
      productId: "prod-5",
      type: "stock_in",
      quantityChange: 500,
      reason: "Production batch #GO-2612 received",
      date: "2026-12-18",
    },
    {
      id: "log-3",
      productId: "prod-3",
      type: "damage",
      quantityChange: -18,
      reason: "Warehouse forklift handling damage",
      date: "2026-12-17",
    },
    {
      id: "log-4",
      productId: "prod-1",
      type: "return_in",
      quantityChange: 10,
      reason: "Approved return RET/2026-27/0087 from Navkar Enterprises",
      date: "2026-12-14",
    },
  ],
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value)
}

export function getDistributorTotals(distributor: Distributor) {
  return distributor.stockItems.reduce(
    (acc, item) => {
      acc.supplied += item.supplied
      acc.sold += item.sold
      acc.returned += item.returned
      acc.remaining += item.supplied - item.sold - item.returned
      return acc
    },
    { supplied: 0, sold: 0, returned: 0, remaining: 0 }
  )
}

export function calculateInvoiceTotals(invoice: Invoice) {
  let taxableValue = 0
  let totalTax = 0

  for (const item of invoice.items) {
    const lineTaxable = item.quantity * item.unitPrice
    const lineTax = (lineTaxable * item.gstRate) / 100
    taxableValue += lineTaxable
    totalTax += lineTax
  }

  return {
    taxableValue,
    cgst: invoice.isInterState ? 0 : totalTax / 2,
    sgst: invoice.isInterState ? 0 : totalTax / 2,
    igst: invoice.isInterState ? totalTax : 0,
    totalTax,
    grandTotal: taxableValue + totalTax,
  }
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}
