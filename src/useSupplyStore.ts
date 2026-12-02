import { useCallback, useEffect, useRef, useState } from "react";

export type StockStatus = "In Stock" | "Low Stock" | "Out of Stock";
export type RecordStatus = "Active" | "Inactive";

export type InventoryItem = {
  id: string;
  name: string;
  sku: string;
  warehouse: string;
  qty: number;
  min: number;
  unit: string;
  status: StockStatus;
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: string;
  stock: string;
  status: RecordStatus;
  description?: string;
  unit?: string;
};

export type Order = {
  id: string;
  supplier: string;
  value: string;
  status: "Draft" | "Pending" | "Processing" | "In transit" | "Delivered" | "Cancelled";
  expected: string;
  warehouse: string;
  notes?: string;
  orderDate?: string;
  lines?: { productId: string; name: string; qty: number; price: number }[];
};

export type Supplier = {
  id: string;
  name: string;
  category: string;
  contact: string;
  email: string;
  phone: string;
  rating: number;
  status: RecordStatus;
  address?: string;
  products?: string[];
  notes?: string;
};

export type Shipment = {
  id: string;
  orderId: string;
  carrier: string;
  origin: string;
  destination: string;
  expected: string;
  status: "Scheduled" | "In transit" | "Delivered" | "Delayed";
  trackingNumber?: string;
  dispatchedAt?: string;
  notes?: string;
  updatedAt?: string;
};

export type Report = {
  id: string;
  name: string;
  type: string;
  period: string;
  createdAt: string;
  status: "Ready" | "Scheduled";
  snapshot?: string;
  generatedAt?: string;
};

export type SupplyNotification = {
  id: string;
  icon: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  target: "inventory" | "shipments" | "orders" | "suppliers";
};

export type WarehouseSetting = {
  id: string;
  name: string;
  location: string;
  active: boolean;
  capacity?: number;
  inventoryName?: string;
};

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
};

export type SupplySettings = {
  profile: {
    fullName: string;
    email: string;
    company: string;
    location: string;
    phone?: string;
    jobTitle?: string;
    department?: string;
    picture?: string;
    language?: string;
    timeZone?: string;
    createdAt?: string;
    lastLogin?: string;
  };
  warehouses: WarehouseSetting[];
  notifications: {
    lowStock: boolean;
    orderUpdates: boolean;
    shipmentUpdates: boolean;
    weeklySummary: boolean;
  };
  stockRules: {
    reorderMultiplier: number;
    alertAtMinimum: boolean;
    allowNegativeStock: boolean;
  };
  team: TeamMember[];
};

export type SupplyState = {
  returns: { id: string; orderId: string; inventoryId: string; reason: string; qty: number; date: string; status: "Pending" | "Approved" | "Rejected" | "Completed"; reviewedBy?: string; reviewedAt?: string }[];
  activities: { id: string; user: string; action: string; module: string; timestamp: string }[];
  inventory: InventoryItem[];
  products: Product[];
  orders: Order[];
  suppliers: Supplier[];
  shipments: Shipment[];
  reports: Report[];
  notifications: SupplyNotification[];
  settings: SupplySettings;
};

const STORAGE_KEY = "supplyflow-data-v1";

export const defaultSupplyState: SupplyState = {
  returns: [
    { id: "RET-1001", orderId: "PO-10480", inventoryId: "inv-stl-4091", reason: "Damaged on arrival", qty: 2, date: "2025-06-11", status: "Completed" },
    { id: "RET-1002", orderId: "PO-10482", inventoryId: "inv-mtr-2051", reason: "Incorrect specification", qty: 1, date: "2025-06-12", status: "Pending" },
    { id: "RET-1003", orderId: "PO-10481", inventoryId: "inv-pkg-3012", reason: "Wrong Item", qty: 20, date: "2025-06-12", status: "Approved", reviewedBy: "Mona Ali", reviewedAt: "2025-06-12T10:00:00" },
    { id: "RET-1004", orderId: "PO-10479", inventoryId: "inv-ctn-1048", reason: "Damaged Product", qty: 10, date: "2025-06-10", status: "Rejected", reviewedBy: "Omar Adel", reviewedAt: "2025-06-11T11:30:00" },
  ],
  activities: [
    { id: "ACT-1", user: "Mona Ali", action: "Approved PO-10482", module: "Orders", timestamp: "2025-06-12T09:30:00" },
    { id: "ACT-2", user: "Ahmed Samir", action: "Received shipment SH-2839", module: "Shipments", timestamp: "2025-06-10T14:15:00" },
    { id: "ACT-3", user: "Omar Adel", action: "Updated Delta Industrial contact", module: "Suppliers", timestamp: "2025-06-09T11:20:00" },
  ],
  inventory: [
    {
      id: "inv-ctn-1048",
      name: "Premium Cotton Fabric",
      sku: "CTN-1048",
      warehouse: "Cairo Central",
      qty: 1840,
      min: 500,
      unit: "metres",
      status: "In Stock",
    },
    {
      id: "inv-mtr-2051",
      name: "Industrial Motor 5HP",
      sku: "MTR-2051",
      warehouse: "Alexandria Port",
      qty: 12,
      min: 20,
      unit: "units",
      status: "Low Stock",
    },
    {
      id: "inv-pkg-3012",
      name: "Corrugated Boxes L",
      sku: "PKG-3012",
      warehouse: "6th of October",
      qty: 2450,
      min: 1000,
      unit: "units",
      status: "In Stock",
    },
    {
      id: "inv-stl-4091",
      name: "Stainless Steel Sheets",
      sku: "STL-4091",
      warehouse: "Cairo Central",
      qty: 0,
      min: 80,
      unit: "sheets",
      status: "Out of Stock",
    },
    {
      id: "inv-pvc-5104",
      name: "PVC Resin Grade A",
      sku: "PVC-5104",
      warehouse: "Suez Logistics",
      qty: 340,
      min: 250,
      unit: "kg",
      status: "In Stock",
    },
    {
      id: "inv-cbl-6088",
      name: "Copper Cable 10mm",
      sku: "CBL-6088",
      warehouse: "Alexandria Port",
      qty: 78,
      min: 120,
      unit: "rolls",
      status: "Low Stock",
    },
  ],
  products: [
    {
      id: "prd-ctn-1048",
      name: "Premium Cotton Fabric",
      sku: "CTN-1048",
      category: "Raw Materials",
      price: "EGP 185.00",
      stock: "1,840 m",
      status: "Active",
    },
    {
      id: "prd-mtr-2051",
      name: "Industrial Motor 5HP",
      sku: "MTR-2051",
      category: "Machinery",
      price: "EGP 18,750.00",
      stock: "12 units",
      status: "Active",
    },
    {
      id: "prd-pkg-3012",
      name: "Corrugated Boxes L",
      sku: "PKG-3012",
      category: "Packaging",
      price: "EGP 24.50",
      stock: "2,450 units",
      status: "Active",
    },
    {
      id: "prd-stl-4091",
      name: "Stainless Steel Sheets",
      sku: "STL-4091",
      category: "Raw Materials",
      price: "EGP 2,480.00",
      stock: "0 sheets",
      status: "Inactive",
    },
    {
      id: "prd-pvc-5104",
      name: "PVC Resin Grade A",
      sku: "PVC-5104",
      category: "Chemicals",
      price: "EGP 96.00",
      stock: "340 kg",
      status: "Active",
    },
  ],
  orders: [
    {
      id: "PO-10482",
      supplier: "Delta Industrial Co.",
      value: "EGP 84,750",
      status: "In transit",
      expected: "12 Jun 2025",
      warehouse: "Cairo Central",
    },
    {
      id: "PO-10481",
      supplier: "Alexandria Packaging",
      value: "EGP 26,420",
      status: "Processing",
      expected: "11 Jun 2025",
      warehouse: "Alexandria Port",
    },
    {
      id: "PO-10480",
      supplier: "Cairo Metals Group",
      value: "EGP 142,900",
      status: "Delivered",
      expected: "10 Jun 2025",
      warehouse: "6th of October",
    },
    {
      id: "PO-10479",
      supplier: "Nile Textile Supply",
      value: "EGP 55,600",
      status: "Pending",
      expected: "09 Jun 2025",
      warehouse: "Cairo Central",
    },
  ],
  suppliers: [
    {
      id: "SUP-1001",
      name: "Delta Industrial Co.",
      category: "Machinery",
      contact: "Mostafa Nabil",
      email: "sales@delta-industrial.eg",
      phone: "+20 2 2456 9080",
      rating: 4.8,
      status: "Active",
    },
    {
      id: "SUP-1002",
      name: "Alexandria Packaging",
      category: "Packaging",
      contact: "Salma Hegazy",
      email: "orders@alexpack.eg",
      phone: "+20 3 486 2140",
      rating: 4.6,
      status: "Active",
    },
    {
      id: "SUP-1003",
      name: "Cairo Metals Group",
      category: "Raw Materials",
      contact: "Youssef Maher",
      email: "commercial@cairometals.eg",
      phone: "+20 2 3388 4210",
      rating: 4.4,
      status: "Active",
    },
    {
      id: "SUP-1004",
      name: "Nile Textile Supply",
      category: "Textiles",
      contact: "Dina Ashraf",
      email: "supply@niletextile.eg",
      phone: "+20 40 223 6812",
      rating: 4.7,
      status: "Active",
    },
  ],
  shipments: [
    {
      id: "SH-2841",
      orderId: "PO-10482",
      carrier: "Suez Logistics Group",
      origin: "Port Said",
      destination: "Cairo Central",
      expected: "12 Jun 2025",
      status: "In transit",
    },
    {
      id: "SH-2840",
      orderId: "PO-10481",
      carrier: "Egypt Express Freight",
      origin: "Alexandria",
      destination: "6th of October",
      expected: "13 Jun 2025",
      status: "Scheduled",
    },
    {
      id: "SH-2839",
      orderId: "PO-10480",
      carrier: "Nile Cargo",
      origin: "Suez",
      destination: "Alexandria Port",
      expected: "10 Jun 2025",
      status: "Delivered",
    },
  ],
  reports: [
    {
      id: "RPT-301",
      name: "Inventory Valuation Report",
      type: "Inventory",
      period: "June 2025",
      createdAt: "12 Jun 2025",
      status: "Ready",
    },
    {
      id: "RPT-300",
      name: "Supplier Performance Summary",
      type: "Suppliers",
      period: "Q2 2025",
      createdAt: "11 Jun 2025",
      status: "Ready",
    },
    {
      id: "RPT-299",
      name: "Order Fulfilment Report",
      type: "Orders",
      period: "May 2025",
      createdAt: "02 Jun 2025",
      status: "Ready",
    },
    {
      id: "RPT-298",
      name: "Shipment Activity Report",
      type: "Shipments",
      period: "Q2 2025",
      createdAt: "01 Jun 2025",
      status: "Scheduled",
    },
  ],
  notifications: [
    {
      id: "NTF-1",
      icon: "alert",
      title: "Low stock threshold reached",
      message: "Industrial Motor 5HP is below its minimum stock level.",
      time: "12 minutes ago",
      read: false,
      target: "inventory",
    },
    {
      id: "NTF-2",
      icon: "truck",
      title: "Shipment arriving today",
      message: "Shipment SH-2841 is scheduled to arrive at Alexandria Port.",
      time: "45 minutes ago",
      read: false,
      target: "shipments",
    },
    {
      id: "NTF-3",
      icon: "file",
      title: "Purchase order approved",
      message: "Purchase order PO-10482 was approved by Mona Ali.",
      time: "2 hours ago",
      read: false,
      target: "orders",
    },
    {
      id: "NTF-4",
      icon: "users",
      title: "Supplier profile updated",
      message: "Suez Logistics Group updated their contact details.",
      time: "Yesterday",
      read: true,
      target: "suppliers",
    },
  ],
  settings: {
    profile: {
      fullName: "Omar Adel",
      email: "omar@nilecommerce.eg",
      company: "Nile Commerce",
      location: "Cairo, Egypt",
    },
    warehouses: [
      { id: "WH-CAI", name: "Cairo Central Warehouse", location: "Nasr City, Cairo", active: true },
      {
        id: "WH-ALX",
        name: "Alexandria Port Warehouse",
        location: "Alexandria Port",
        active: true,
      },
      {
        id: "WH-OCT",
        name: "6th of October Warehouse",
        location: "Giza",
        active: true,
      },
      { id: "WH-SUZ", name: "Suez Logistics Hub", location: "Suez", active: true },
    ],
    notifications: {
      lowStock: true,
      orderUpdates: true,
      shipmentUpdates: true,
      weeklySummary: false,
    },
    stockRules: {
      reorderMultiplier: 2,
      alertAtMinimum: true,
      allowNegativeStock: false,
    },
    team: [
      {
        id: "TM-1",
        name: "Omar Adel",
        email: "omar@nilecommerce.eg",
        role: "Supply Chain Manager",
        active: true,
      },
      {
        id: "TM-2",
        name: "Mona Ali",
        email: "mona@nilecommerce.eg",
        role: "Purchasing Officer",
        active: true,
      },
      {
        id: "TM-3",
        name: "Ahmed Samir",
        email: "ahmed@nilecommerce.eg",
        role: "Warehouse Manager",
        active: true,
      },
    ],
  },
};

function loadState(): SupplyState {
  if (typeof window === "undefined") return defaultSupplyState;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultSupplyState;
    const parsed = JSON.parse(stored) as Partial<SupplyState>;
    return {
      ...defaultSupplyState,
      ...parsed,
      returns: [
        ...(parsed.returns || defaultSupplyState.returns),
        ...defaultSupplyState.returns.filter(item => ["RET-1003", "RET-1004"].includes(item.id) && parsed.returns && !parsed.returns.some(row => row.id === item.id)),
      ],
      settings: {
        ...defaultSupplyState.settings,
        ...parsed.settings,
        profile: { ...defaultSupplyState.settings.profile, ...parsed.settings?.profile },
        notifications: {
          ...defaultSupplyState.settings.notifications,
          ...parsed.settings?.notifications,
        },
        stockRules: {
          ...defaultSupplyState.settings.stockRules,
          ...parsed.settings?.stockRules,
        },
      },
    };
  } catch {
    return defaultSupplyState;
  }
}

function createId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useSupplyStore() {
  const [state, setState] = useState<SupplyState>(loadState);
  const previousState = useRef(state);
  useEffect(() => {
    const previous = previousState.current;
    previousState.current = state;
    if (previous === state || previous.activities !== state.activities) return;
    const keys = ["inventory", "products", "orders", "suppliers", "shipments", "reports", "settings"] as const;
    const changes = keys.filter(key => previous[key] !== state[key]);
    if (!changes.length) return;
    setState(current => ({ ...current, activities: [...changes.map(key => ({
      id: createId("ACT"), user: current.settings.profile.fullName,
      action: key === "settings" ? "Updated account settings" : `${state[key].length > previous[key].length ? "Created" : state[key].length < previous[key].length ? "Deleted" : "Updated"} ${key} records`,
      module: key[0].toUpperCase() + key.slice(1), timestamp: new Date().toISOString(),
    })), ...current.activities] }));
  }, [state]);
  const logActivity = useCallback((action: string, module: string) => {
    setState(current => ({ ...current, activities: [{
      id: createId("ACT"), user: current.settings.profile.fullName, action, module,
      timestamp: new Date().toISOString(),
    }, ...current.activities] }));
  }, []);
  const addReturn = useCallback((item: Omit<SupplyState["returns"][number], "id" | "status">) => {
    setState(current => ({ ...current, returns: [{ ...item, id: createId("RET"), status: "Pending" }, ...current.returns] }));
  }, []);
  const updateReturn = useCallback((id: string, status: SupplyState["returns"][number]["status"]) => {
    setState(current => {
      const record = current.returns.find(item => item.id === id);
      if (!record || (record.status !== "Pending" && !(record.status === "Approved" && status === "Completed"))) return current;
      const item = current.inventory.find(item => item.id === record.inventoryId);
      if (status === "Completed" && (!item || item.qty < record.qty)) return current;
      return { ...current, returns: current.returns.map(item => item.id === id ? { ...item, status, reviewedBy: status === "Completed" ? item.reviewedBy : current.settings.profile.fullName, reviewedAt: status === "Completed" ? item.reviewedAt : new Date().toISOString() } : item),
        inventory: status === "Completed" ? current.inventory.map(item => {
          if (item.id !== record.inventoryId) return item;
          const qty = item.qty - record.qty;
          return { ...item, qty, status: (qty === 0 ? "Out of Stock" : qty <= item.min ? "Low Stock" : "In Stock") as StockStatus };
        }) : current.inventory };
    });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The prototype remains usable when storage is unavailable or full.
    }
  }, [state]);

  const setCollection = useCallback(
    <
      K extends keyof Pick<
        SupplyState,
        "inventory" | "products" | "orders" | "suppliers" | "shipments" | "reports"
      >,
    >(
      key: K,
      value: SupplyState[K],
    ) => {
      setState((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const addInventory = useCallback((item: Omit<InventoryItem, "id">) => {
    setState((current) => ({
      ...current,
      inventory: [{ ...item, id: createId("inv") }, ...current.inventory],
    }));
  }, []);
  const updateInventory = useCallback((id: string, patch: Partial<InventoryItem>) => {
    setState((current) => ({
      ...current,
      inventory: current.inventory.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);
  const deleteInventory = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      inventory: current.inventory.filter((item) => item.id !== id),
    }));
  }, []);

  const addProduct = useCallback((item: Omit<Product, "id">) => {
    setState((current) => ({
      ...current,
      products: [{ ...item, id: createId("prd") }, ...current.products],
    }));
  }, []);
  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setState((current) => ({
      ...current,
      products: current.products.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);
  const deleteProduct = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      products: current.products.filter((item) => item.id !== id),
    }));
  }, []);

  const addOrder = useCallback((item: Omit<Order, "id">) => {
    setState((current) => ({
      ...current,
      orders: [{ ...item, id: createId("PO") }, ...current.orders],
    }));
  }, []);
  const updateOrder = useCallback((id: string, patch: Partial<Order>) => {
    setState((current) => ({
      ...current,
      orders: current.orders.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);
  const deleteOrder = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      orders: current.orders.filter((item) => item.id !== id),
    }));
  }, []);

  const addSupplier = useCallback((item: Omit<Supplier, "id">) => {
    setState((current) => ({
      ...current,
      suppliers: [{ ...item, id: createId("SUP") }, ...current.suppliers],
    }));
  }, []);
  const updateSupplier = useCallback((id: string, patch: Partial<Supplier>) => {
    setState((current) => ({
      ...current,
      suppliers: current.suppliers.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);
  const deleteSupplier = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      suppliers: current.suppliers.filter((item) => item.id !== id),
    }));
  }, []);

  const addShipment = useCallback((item: Omit<Shipment, "id">) => {
    setState((current) => ({
      ...current,
      shipments: [{ ...item, id: createId("SH") }, ...current.shipments],
    }));
  }, []);
  const updateShipment = useCallback((id: string, patch: Partial<Shipment>) => {
    setState((current) => ({
      ...current,
      shipments: current.shipments.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);
  const deleteShipment = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      shipments: current.shipments.filter((item) => item.id !== id),
    }));
  }, []);

  const addReport = useCallback((item: Omit<Report, "id">) => {
    setState((current) => ({
      ...current,
      reports: [{ ...item, id: createId("RPT") }, ...current.reports],
    }));
  }, []);
  const updateReport = useCallback((id: string, patch: Partial<Report>) => {
    setState((current) => ({
      ...current,
      reports: current.reports.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }, []);
  const deleteReport = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      reports: current.reports.filter((item) => item.id !== id),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((current) => ({
      ...current,
      notifications: current.notifications.map((item) =>
        item.id === id ? { ...item, read: true } : item,
      ),
    }));
  }, []);
  const markAllNotificationsRead = useCallback(() => {
    setState((current) => ({
      ...current,
      notifications: current.notifications.map((item) => ({ ...item, read: true })),
    }));
  }, []);
  const updateSettings = useCallback((settings: SupplySettings) => {
    setState((current) => ({ ...current, settings }));
  }, []);

  return {
    logActivity,
    addReturn,
    updateReturn,
    state,
    setCollection,
    addInventory,
    updateInventory,
    deleteInventory,
    addProduct,
    updateProduct,
    deleteProduct,
    addOrder,
    updateOrder,
    deleteOrder,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    addShipment,
    updateShipment,
    deleteShipment,
    addReport,
    updateReport,
    deleteReport,
    markNotificationRead,
    markAllNotificationsRead,
    updateSettings,
  };
}
