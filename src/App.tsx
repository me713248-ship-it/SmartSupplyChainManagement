import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  InventoryItem as StoredInventoryItem,
  Product,
  SupplySettings,
  useSupplyStore,
} from "./useSupplyStore";

type SupplyStore = ReturnType<typeof useSupplyStore>;

type Page =
  | "login"
  | "signup"
  | "forgot"
  | "dashboard"
  | "overview"
  | "inventory"
  | "add-inventory"
  | "inventory-details"
  | "low-stock"
  | "products"
  | "add-product"
  | "product-details"
  | "orders"
  | "create-order"
  | "order-details"
  | "order-tracking"
  | "suppliers"
  | "add-supplier"
  | "supplier-details"
  | "shipments"
  | "reports"
  | "create-report"
  | "report-details"
  | "notifications"
  | "settings"
  | "profile"
  | "warehouses"
  | "returns"
  | "activity-log"
  | "create-shipment"
  | "shipment-details";

type InventoryItem = {
  name: string;
  sku: string;
  warehouse: string;
  qty: number;
  min: number;
  unit: string;
  status: "In Stock" | "Low Stock" | "Out of Stock";
};

const inventoryData: InventoryItem[] = [
  {
    name: "Premium Cotton Fabric",
    sku: "CTN-1048",
    warehouse: "Cairo Central",
    qty: 1840,
    min: 500,
    unit: "metres",
    status: "In Stock",
  },
  {
    name: "Industrial Motor 5HP",
    sku: "MTR-2051",
    warehouse: "Alexandria Port",
    qty: 12,
    min: 20,
    unit: "units",
    status: "Low Stock",
  },
  {
    name: "Corrugated Boxes L",
    sku: "PKG-3012",
    warehouse: "6th of October",
    qty: 2450,
    min: 1000,
    unit: "units",
    status: "In Stock",
  },
  {
    name: "Stainless Steel Sheets",
    sku: "STL-4091",
    warehouse: "Cairo Central",
    qty: 0,
    min: 80,
    unit: "sheets",
    status: "Out of Stock",
  },
  {
    name: "PVC Resin Grade A",
    sku: "PVC-5104",
    warehouse: "Suez Logistics",
    qty: 340,
    min: 250,
    unit: "kg",
    status: "In Stock",
  },
  {
    name: "Copper Cable 10mm",
    sku: "CBL-6088",
    warehouse: "Alexandria Port",
    qty: 78,
    min: 120,
    unit: "rolls",
    status: "Low Stock",
  },
];

const productData = [
  {
    name: "Premium Cotton Fabric",
    sku: "CTN-1048",
    category: "Raw Materials",
    price: "EGP 185.00",
    stock: "1,840 m",
    status: "Active",
  },
  {
    name: "Industrial Motor 5HP",
    sku: "MTR-2051",
    category: "Machinery",
    price: "EGP 18,750.00",
    stock: "12 units",
    status: "Active",
  },
  {
    name: "Corrugated Boxes L",
    sku: "PKG-3012",
    category: "Packaging",
    price: "EGP 24.50",
    stock: "2,450 units",
    status: "Active",
  },
  {
    name: "Stainless Steel Sheets",
    sku: "STL-4091",
    category: "Raw Materials",
    price: "EGP 2,480.00",
    stock: "0 sheets",
    status: "Inactive",
  },
  {
    name: "PVC Resin Grade A",
    sku: "PVC-5104",
    category: "Chemicals",
    price: "EGP 96.00",
    stock: "340 kg",
    status: "Active",
  },
];

const pageTitles: Record<Page, string> = {
  login: "Login",
  signup: "Create account",
  forgot: "Forgot password",
  dashboard: "Dashboard",
  overview: "Supply Chain Overview",
  inventory: "Inventory",
  "add-inventory": "Add Inventory Item",
  "inventory-details": "Inventory Item Details",
  "low-stock": "Low Stock Alerts",
  products: "Products",
  "add-product": "Add Product",
  "product-details": "Product Details",
  orders: "Orders",
  "create-order": "Create Purchase Order",
  "order-details": "Order Details",
  "order-tracking": "Order Tracking",
  suppliers: "Suppliers",
  "add-supplier": "Add Supplier",
  "supplier-details": "Supplier Details & Performance",
  shipments: "Shipments",
  "create-shipment": "Create Shipment",
  "shipment-details": "Shipment Details",
  reports: "Reports & Analytics",
  "create-report": "Create Report",
  "report-details": "Detailed Report",
  notifications: "Notifications",
  settings: "Settings",
  profile: "User Profile",
  warehouses: "Warehouse Management",
  returns: "Returns Management",
  "activity-log": "Activity Log",
};

const navItems: { page: Page; label: string; icon: string }[] = [
  { page: "dashboard", label: "Dashboard", icon: "grid" },
  { page: "inventory", label: "Inventory", icon: "box" },
  { page: "products", label: "Products", icon: "tag" },
  { page: "orders", label: "Orders", icon: "file" },
  { page: "suppliers", label: "Suppliers", icon: "users" },
  { page: "shipments", label: "Shipments", icon: "truck" },
  { page: "reports", label: "Reports & Analytics", icon: "chart" },
  { page: "notifications", label: "Notifications", icon: "bell" },
  { page: "settings", label: "Settings", icon: "settings" },
  { page: "warehouses", label: "Warehouses", icon: "box" },
  { page: "returns", label: "Returns", icon: "package" },
  { page: "activity-log", label: "Activity Log", icon: "file" },
];

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    box: (
      <>
        <path d="m21 8-9 5-9-5 9-5 9 5Z" />
        <path d="m3 8 9 5 9-5v9l-9 5-9-5V8Z" />
        <path d="M12 13v9" />
      </>
    ),
    tag: (
      <>
        <path d="M20 13 13 20l-9-9V4h7l9 9Z" />
        <circle cx="8.5" cy="8.5" r="1.2" />
      </>
    ),
    file: (
      <>
        <path d="M6 3h9l4 4v14H6z" />
        <path d="M14 3v5h5M9 13h6M9 17h6" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    truck: (
      <>
        <path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z" />
        <circle cx="7" cy="19" r="2" />
        <circle cx="18" cy="19" r="2" />
      </>
    ),
    chart: (
      <>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1 1.55V21h-4v-.08a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3v-4h.08a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3h4v.08a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9c.13.6.68 1 1.3 1h.3v4h-.3c-.62 0-1.17.4-1.3 1Z" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    more: (
      <>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    alert: (
      <>
        <path d="M12 3 2 21h20L12 3Z" />
        <path d="M12 9v5M12 18h.01" />
      </>
    ),
    package: (
      <>
        <path d="M4 7h16v14H4zM8 7V3h8v4M4 12h16" />
      </>
    ),
    arrow: <path d="m5 12 5 5L20 7" />,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3M21 3v18h-6" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.box}
    </svg>
  );
}

function Button({
  children,
  variant = "primary",
  icon,
  onClick,
  type = "button",
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  icon?: string;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button type={type} className={`btn btn-${variant}`} onClick={onClick}>
      {icon && <Icon name={icon} size={16} />} {children}
    </button>
  );
}

function Badge({
  children,
  tone = "green",
}: {
  children: ReactNode;
  tone?: "green" | "amber" | "red" | "blue" | "gray";
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

function Field({
  label,
  placeholder,
  type = "text",
  required,
  defaultValue,
  name,
}: {
  label: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  name?: string;
}) {
  return (
    <label className="field">
      <span>
        {label}
        {required && <b> *</b>}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        min={type === "number" ? 0 : undefined}
        step={type === "number" ? "any" : undefined}
        pattern={required && type === "text" ? ".*\\S.*" : undefined}
        defaultValue={defaultValue}
      />
    </label>
  );
}

function SelectField({
  label,
  options,
  defaultValue,
  name,
  required,
}: {
  label: string;
  options: string[];
  defaultValue?: string;
  name?: string;
  required?: boolean;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select name={name} defaultValue={defaultValue} required={required}>
        {options.map((option) => (
          <option key={option} value={option.startsWith("Select ") ? "" : option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>;
}

function downloadPrototypeFile(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function reportSnapshot(store: SupplyStore, type: string, period: string) {
  const data = type === "Inventory" ? store.state.inventory : type === "Suppliers" ? store.state.suppliers : type === "Shipments" ? store.state.shipments : store.state.orders;
  return `SupplyFlow ${type} report\nReporting label: ${period}\nGenerated: ${new Date().toLocaleString("en-GB")}\nCurrent local snapshot (${data.length} records). The reporting label does not filter historical data.\n\n${JSON.stringify(data, null, 2)}`;
}

function Modal({
  title,
  children,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const elements = () => Array.from(dialog?.querySelectorAll<HTMLElement>('button, input, select, textarea, [tabindex="0"]') || []).filter(item => !item.hasAttribute("disabled"));
    elements()[0]?.focus();
    const handle = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
      if (event.key !== "Tab") return;
      const list = elements();
      const first = list[0], last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    dialog?.addEventListener("keydown", handle);
    return () => { dialog?.removeEventListener("keydown", handle); previous?.focus(); };
  }, []);
  return (
    <div ref={dialogRef} className="modal-layer" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button className="modal-backdrop" aria-label="Close dialog" onClick={onClose} />
      <div className="modal">
        <div className="modal-head">
          <div className="modal-icon">
            <Icon name="file" />
          </div>
          <div>
            <h3 id="modal-title">{title}</h3>
            <p>Review the details before continuing.</p>
          </div>
          <button aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  note,
  icon,
  tone = "teal",
}: {
  label: string;
  value: string;
  note: string;
  icon: string;
  tone?: string;
}) {
  return (
    <Card className="kpi">
      <div className={`kpi-icon ${tone}`}>
        <Icon name={icon} />
      </div>
      <div className="kpi-copy">
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{note}</span>
      </div>
    </Card>
  );
}

function AuthPage({ page, go }: { page: Page; go: (page: Page) => void }) {
  const [message, setMessage] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (page === "forgot") setMessage("Reset instructions have been sent to your email.");
    else {
      if (page === "signup") {
        window.localStorage.setItem(
          "supplyflow-account",
          JSON.stringify({ createdAt: new Date().toISOString(), accountType: "Business" }),
        );
      }
      window.localStorage.setItem("supplyflow-authenticated", "true");
      try { window.localStorage.setItem("supplyflow-last-login", new Date().toISOString()); } catch {}
      go("dashboard");
    }
  };
  return (
    <div className="auth-page">
      <aside className="auth-brand">
        <div className="brand brand-light">
          <span className="brand-mark">
            <Icon name="package" size={22} />
          </span>
          <span>
            Supply<span>Flow</span>
          </span>
        </div>
        <div className="auth-message">
          <span className="eyebrow">SMARTER OPERATIONS. STRONGER BUSINESS.</span>
          <h1>One platform for your entire supply chain.</h1>
          <p>
            Connect inventory, suppliers, purchasing, and shipments with clarity across every
            operation.
          </p>
          <div className="feature-line">
            <Icon name="check" />
            <span>
              <b>Real-time visibility</b>
              <small>Monitor inventory and orders at a glance</small>
            </span>
          </div>
          <div className="feature-line">
            <Icon name="check" />
            <span>
              <b>Rule-based alerts</b>
              <small>Stay ahead of shortages and delays</small>
            </span>
          </div>
          <div className="feature-line">
            <Icon name="check" />
            <span>
              <b>Built for local business</b>
              <small>EGP pricing and Egyptian operations</small>
            </span>
          </div>
        </div>
        <p className="auth-foot">© 2025 SupplyFlow. Smart Supply Chain Management.</p>
      </aside>
      <main className="auth-form-wrap">
        <div className="auth-form">
          <div className="mobile-brand brand">
            <span className="brand-mark">
              <Icon name="package" size={22} />
            </span>
            <span>
              Supply<span>Flow</span>
            </span>
          </div>
          <span className="auth-kicker">
            {page === "signup"
              ? "GET STARTED"
              : page === "forgot"
                ? "ACCOUNT RECOVERY"
                : "WELCOME BACK"}
          </span>
          <h2>
            {page === "signup"
              ? "Create your account"
              : page === "forgot"
                ? "Reset your password"
                : "Sign in to SupplyFlow"}
          </h2>
          <p>
            {page === "signup"
              ? "Set up your workspace in a few simple steps."
              : page === "forgot"
                ? "Enter your work email and we'll send reset instructions."
                : "Enter your details to access your workspace."}
          </p>
          <form onSubmit={submit}>
            {page === "signup" && (
              <div className="form-grid">
                <Field label="Full name" placeholder="e.g. Omar Hassan" required />
                <Field label="Company name" placeholder="e.g. Nile Manufacturing" required />
              </div>
            )}
            <Field label="Work email" placeholder="name@company.com" type="email" required />
            {page !== "forgot" && (
              <Field
                label="Password"
                placeholder="At least 8 characters"
                type="password"
                required
              />
            )}
            {page === "signup" && (
              <>
                <Field
                  label="Confirm password"
                  placeholder="Re-enter password"
                  type="password"
                  required
                />
                <SelectField
                  label="Account type"
                  options={[
                    "Business owner",
                    "Supply chain manager",
                    "Warehouse manager",
                    "Purchasing officer",
                  ]}
                />
              </>
            )}
            {page === "login" && (
              <div className="form-row auth-options">
                <label>
                  <input type="checkbox" /> Remember me
                </label>
                <button type="button" className="link-btn" onClick={() => go("forgot")}>
                  Forgot password?
                </button>
              </div>
            )}
            {message && (
              <div className="success-message">
                <Icon name="check" />
                {message}
              </div>
            )}
            <Button type="submit">
              {page === "signup"
                ? "Create account"
                : page === "forgot"
                  ? "Send reset instructions"
                  : "Sign in to workspace"}
            </Button>
          </form>
          <p className="switch-auth">
            {page === "signup"
              ? "Already have an account?"
              : page === "forgot"
                ? "Remember your password?"
                : "New to SupplyFlow?"}{" "}
            <button onClick={() => go(page === "login" ? "signup" : "login")}>
              {page === "login" ? "Create account" : "Back to sign in"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}

function Sidebar({
  page,
  go,
  open,
  close,
  unreadCount,
  profile,
}: {
  page: Page;
  go: (p: Page) => void;
  open: boolean;
  close: () => void;
  unreadCount: number;
  profile: SupplySettings["profile"];
}) {
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const dismiss = (event: MouseEvent) => { if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setAccountOpen(false); accountRef.current?.querySelector("button")?.focus(); } };
    document.addEventListener("mousedown", dismiss);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", dismiss); document.removeEventListener("keydown", escape); };
  }, []);
  return (
    <>
      <aside className={`sidebar overflow-y-auto ${open ? "open" : ""}`}>
        <div className="sidebar-brand brand brand-light">
          <span className="brand-mark">
            <Icon name="package" size={20} />
          </span>
          <span>
            Supply<span>Flow</span>
          </span>
          <button className="mobile-close" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="workspace">
          <span>
            {profile.company
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </span>
          <div>
            <b>{profile.company}</b>
            <small>Enterprise workspace</small>
          </div>
          <Icon name="chevron" size={14} />
        </div>
        <p className="nav-label">WORKSPACE</p>
        <nav>
          {navItems.map((item) => (
            <button
              key={item.page}
              className={`${page === item.page || (item.page === "shipments" && ["create-shipment", "shipment-details"].includes(page)) || (item.page === "inventory" && ["add-inventory", "inventory-details", "low-stock"].includes(page)) || (item.page === "products" && ["add-product", "product-details"].includes(page)) || (item.page === "orders" && ["create-order", "order-details", "order-tracking"].includes(page)) || (item.page === "suppliers" && ["add-supplier", "supplier-details"].includes(page)) || (item.page === "reports" && ["create-report", "report-details"].includes(page)) ? "active" : ""}`}
              onClick={() => {
                go(item.page);
                close();
              }}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.page === "notifications" && unreadCount > 0 && <em>{unreadCount}</em>}
            </button>
          ))}
        </nav>
        <div className="sidebar-help">
          <span>
            <Icon name="alert" />
          </span>
          <b>Need assistance?</b>
          <p>Visit our help centre or contact support.</p>
          <button onClick={() => go("settings")}>Open Help Centre</button>
        </div>
        <div className="relative" ref={accountRef}>
          {accountOpen && <div className="absolute bottom-full left-0 z-50 mb-2 w-full rounded-lg border border-slate-600 bg-[#142D4E] p-2 shadow-xl">
            {(["My Profile", "Account Settings", "Log Out"] as const).map((label, index) => <button key={label} className="flex min-h-11 w-full items-center gap-2 rounded px-3 text-left text-sm text-white hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-teal-300" onClick={() => {
              setAccountOpen(false); close();
              if (index === 2) { try { localStorage.removeItem("supplyflow-authenticated"); } catch {} }
              go(index === 0 ? "profile" : index === 1 ? "settings" : "login");
            }}><Icon name={index === 0 ? "users" : index === 1 ? "settings" : "logout"} />{label}</button>)}
          </div>}
        <button type="button" aria-label="Open account menu" aria-expanded={accountOpen} className="sidebar-user w-full min-h-11 border-0 bg-transparent text-left focus-visible:ring-2 focus-visible:ring-teal-300" onClick={() => setAccountOpen(!accountOpen)}>
          <span>
            {profile.fullName
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </span>
          <div>
            <b>{profile.fullName}</b>
            <small>Supply Chain Manager</small>
          </div>
          <Icon name="more" />
        </button>
        </div>
      </aside>
      {open && <div className="overlay sidebar-overlay" onClick={close} />}
    </>
  );
}

function Topbar({
  page,
  go,
  menu,
  unreadCount,
  profile,
  onSearch,
}: {
  page: Page;
  go: (p: Page) => void;
  menu: () => void;
  unreadCount: number;
  profile: SupplySettings["profile"];
  onSearch: (query: string) => void;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("global-supply-search")?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);
  return (
    <header className="topbar">
      <button className="menu-btn" onClick={menu}>
        <Icon name="menu" />
      </button>
      <div className="title-block">
        <p>
          <button className="breadcrumb-home" onClick={() => go("dashboard")}>
            Workspace
          </button>{" "}
          <span>/</span> {pageTitles[page]}
        </p>
        <h1>{pageTitles[page]}</h1>
      </div>
      <div className="top-actions">
        <label className="global-search">
          <Icon name="search" />
          <input
            id="global-supply-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && search.trim()) onSearch(search.trim());
            }}
            placeholder="Search products, orders, suppliers..."
          />
          <kbd>⌘ K</kbd>
        </label>
        <button
          className="notification-btn"
          onClick={() => go("notifications")}
          aria-label="Notifications"
        >
          <Icon name="bell" />
          {unreadCount > 0 && <i />}
        </button>
        <div className="profile-wrap">
          <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)}>
            <span>
              {profile.fullName
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </span>
            <div>
              <b>{profile.fullName}</b>
              <small>Manager</small>
            </div>
            <Icon name="chevron" size={13} />
          </button>
          {profileOpen && (
            <div className="profile-menu">
              <button onClick={() => { go("profile"); setProfileOpen(false); }}>
                <Icon name="users" /> My profile
              </button>
              <button
                onClick={() => {
                  go("settings");
                  setProfileOpen(false);
                }}
              >
                <Icon name="settings" />
                Account settings
              </button>
              <button
                onClick={() => {
                  window.localStorage.removeItem("supplyflow-authenticated");
                  go("login");
                }}
              >
                <Icon name="logout" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function AppShell({
  page,
  go,
  store,
  selectedId,
  openRecord,
}: {
  page: Page;
  go: (p: Page) => void;
  store: SupplyStore;
  selectedId: string;
  openRecord: (page: Page, id: string) => void;
}) {
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const notify = (text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 2600);
  };
  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        go={go}
        open={mobileNav}
        close={() => setMobileNav(false)}
        unreadCount={store.state.notifications.filter((item) => !item.read).length}
        profile={store.state.settings.profile}
      />
      <div className="app-main">
        <Topbar
          page={page}
          go={go}
          menu={() => setMobileNav(true)}
          unreadCount={store.state.notifications.filter((item) => !item.read).length}
          profile={store.state.settings.profile}
          onSearch={(query) => {
            const term = query.toLowerCase();
            const product = store.state.products.find(
              (item) =>
                item.name.toLowerCase().includes(term) || item.sku.toLowerCase().includes(term),
            );
            const inventory = store.state.inventory.find(
              (item) =>
                item.name.toLowerCase().includes(term) || item.sku.toLowerCase().includes(term),
            );
            const order = store.state.orders.find(
              (item) =>
                item.id.toLowerCase().includes(term) || item.supplier.toLowerCase().includes(term),
            );
            const supplier = store.state.suppliers.find((item) =>
              item.name.toLowerCase().includes(term),
            );
            if (product) openRecord("product-details", product.id);
            else if (inventory) openRecord("inventory-details", inventory.id);
            else if (order) openRecord("order-details", order.id);
            else if (supplier) openRecord("supplier-details", supplier.id);
            else notify(`No records found for "${query}".`);
          }}
        />
        <main className="page-content">
          <PageContent
            page={page}
            go={go}
            notify={notify}
            store={store}
            selectedId={selectedId}
            openRecord={openRecord}
          />
        </main>
      </div>
      {toast && (
        <div className="toast">
          <span>
            <Icon name="check" />
          </span>
          <div>
            <b>Success</b>
            <p>{toast}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function PageHead({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <span>{eyebrow}</span>}
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}

function Dashboard({
  go,
  store,
  openRecord,
}: {
  go: (p: Page) => void;
  store: SupplyStore;
  openRecord: (page: Page, id: string) => void;
}) {
  const [period, setPeriod] = useState("Last 6 months");
  const orders = store.state.orders.slice(0, 4);
  return (
    <>
      <PageHead
        title={`Good morning, ${store.state.settings.profile.fullName.split(" ")[0]}`}
        description="Here’s what’s happening across your supply chain today."
      >
        <Button variant="secondary" icon="chart" onClick={() => go("overview")}>
          Supply overview
        </Button>
        <Button icon="plus" onClick={() => go("add-inventory")}>
          Add inventory
        </Button>
      </PageHead>
      <div className="kpi-grid six">
        <Kpi
          label="Total products"
          value={String(store.state.products.length)}
          note="Current catalogue"
          icon="tag"
        />
        <Kpi
          label="Inventory value"
          value="EGP 4.82M"
          note="+8.2% vs last month"
          icon="chart"
          tone="blue"
        />
        <Kpi
          label="Pending orders"
          value={String(store.state.orders.filter((item) => item.status === "Pending").length)}
          note="Need approval"
          icon="file"
          tone="amber"
        />
        <Kpi
          label="Active suppliers"
          value={String(store.state.suppliers.filter((item) => item.status === "Active").length)}
          note="Approved network"
          icon="users"
          tone="purple"
        />
        <Kpi
          label="Low stock items"
          value={String(store.state.inventory.filter((item) => item.status !== "In Stock").length)}
          note="Requires attention"
          icon="alert"
          tone="red"
        />
        <Kpi
          label="Incoming shipments"
          value={String(
            store.state.shipments.filter((item) => item.status === "In transit").length,
          )}
          note="Currently in transit"
          icon="truck"
          tone="cyan"
        />
      </div>
      <div className="dashboard-grid">
        <Card className="chart-card wide">
          <div className="card-head">
            <div>
              <h3>Inventory overview</h3>
              <p>Stock value by month</p>
            </div>
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option>Last 6 months</option>
              <option>This year</option>
            </select>
          </div>
          <div className="chart-summary">
            <strong>EGP 4.82M</strong>
            <Badge>+8.2%</Badge>
            <span>vs previous period</span>
          </div>
          <LineChart />
        </Card>
        <Card className="chart-card">
          <div className="card-head">
            <div>
              <h3>Order status</h3>
              <p>Current purchase orders</p>
            </div>
            <button aria-label="View orders" onClick={() => go("orders")}>
              <Icon name="more" />
            </button>
          </div>
          <Donut />
          <div className="donut-legend">
            <span>
              <i className="navy" />
              Processing <b>18</b>
            </span>
            <span>
              <i className="teal" />
              In transit <b>12</b>
            </span>
            <span>
              <i className="amber" />
              Pending <b>8</b>
            </span>
          </div>
        </Card>
      </div>
      <div className="dashboard-grid bottom">
        <Card className="table-card wide">
          <div className="card-head">
            <div>
              <h3>Recent orders</h3>
              <p>Latest purchasing activity</p>
            </div>
            <button className="text-action" onClick={() => go("orders")}>
              View all <Icon name="chevron" size={14} />
            </button>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>SUPPLIER</th>
                  <th>VALUE</th>
                  <th>STATUS</th>
                  <th>EXPECTED</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {orders.map((row, i) => (
                  <tr key={row.id}>
                    <td>
                      <button
                        className="table-link"
                        onClick={() => openRecord("order-details", row.id)}
                      >
                        #{row.id}
                      </button>
                    </td>
                    <td>{row.supplier}</td>
                    <td>
                      <b>{row.value}</b>
                    </td>
                    <td>
                      <Badge tone={i === 2 ? "green" : i === 3 ? "amber" : "blue"}>
                        {row.status}
                      </Badge>
                    </td>
                    <td>{row.expected}</td>
                    <td>
                      <button
                        className="icon-button"
                        aria-label={`View ${row.id}`}
                        onClick={() => openRecord("order-details", row.id)}
                      >
                        <Icon name="chevron" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card className="activity-card">
          <div className="card-head">
            <div>
              <h3>Recent activity</h3>
              <p>Latest updates</p>
            </div>
          </div>
          {[
            ["truck", "Shipment SH-2841 arrived", "Alexandria Port · 12 min ago"],
            ["alert", "Low stock threshold reached", "Industrial Motor 5HP · 42 min ago"],
            ["file", "Order PO-10482 approved", "Approved by Mona Ali · 1 hr ago"],
            ["users", "New supplier added", "Suez Logistics Group · 3 hrs ago"],
          ].map((a, i) => (
            <div className="activity" key={a[1]}>
              <span className={`activity-icon a${i}`}>
                <Icon name={a[0]} />
              </span>
              <div>
                <b>{a[1]}</b>
                <small>{a[2]}</small>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}

function LineChart() {
  return (
    <div className="line-chart">
      <div className="y-labels">
        <span>5M</span>
        <span>4M</span>
        <span>3M</span>
        <span>2M</span>
        <span>1M</span>
      </div>
      <svg viewBox="0 0 680 190" preserveAspectRatio="none">
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0c9b8f" stopOpacity=".22" />
            <stop offset="100%" stopColor="#0c9b8f" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="grid-lines" d="M0 20H680M0 58H680M0 96H680M0 134H680M0 172H680" />
        <path
          className="area"
          d="M0 143 C70 138 80 126 136 130 S230 106 272 112 S360 84 408 94 S500 63 544 73 S620 42 680 48 V190H0Z"
        />
        <path
          className="line"
          d="M0 143 C70 138 80 126 136 130 S230 106 272 112 S360 84 408 94 S500 63 544 73 S620 42 680 48"
        />
        <g className="dots">
          <circle cx="0" cy="143" r="4" />
          <circle cx="136" cy="130" r="4" />
          <circle cx="272" cy="112" r="4" />
          <circle cx="408" cy="94" r="4" />
          <circle cx="544" cy="73" r="4" />
          <circle cx="680" cy="48" r="4" />
        </g>
      </svg>
      <div className="x-labels">
        <span>Jan</span>
        <span>Feb</span>
        <span>Mar</span>
        <span>Apr</span>
        <span>May</span>
        <span>Jun</span>
      </div>
    </div>
  );
}

function Donut() {
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="44" className="donut-bg" />
        <circle cx="60" cy="60" r="44" className="donut-one" />
        <circle cx="60" cy="60" r="44" className="donut-two" />
      </svg>
      <div>
        <b>38</b>
        <span>Total orders</span>
      </div>
    </div>
  );
}

function SupplyOverview({ notify }: { notify: (s: string) => void }) {
  const [period, setPeriod] = useState("Jan–Jun 2025");
  const allMonths = [
    { month: "Jan", actual: 90, target: 95 },
    { month: "Feb", actual: 91, target: 95 },
    { month: "Mar", actual: 92, target: 95 },
    { month: "Apr", actual: 93, target: 95 },
    { month: "May", actual: 94, target: 95 },
    { month: "Jun", actual: 92, target: 95 },
  ];
  const quarter = period === "Apr–Jun 2025";
  const months = quarter ? allMonths.slice(3) : allMonths;
  const onTime = months.reduce((sum, month) => sum + month.actual, 0) / months.length;
  const turnover = quarter ? 1.9 : 3.8;
  const metrics = [
    { label: "Inventory Accuracy", actual: quarter ? 98.6 : 98.4, target: 98, unit: "%", lower: false, strict: false },
    { label: "Supplier Lead Time", actual: quarter ? 6.2 : 6.4, target: 7, unit: " days", lower: true, strict: true },
    { label: "Order Cycle Time", actual: 4.2, target: 4, unit: " days", lower: true, strict: false },
    { label: "Stock-out Rate", actual: 2.1, target: 2, unit: "%", lower: true, strict: true },
  ].map(metric => ({ ...metric, met: metric.lower ? (metric.strict ? metric.actual < metric.target : metric.actual <= metric.target) : metric.actual >= metric.target }));
  const metCount = metrics.filter(metric => metric.met).length;
  const cards = [
    { title: "Inventory Overview", value: "EGP 4.82M", detail: "97.9% availability · June closing stock", icon: "box", progress: 100 - metrics[3].actual },
    { title: "Supplier Overview", value: "86 active", detail: "4.6 / 5 average rating · June close", icon: "users", progress: 4.6 / 5 * 100 },
    { title: "Orders Overview", value: "38 open", detail: "EGP 1.24M committed · June close", icon: "file", progress: 96 },
    { title: "Shipment Activity", value: "9 incoming", detail: `${onTime.toFixed(1)}% on-time rate · ${period}`, icon: "truck", progress: onTime },
  ];
  const targetText = (metric: typeof metrics[number]) => `${metric.lower ? metric.strict ? "<" : "≤" : "≥"} ${metric.target}${metric.unit}`;
  return (
    <>
      <PageHead
        eyebrow="EXECUTIVE VIEW"
        title="Supply Chain Overview"
        description={`A consolidated view of operational health · ${period} · illustrative sample data.`}
      >
        <Button
          variant="secondary"
          onClick={() => {
            downloadPrototypeFile(
              "supply-chain-summary.txt",
              [
                "SupplyFlow operational summary — illustrative sample data",
                `Reporting period: ${period}`,
                `Status: Needs attention — ${metrics.length - metCount} of ${metrics.length} KPIs outside target`,
                ...metrics.map(metric => `${metric.label}: Actual ${metric.actual}${metric.unit}; Target ${targetText(metric)}; ${metric.met ? "Target met" : "Outside target"}`),
                `Inventory turnover: ${turnover.toFixed(1)}x for ${period} (not annualized)`,
                "Order fulfilment: 96%",
                `On-time delivery: ${onTime.toFixed(1)}% (equal-weight monthly average); Target 95%`,
                ...cards.map(card => `${card.title}: ${card.value}; ${card.detail}`),
                "Monthly on-time delivery — Actual vs Target",
                ...months.map(month => `${month.month} 2025: Actual ${month.actual}%; Target ${month.target}%`),
              ].join("\n"),
            );
            notify("Supply chain summary exported.");
          }}
        >
          Export summary
        </Button>
        <Button
          onClick={() => setPeriod(quarter ? "Jan–Jun 2025" : "Apr–Jun 2025")}
        >
          Set reporting period
        </Button>
      </PageHead>
      <Card className="health-banner !border-l-amber-600">
        <div className="health-score">
          <span>{metCount}</span>
          <small>/ {metrics.length}</small>
        </div>
        <div>
          <Badge tone="amber"><span className="text-xs">NEEDS ATTENTION</span></Badge>
          <h3>Two KPIs are outside their targets</h3>
          <p className="!text-sm !text-slate-600">
            Order Cycle Time (4.2 days vs ≤ 4) and Stock-out Rate (2.1% vs &lt; 2%)
            need attention. {metCount} of {metrics.length} summary targets achieved.
          </p>
        </div>
        <div className="health-metrics">
          <span>
            <b>96%</b>
            <small className="!text-xs !text-slate-600">Order fulfilment · {period}</small>
          </span>
          <span>
            <b>{onTime.toFixed(1)}%</b>
            <small className="!text-xs !text-slate-600">On-time delivery · {period}</small>
          </span>
          <span>
            <b>{turnover.toFixed(1)}×</b>
            <small className="!text-xs !text-slate-600">Inventory turnover · {period}<br />Not annualized</small>
          </span>
        </div>
      </Card>
      <div className="overview-cards">
        {cards.map((card) => (
          <Card key={card.title} className="overview-stat min-w-0">
            <span>
              <Icon name={card.icon} />
            </span>
            <div className="min-w-0">
              <p className="!text-sm !text-slate-600">{card.title}</p>
              <h3>{card.value}</h3>
              <small className="!text-xs !text-slate-600">{card.detail}</small>
              {card.title === "Orders Overview" && <small className="!text-xs !text-slate-600"> · 96% fulfilment</small>}
              <div className="progress" role="img" aria-label={`${card.title}: ${card.progress.toFixed(1)}% ${card.title === "Supplier Overview" ? "of maximum rating" : card.title === "Inventory Overview" ? "availability" : card.title === "Orders Overview" ? "fulfilment" : "on-time delivery"}`}>
                <i style={{ width: `${card.progress}%` }} />
              </div>
            </div>
          </Card>
        ))}
      </div>
      <div className="dashboard-grid">
        <Card className="chart-card wide">
          <div className="card-head">
            <div>
              <h3>On-time delivery — Actual vs Target (%)</h3>
              <p className="!text-sm !text-slate-600">{period} · Monthly rates · Target 95%</p>
            </div>
            <select aria-label="Reporting period" className="!min-h-11 !text-sm" value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option>Jan–Jun 2025</option>
              <option>Apr–Jun 2025</option>
            </select>
          </div>
          <BarChart months={months} />
          <p className="mt-4 text-sm text-slate-600">Period actual: {onTime.toFixed(1)}% · Target: 95% · Equal-weight monthly average. Delivery rate is shown separately from the four summary KPIs.</p>
        </Card>
        <Card className="!p-5 min-w-0">
          <div className="card-head">
            <div>
              <h3>Performance summary</h3>
              <p className="!text-sm !text-slate-600">Actual vs Target · {period}</p>
            </div>
          </div>
          {metrics.map((metric) => (
            <div className="metric-row !grid-cols-[minmax(0,1fr)_auto] !gap-3" key={metric.label}>
              <div>
                <b className="!text-sm">{metric.label}</b>
                <small className="!text-xs !text-slate-600">Target {targetText(metric)}</small>
                <small className={`!text-xs !font-semibold ${metric.met ? "!text-emerald-800" : "!text-amber-800"}`}>{metric.met ? "Target met" : "Outside target"}</small>
              </div>
              <span className={`!text-sm ${metric.met ? "text-emerald-800" : "text-amber-800"}`}>{metric.actual}{metric.unit}</span>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}

function BarChart({ months }: { months: { month: string; actual: number; target: number }[] }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap justify-between gap-3 text-sm text-slate-600">
        <span>Scale: 0–100%</span>
        <div className="flex gap-4"><span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-[var(--teal)]" />Actual</span><span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-slate-300" />Target</span></div>
      </div>
      <div className="overflow-x-auto">
    <div className="bar-chart min-w-[420px]" role="img" aria-label={`On-time delivery, 2025, scale 0 to 100 percent. ${months.map(month => `${month.month}: Actual ${month.actual}%, Target ${month.target}%`).join("; ")}`}>
      {months.map((month) => (
        <div className="bar-group" key={month.month}>
          <span className="!text-xs !text-slate-600 whitespace-nowrap">{month.actual}% / {month.target}%</span>
          <div className="!h-[170px]">
            <i title={`Actual ${month.actual}%`} style={{ height: `${month.actual}%` }} />
            <i title={`Target ${month.target}%`} style={{ height: `${month.target}%` }} />
          </div>
          <span className="!text-xs !text-slate-600">{month.month}</span>
        </div>
      ))}
    </div>
      </div>
    </div>
  );
}

function InventoryList({
  go,
  items,
  openRecord,
}: {
  go: (p: Page) => void;
  items: StoredInventoryItem[];
  openRecord: (page: Page, id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All status");
  const [warehouse, setWarehouse] = useState("All warehouses");
  const [page, setPage] = useState(1);
  const pageSize = 4;
  const filtered = items.filter(
    (item) =>
      (item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.sku.toLowerCase().includes(query.toLowerCase())) &&
      (filter === "All status" || item.status === filter) &&
      (warehouse === "All warehouses" || item.warehouse === warehouse),
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  return (
    <>
      <PageHead
        title="Inventory"
        description="Track stock levels and warehouse availability across all products."
      >
        <Button variant="secondary" onClick={() => go("low-stock")} icon="alert">
          Low stock alerts
        </Button>
        <Button variant="secondary" onClick={() => go("warehouses")}>Warehouses</Button>
        <Button icon="plus" onClick={() => go("add-inventory")}>
          Add inventory item
        </Button>
      </PageHead>
      <div className="kpi-grid four">
        <Kpi
          label="Inventory items"
          value={items.length.toLocaleString()}
          note="Across 4 warehouses"
          icon="box"
        />
        <Kpi
          label="Total units"
          value={items.reduce((sum, item) => sum + item.qty, 0).toLocaleString()}
          note="+3.4% this month"
          icon="package"
          tone="blue"
        />
        <Kpi
          label="Low stock"
          value={String(items.filter((item) => item.status === "Low Stock").length)}
          note="Needs attention"
          icon="alert"
          tone="amber"
        />
        <Kpi
          label="Out of stock"
          value={String(items.filter((item) => item.status === "Out of Stock").length)}
          note="Immediate action"
          icon="alert"
          tone="red"
        />
      </div>
      <Card className="table-card">
        <div className="table-tools">
          <label>
            <Icon name="search" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by product or SKU..."
            />
          </label>
          <div>
            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setPage(1);
              }}
            >
              <option>All status</option>
              <option>In Stock</option>
              <option>Low Stock</option>
              <option>Out of Stock</option>
            </select>
            <select
              value={warehouse}
              onChange={(e) => {
                setWarehouse(e.target.value);
                setPage(1);
              }}
            >
              <option>All warehouses</option>
              <option>Cairo Central</option>
              <option>Alexandria Port</option>
              <option>6th of October</option>
              <option>Suez Logistics</option>
            </select>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>WAREHOUSE</th>
                <th>AVAILABLE</th>
                <th>MIN. STOCK</th>
                <th>STATUS</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id} onDoubleClick={() => openRecord("inventory-details", item.id)}>
                  <td>
                    <div className="product-cell">
                      <span>
                        <Icon name="box" />
                      </span>
                      <div>
                        <button onClick={() => openRecord("inventory-details", item.id)}>
                          {item.name}
                        </button>
                        <small>{item.sku}</small>
                      </div>
                    </div>
                  </td>
                  <td>{item.warehouse}</td>
                  <td>
                    <b>{item.qty.toLocaleString()}</b> <small>{item.unit}</small>
                  </td>
                  <td>
                    {item.min.toLocaleString()} {item.unit}
                  </td>
                  <td>
                    <Badge
                      tone={
                        item.status === "In Stock"
                          ? "green"
                          : item.status === "Low Stock"
                            ? "amber"
                            : "red"
                      }
                    >
                      {item.status}
                    </Badge>
                  </td>
                  <td>
                    <button
                      className="icon-button"
                      aria-label={`View ${item.name}`}
                      onClick={() => openRecord("inventory-details", item.id)}
                    >
                      <Icon name="more" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>
            Showing {filtered.length ? (currentPage - 1) * pageSize + 1 : 0} to{" "}
            {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} results
          </span>
          <div>
            <button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
              Previous
            </button>
            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                className={currentPage === index + 1 ? "active" : ""}
                onClick={() => setPage(index + 1)}
              >
                {index + 1}
              </button>
            ))}
            <button disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>
              Next
            </button>
          </div>
        </div>
      </Card>
    </>
  );
}

function InventoryForm({
  go,
  notify,
  products,
  addInventory,
}: {
  go: (p: Page) => void;
  notify: (s: string) => void;
  products: Product[];
  addInventory: SupplyStore["addInventory"];
}) {
  const [error, setError] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget as HTMLFormElement);
    const name = String(data.get("product") || "");
    const qty = Number(data.get("quantity"));
    const min = Number(data.get("minimum"));
    if (!name || name === "Select a product" || qty < 0 || min < 0) {
      setError("Choose a product and enter valid non-negative stock quantities.");
      return;
    }
    const warehouse = String(data.get("warehouse")).replace(" Warehouse", "").replace(" Hub", "");
    const unitMap: Record<string, string> = {
      Units: "units",
      "Kilograms (kg)": "kg",
      "Metres (m)": "metres",
      "Litres (L)": "litres",
      Boxes: "boxes",
      Rolls: "rolls",
    };
    addInventory({
      name,
      sku: String(data.get("sku")),
      warehouse,
      qty,
      min,
      unit: unitMap[String(data.get("unit"))] || "units",
      status: qty === 0 ? "Out of Stock" : qty <= min ? "Low Stock" : "In Stock",
    });
    notify("Inventory item saved successfully.");
    go("inventory");
  };
  return (
    <>
      <PageHead
        title="Add new inventory item"
        description="Create a stock record and assign it to a warehouse."
      />
      <form onSubmit={submit}>
        {error && <div className="form-error">{error}</div>}
        <Card className="form-card">
          <div className="form-section-head">
            <span>1</span>
            <div>
              <h3>Item information</h3>
              <p>Choose a product and define its stock identifier.</p>
            </div>
          </div>
          <div className="two-col-form">
            <SelectField
              label="Product"
              name="product"
              required
              options={["Select a product", ...products.map((product) => product.name)]}
            />
            <Field name="sku" label="SKU" placeholder="e.g. CTN-1048" required />
          </div>
        </Card>
        <Card className="form-card">
          <div className="form-section-head">
            <span>2</span>
            <div>
              <h3>Stock details</h3>
              <p>Set the warehouse, available quantity, and reorder level.</p>
            </div>
          </div>
          <div className="two-col-form">
            <SelectField
              label="Warehouse"
              name="warehouse"
              options={[
                "Cairo Central Warehouse",
                "Alexandria Port Warehouse",
                "6th of October Warehouse",
                "Suez Logistics Hub",
              ]}
            />
            <Field
              name="quantity"
              label="Initial quantity"
              placeholder="0"
              type="number"
              required
            />
            <Field
              name="minimum"
              label="Minimum stock level"
              placeholder="0"
              type="number"
              required
            />
            <SelectField
              label="Unit of measurement"
              name="unit"
              options={["Units", "Kilograms (kg)", "Metres (m)", "Litres (L)", "Boxes", "Rolls"]}
            />
          </div>
        </Card>
        <div className="form-actions">
          <Button variant="secondary" onClick={() => go("inventory")}>
            Cancel
          </Button>
          <Button type="submit">Save inventory item</Button>
        </div>
      </form>
    </>
  );
}

function InventoryDetails({
  go,
  item,
  updateInventory,
  deleteInventory,
  notify,
}: {
  go: (p: Page) => void;
  item: StoredInventoryItem;
  updateInventory: SupplyStore["updateInventory"];
  deleteInventory: SupplyStore["deleteInventory"];
  notify: (s: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [qty, setQty] = useState(item.qty);
  const [minimum, setMinimum] = useState(item.min);
  const [historyPeriod, setHistoryPeriod] = useState("Last 30 days");
  return (
    <>
      <PageHead
        eyebrow={`INVENTORY / ${item.sku}`}
        title={item.name}
        description="Complete stock record and movement history."
      >
        <Button variant="secondary" onClick={() => go("inventory")}>
          Back to inventory
        </Button>
        <Button variant="danger" onClick={() => setDeleting(true)}>
          Delete
        </Button>
        <Button onClick={() => setEditing(true)}>Edit record</Button>
      </PageHead>
      <div className="detail-grid">
        <Card className="detail-summary">
          <div className="detail-product">
            <span>
              <Icon name="box" size={28} />
            </span>
            <div>
              <Badge
                tone={
                  item.status === "In Stock"
                    ? "green"
                    : item.status === "Low Stock"
                      ? "amber"
                      : "red"
                }
              >
                {item.status.toUpperCase()}
              </Badge>
              <h3>{item.name}</h3>
              <p>SKU: {item.sku} · Inventory record</p>
            </div>
          </div>
          <div className="detail-values">
            <div>
              <span>Current stock</span>
              <b>
                {item.qty.toLocaleString()} <small>{item.unit}</small>
              </b>
            </div>
            <div>
              <span>Minimum level</span>
              <b>
                {item.min.toLocaleString()} <small>{item.unit}</small>
              </b>
            </div>
            <div>
              <span>Available value</span>
              <b>EGP {(item.qty * 185).toLocaleString()}</b>
            </div>
          </div>
        </Card>
        <Card>
          <div className="card-head">
            <div>
              <h3>Warehouse information</h3>
              <p>Primary stock location</p>
            </div>
          </div>
          <div className="info-list">
            <span>
              <small>Warehouse</small>
              <b>{item.warehouse}</b>
            </span>
            <span>
              <small>Storage zone</small>
              <b>Zone B · Rack 14</b>
            </span>
            <span>
              <small>Last stock count</small>
              <b>10 June 2025</b>
            </span>
            <span>
              <small>Record owner</small>
              <b>Ahmed Samir</b>
            </span>
          </div>
        </Card>
      </div>
      <Card className="table-card">
        <div className="card-head">
          <div>
            <h3>Stock movement history</h3>
            <p>All inbound and outbound adjustments</p>
          </div>
          <select value={historyPeriod} onChange={(e) => setHistoryPeriod(e.target.value)}>
            <option>Last 30 days</option>
            <option>Last 90 days</option>
            <option>This year</option>
          </select>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>DATE</th>
                <th>REFERENCE</th>
                <th>TYPE</th>
                <th>QUANTITY</th>
                <th>BALANCE</th>
                <th>UPDATED BY</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["12 Jun 2025", "GRN-2841", "Stock received", "+500 m", "1,840 m", "Ahmed Samir"],
                ["08 Jun 2025", "SO-5842", "Order dispatched", "−240 m", "1,340 m", "Mona Ali"],
                ["02 Jun 2025", "ADJ-221", "Count adjustment", "+20 m", "1,580 m", "Ahmed Samir"],
                ["28 May 2025", "SO-5798", "Order dispatched", "−180 m", "1,560 m", "Mona Ali"],
              ].map((r, i) => (
                <tr key={r[1]}>
                  <td>{r[0]}</td>
                  <td className="table-link">{r[1]}</td>
                  <td>
                    <Badge tone={i === 1 || i === 3 ? "blue" : "green"}>{r[2]}</Badge>
                  </td>
                  <td className={r[3].startsWith("+") ? "positive" : "negative"}>
                    <b>{r[3]}</b>
                  </td>
                  <td>{r[4]}</td>
                  <td>{r[5]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {editing && (
        <Modal
          title="Edit inventory record"
          confirmLabel="Save changes"
          onClose={() => setEditing(false)}
          onConfirm={() => {
            updateInventory(item.id, {
              qty,
              min: minimum,
              status: qty === 0 ? "Out of Stock" : qty <= minimum ? "Low Stock" : "In Stock",
            });
            setEditing(false);
            notify("Inventory record updated.");
          }}
        >
          <div className="two-col-form">
            <label className="field">
              <span>Current quantity</span>
              <input type="number" min="0" value={qty} onChange={(e) => setQty(+e.target.value)} />
            </label>
            <label className="field">
              <span>Minimum stock level</span>
              <input
                type="number"
                min="0"
                value={minimum}
                onChange={(e) => setMinimum(+e.target.value)}
              />
            </label>
          </div>
        </Modal>
      )}
      {deleting && (
        <Modal
          title="Delete inventory record?"
          confirmLabel="Delete record"
          onClose={() => setDeleting(false)}
          onConfirm={() => {
            deleteInventory(item.id);
            notify("Inventory record deleted.");
            go("inventory");
          }}
        >
          <p className="confirm-copy">
            This removes {item.name} from inventory. This action cannot be undone.
          </p>
        </Modal>
      )}
    </>
  );
}

function LowStock({
  go,
  notify,
  items,
  addOrder,
}: {
  go: (p: Page) => void;
  notify: (s: string) => void;
  items: StoredInventoryItem[];
  addOrder: SupplyStore["addOrder"];
}) {
  const lows = items.filter((i) => i.status !== "In Stock");
  const [reorderItem, setReorderItem] = useState<StoredInventoryItem | null>(null);
  return (
    <>
      <PageHead
        title="Low stock alerts"
        description="Items at or below their predefined minimum stock level."
      >
        <Button variant="secondary" onClick={() => go("inventory")}>
          View all inventory
        </Button>
        <Button
          onClick={() => {
            lows.forEach((item) =>
              addOrder({
                supplier: "Pending supplier assignment",
                value: "EGP 0",
                status: "Pending",
                expected: "To be scheduled",
                warehouse: item.warehouse,
                notes: `Rule-based reorder for ${item.name}`,
              }),
            );
            notify("Reorder requests created for all low stock items.");
          }}
        >
          Reorder all
        </Button>
      </PageHead>
      <Card className="alert-summary">
        <span>
          <Icon name="alert" size={26} />
        </span>
        <div>
          <h3>{lows.length} items require attention</h3>
          <p>
            Reorder suggestions are calculated from each item's predefined minimum stock level. No
            automated prediction is used.
          </p>
        </div>
      </Card>
      <div className="alert-list">
        {lows.map((item) => {
          const reorder = Math.max(item.min * 2 - item.qty, item.min);
          const level = Math.min((item.qty / item.min) * 100, 100);
          return (
            <Card className="alert-item" key={item.sku}>
              <div className="alert-product">
                <span>
                  <Icon name="box" />
                </span>
                <div>
                  <Badge tone={item.status === "Out of Stock" ? "red" : "amber"}>
                    {item.status}
                  </Badge>
                  <h3>{item.name}</h3>
                  <p>
                    {item.sku} · {item.warehouse}
                  </p>
                </div>
              </div>
              <div className="stock-indicator">
                <div>
                  <span>Current stock</span>
                  <b>
                    {item.qty} {item.unit}
                  </b>
                </div>
                <div className="stock-bar">
                  <i style={{ width: `${level}%` }} className={item.qty === 0 ? "red" : ""} />
                </div>
                <small>
                  Minimum: {item.min} {item.unit}
                </small>
              </div>
              <div className="reorder-rule">
                <small>RULE-BASED SUGGESTION</small>
                <b>
                  Reorder {reorder} {item.unit}
                </b>
                <span>Restores stock to 2× minimum level</span>
              </div>
              <Button onClick={() => setReorderItem(item)}>Create reorder</Button>
            </Card>
          );
        })}
      </div>
      {reorderItem && (
        <Modal
          title="Create reorder request"
          confirmLabel="Confirm reorder"
          onClose={() => setReorderItem(null)}
          onConfirm={() => {
            addOrder({
              supplier: "Pending supplier assignment",
              value: "EGP 0",
              status: "Pending",
              expected: "To be scheduled",
              warehouse: reorderItem.warehouse,
              notes: `Rule-based reorder for ${reorderItem.name}`,
            });
            notify(`Reorder request created for ${reorderItem.name}.`);
            setReorderItem(null);
          }}
        >
          <div className="modal-product">
            <span>
              <Icon name="box" />
            </span>
            <div>
              <b>{reorderItem.name}</b>
              <small>
                {reorderItem.sku} · {reorderItem.warehouse}
              </small>
            </div>
          </div>
          <div className="modal-rule">
            <span>Suggested quantity</span>
            <b>
              {Math.max(reorderItem.min * 2 - reorderItem.qty, reorderItem.min)} {reorderItem.unit}
            </b>
            <small>Based on the predefined rule: restore stock to twice the minimum level.</small>
          </div>
        </Modal>
      )}
    </>
  );
}

function Products({
  go,
  products,
  openRecord,
}: {
  go: (p: Page) => void;
  products: Product[];
  openRecord: (page: Page, id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [status, setStatus] = useState("All status");
  const [page, setPage] = useState(1);
  const pageSize = 4;
  const rows = products.filter(
    (p) =>
      (p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.sku.toLowerCase().includes(query.toLowerCase())) &&
      (category === "All categories" || p.category === category) &&
      (status === "All status" || p.status === status),
  );
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = rows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  return (
    <>
      <PageHead
        title="Products"
        description="Manage your central product catalogue, pricing, and availability."
      >
        <Button icon="plus" onClick={() => openRecord("add-product", "")}>
          Add product
        </Button>
      </PageHead>
      <Card className="table-card">
        <div className="table-tools">
          <label>
            <Icon name="search" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search products or SKU..."
            />
          </label>
          <div>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option>All categories</option>
              <option>Raw Materials</option>
              <option>Machinery</option>
              <option>Packaging</option>
              <option>Chemicals</option>
            </select>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option>All status</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>CATEGORY</th>
                <th>UNIT PRICE</th>
                <th>STOCK</th>
                <th>STATUS</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.map((p, i) => (
                <tr key={p.id}>
                  <td>
                    <div className="product-cell">
                      <span className={`product-thumb p${i}`}>
                        <Icon name="package" />
                      </span>
                      <div>
                        <button onClick={() => openRecord("product-details", p.id)}>
                          {p.name}
                        </button>
                        <small>{p.sku}</small>
                      </div>
                    </div>
                  </td>
                  <td>{p.category}</td>
                  <td>
                    <b>{p.price}</b>
                  </td>
                  <td>{p.stock}</td>
                  <td>
                    <Badge tone={p.status === "Active" ? "green" : "gray"}>{p.status}</Badge>
                  </td>
                  <td>
                    <button
                      className="icon-button"
                      aria-label={`View ${p.name}`}
                      onClick={() => openRecord("product-details", p.id)}
                    >
                      <Icon name="more" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>
            Showing {rows.length ? (currentPage - 1) * pageSize + 1 : 0} to{" "}
            {Math.min(currentPage * pageSize, rows.length)} of {rows.length} products
          </span>
          <div>
            <button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
              Previous
            </button>
            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                className={currentPage === index + 1 ? "active" : ""}
                onClick={() => setPage(index + 1)}
              >
                {index + 1}
              </button>
            ))}
            <button disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>
              Next
            </button>
          </div>
        </div>
      </Card>
    </>
  );
}

function ProductForm({
  go,
  notify,
  product,
  addProduct,
  updateProduct,
  products,
}: {
  go: (p: Page) => void;
  notify: (s: string) => void;
  product?: Product;
  addProduct: SupplyStore["addProduct"];
  updateProduct: SupplyStore["updateProduct"];
  products: Product[];
}) {
  const [error, setError] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget as HTMLFormElement);
    const sku = String(data.get("sku")).trim();
    if (!String(data.get("name")).trim() || !sku || !data.get("category") || !Number.isFinite(Number(data.get("price"))) || Number(data.get("price")) < 0) {
      setError("Enter a product name, unique SKU, category, and valid non-negative price.");
      return;
    }
    if (
      products.some(
        (item) => item.sku.toLowerCase() === sku.toLowerCase() && item.id !== product?.id,
      )
    ) {
      setError("A product with this SKU already exists.");
      return;
    }
    const record = {
      name: String(data.get("name")).trim(),
      sku,
      category: String(data.get("category")),
      price: `EGP ${Number(data.get("price")).toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      stock: product?.stock || "0 units",
      status: String(data.get("status")) as "Active" | "Inactive",
      description: String(data.get("description")),
      unit: String(data.get("unit")),
    };
    if (product) updateProduct(product.id, record);
    else addProduct(record);
    notify(product ? "Product updated successfully." : "Product saved successfully.");
    go("products");
  };
  return (
    <>
      <PageHead
        title={product ? "Edit product" : "Add product"}
        description={
          product
            ? "Update this product's catalogue information."
            : "Add a new item to the central product catalogue."
        }
      />
      <form onSubmit={submit}>
        {error && <div className="form-error">{error}</div>}
        <Card className="form-card">
          <div className="form-section-head">
            <span>
              <Icon name="tag" />
            </span>
            <div>
              <h3>Product information</h3>
              <p>Enter the product identity and classification.</p>
            </div>
          </div>
          <div className="two-col-form">
            <Field
              name="name"
              label="Product name"
              placeholder="e.g. Premium Cotton Fabric"
              defaultValue={product?.name}
              required
            />
            <Field
              name="sku"
              label="SKU"
              placeholder="e.g. CTN-1048"
              defaultValue={product?.sku}
              required
            />
            <SelectField
              label="Category"
              name="category"
              required
              defaultValue={product?.category}
              options={["Select category", "Raw Materials", "Machinery", "Packaging", "Chemicals"]}
            />
            <SelectField
              label="Unit of measurement"
              name="unit"
              defaultValue={product?.unit}
              options={["Units", "Kilograms (kg)", "Metres (m)", "Litres (L)", "Boxes"]}
            />
            <label className="field full">
              <span>Description</span>
              <textarea
                name="description"
                placeholder="Add a clear product description..."
                rows={5}
                defaultValue={product?.description}
              />
            </label>
          </div>
        </Card>
        <Card className="form-card">
          <div className="form-section-head">
            <span>2</span>
            <div>
              <h3>Pricing</h3>
              <p>Set the standard unit price for purchase orders.</p>
            </div>
          </div>
          <div className="two-col-form">
            <Field
              name="price"
              label="Unit price (EGP)"
              placeholder="0.00"
              type="number"
              defaultValue={product?.price.replace(/[^\d.]/g, "")}
              required
            />
            <SelectField
              name="status"
              label="Product status"
              defaultValue={product?.status}
              options={["Active", "Inactive"]}
            />
          </div>
        </Card>
        <div className="form-actions">
          <Button variant="secondary" onClick={() => go("products")}>
            Cancel
          </Button>
          <Button type="submit">Save product</Button>
        </div>
      </form>
    </>
  );
}

function ProductDetails({
  go,
  product,
  inventory,
  deleteProduct,
  notify,
}: {
  go: (p: Page) => void;
  product: Product;
  inventory: StoredInventoryItem[];
  deleteProduct: SupplyStore["deleteProduct"];
  notify: (s: string) => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const related = inventory.filter((item) => item.sku === product.sku);
  return (
    <>
      <PageHead
        eyebrow={`PRODUCTS / ${product.sku}`}
        title={product.name}
        description="Product information, pricing, and stock availability."
      >
        <Button variant="secondary" onClick={() => go("products")}>
          Back to products
        </Button>
        <Button variant="danger" onClick={() => setDeleting(true)}>
          Delete
        </Button>
        <Button onClick={() => go("add-product")}>Edit product</Button>
      </PageHead>
      <div className="detail-grid">
        <Card className="product-profile">
          <div className="large-product-icon">
            <Icon name="package" size={36} />
          </div>
          <div>
            <Badge tone={product.status === "Active" ? "green" : "gray"}>
              {product.status.toUpperCase()}
            </Badge>
            <h3>{product.name}</h3>
            <p>{product.description || "Catalogue product managed by the supply chain team."}</p>
            <div className="chips">
              <span>{product.category}</span>
              <span>{product.unit || "Standard unit"}</span>
            </div>
          </div>
        </Card>
        <Card>
          <div className="card-head">
            <div>
              <h3>Pricing & availability</h3>
              <p>Current catalogue values</p>
            </div>
          </div>
          <div className="price-block">
            <span>Unit price</span>
            <b>{product.price}</b>
            <small>per {product.unit || "unit"} · excluding VAT</small>
          </div>
          <div className="availability">
            <span>
              <b>{product.stock}</b>
              <small>Total available stock</small>
            </span>
            <Badge tone={product.stock.startsWith("0") ? "red" : "green"}>
              {product.stock.startsWith("0") ? "OUT OF STOCK" : "IN STOCK"}
            </Badge>
          </div>
        </Card>
      </div>
      <Card className="table-card">
        <div className="card-head">
          <div>
            <h3>Related inventory records</h3>
            <p>Stock availability by warehouse</p>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>WAREHOUSE</th>
                <th>AVAILABLE</th>
                <th>MIN. STOCK</th>
                <th>STOCK VALUE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {related.map((item) => (
                <tr key={item.id}>
                  <td>
                    <b>{item.warehouse}</b>
                  </td>
                  <td>
                    {item.qty.toLocaleString()} {item.unit}
                  </td>
                  <td>
                    {item.min.toLocaleString()} {item.unit}
                  </td>
                  <td>{product.price}</td>
                  <td>
                    <Badge
                      tone={
                        item.status === "In Stock"
                          ? "green"
                          : item.status === "Low Stock"
                            ? "amber"
                            : "red"
                      }
                    >
                      {item.status}
                    </Badge>
                  </td>
                </tr>
              ))}
              {!related.length && (
                <tr>
                  <td colSpan={5}>No related inventory records yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
      {deleting && (
        <Modal
          title="Delete product?"
          confirmLabel="Delete product"
          onClose={() => setDeleting(false)}
          onConfirm={() => {
            deleteProduct(product.id);
            notify("Product deleted.");
            go("products");
          }}
        >
          <p className="confirm-copy">
            This removes {product.name} from the catalogue. Related inventory remains unchanged.
          </p>
        </Modal>
      )}
    </>
  );
}

function GenericModule({
  page,
  notify,
  go,
  store,
  openRecord,
}: {
  page: Page;
  notify: (s: string) => void;
  go: (p: Page) => void;
  store: SupplyStore;
  openRecord: (page: Page, id: string) => void;
}) {
  const [filter, setFilter] = useState("All records");
  const [query, setQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const configs: Record<string, { desc: string; cta: string; stats: string[][] }> = {
    orders: {
      desc: "Manage purchase orders and monitor fulfilment progress.",
      cta: "Create purchase order",
      stats: [
        [
          "Open orders",
          String(store.state.orders.filter((item) => item.status !== "Delivered").length),
        ],
        [
          "Awaiting approval",
          String(store.state.orders.filter((item) => item.status === "Pending").length),
        ],
        ["Committed value", "EGP 1.24M"],
        [
          "Delivered",
          String(store.state.orders.filter((item) => item.status === "Delivered").length),
        ],
      ],
    },
    suppliers: {
      desc: "Maintain supplier relationships, contacts, and performance.",
      cta: "Add supplier",
      stats: [
        [
          "Active suppliers",
          String(store.state.suppliers.filter((item) => item.status === "Active").length),
        ],
        ["Preferred partners", "3"],
        ["Average rating", "4.6 / 5"],
        ["Due for review", "1"],
      ],
    },
    shipments: {
      desc: "Track inbound and outbound shipments across your network.",
      cta: "Add shipment",
      stats: [
        [
          "In transit",
          String(store.state.shipments.filter((item) => item.status === "In transit").length),
        ],
        [
          "Scheduled",
          String(store.state.shipments.filter((item) => item.status === "Scheduled").length),
        ],
        [
          "Delayed",
          String(store.state.shipments.filter((item) => item.status === "Delayed").length),
        ],
        ["On-time rate", "92%"],
      ],
    },
    reports: {
      desc: "Review operational performance and export business reports.",
      cta: "Create report",
      stats: [
        ["Saved reports", String(store.state.reports.length)],
        [
          "Scheduled",
          String(store.state.reports.filter((item) => item.status === "Scheduled").length),
        ],
        ["Exports this month", "28"],
        ["Data updated", "10 min ago"],
      ],
    },
  };
  const rawRows =
    page === "orders"
      ? store.state.orders.map((item) => ({
          id: item.id,
          title: `${item.id} · ${item.supplier}`,
          subtitle: `${item.value} · Expected ${item.expected}`,
          status: item.status,
        }))
      : page === "suppliers"
        ? store.state.suppliers.map((item) => ({
            id: item.id,
            title: item.name,
            subtitle: `${item.category} · ${item.contact} · ${item.rating}/5`,
            status: item.status,
          }))
        : page === "shipments"
          ? store.state.shipments.map((item) => ({
              id: item.id,
              title: `${item.id} · ${item.carrier}`,
              subtitle: `${item.origin} → ${item.destination} · ${item.expected} · ${item.orderId} · ${item.trackingNumber || item.id}`,
              status: item.status,
            }))
          : store.state.reports.map((item) => ({
              id: item.id,
              title: item.name,
              subtitle: `${item.type} · ${item.period} · Created ${item.createdAt}`,
              status: item.status,
            }));
  const statuses = Array.from(new Set(rawRows.map((row) => row.status)));
  const filtered = rawRows.filter(
    (row) =>
      (filter === "All records" || row.status === filter) &&
      (row.title.toLowerCase().includes(query.toLowerCase()) ||
        row.subtitle.toLowerCase().includes(query.toLowerCase())),
  );
  const pageSize = 3;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, pageCount);
  const rows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const c = configs[page] || configs.orders;
  const open = (id: string) => {
    if (page === "orders") openRecord("order-details", id);
    else if (page === "suppliers") openRecord("supplier-details", id);
    else if (page === "reports") openRecord("report-details", id);
    else openRecord("shipment-details", id);
  };
  return (
    <>
      <PageHead title={pageTitles[page]} description={c.desc}>
        {page === "orders" && <Button variant="secondary" onClick={() => go("returns")}>Returns</Button>}
        <Button
          icon="plus"
          onClick={() => {
            if (page === "orders") openRecord("create-order", "");
            else if (page === "suppliers") openRecord("add-supplier", "");
            else if (page === "reports") openRecord("create-report", "");
            else openRecord("create-shipment", "");
          }}
        >
          {c.cta}
        </Button>
      </PageHead>
      <div className="kpi-grid four">
        {c.stats.map((s, i) => (
          <Kpi
            key={s[0]}
            label={s[0]}
            value={s[1]}
            note={i ? "Current period" : "Updated today"}
            icon={["file", "check", "chart", "truck"][i]}
            tone={["teal", "blue", "amber", "purple"][i]}
          />
        ))}
      </div>
      <Card className="module-panel">
        <div className="table-tools">
          <label>
            <Icon name="search" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={`Search ${page}...`}
            />
          </label>
          <select
            aria-label={`Filter ${page} by status`}
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option>All records</option>
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>
        <div className="generic-rows">
          {rows.map((row) => (
            <div key={row.id} role="link" tabIndex={0} aria-label={`Open ${row.title}`} className="cursor-pointer focus-visible:ring-2 focus-visible:ring-teal-700" onClick={() => open(row.id)} onKeyDown={event => {
              if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); open(row.id); }
            }}>
              <span className="row-icon">
                <Icon
                  name={page === "shipments" ? "truck" : page === "suppliers" ? "users" : "file"}
                />
              </span>
              <div>
                <b>{row.title}</b>
                <small>{row.subtitle}</small>
              </div>
              <Badge
                tone={
                  ["Pending", "Scheduled", "Delayed"].includes(row.status)
                    ? "amber"
                    : row.status === "Inactive"
                      ? "gray"
                      : "green"
                }
              >
                {row.status}
              </Badge>
              <button
                className="icon-button"
                aria-label={`View ${row.title}`}
                onClick={event => { event.stopPropagation(); open(row.id); }}
              >
                <Icon name="chevron" />
              </button>
            </div>
          ))}
          {!rows.length && <div className="empty-row">No records match these filters.</div>}
        </div>
        <div className="pagination">
          <span>
            Showing {rows.length} of {filtered.length} records
          </span>
          <div>
            <button disabled={safePage === 1} onClick={() => setCurrentPage(safePage - 1)}>
              Previous
            </button>
            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                className={safePage === index + 1 ? "active" : ""}
                onClick={() => setCurrentPage(index + 1)}
              >
                {index + 1}
              </button>
            ))}
            <button disabled={safePage === pageCount} onClick={() => setCurrentPage(safePage + 1)}>
              Next
            </button>
          </div>
        </div>
      </Card>
    </>
  );
}

function ShipmentPage({ page, store, selectedId, go, notify, openRecord }: {
  page: Page; store: SupplyStore; selectedId: string; go: (page: Page) => void;
  notify: (text: string) => void; openRecord: (page: Page, id: string) => void;
}) {
  const shipment = store.state.shipments.find(item => item.id === selectedId);
  const details = page === "shipment-details";
  const [editing, setEditing] = useState(!details);
  const formRef = useRef<HTMLFormElement>(null);
  const dateValue = (value?: string) => {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
  };
  if (details && !shipment) return <><PageHead title="Shipment unavailable" description="This shipment may have been removed." /><Button onClick={() => go("shipments")}>Back to shipments</Button></>;
  const status = shipment?.status || "Scheduled";
  const stages = ["Scheduled", "In transit", "Delivered"];
  const active = status === "Delivered" ? 2 : status === "Scheduled" ? 0 : 1;
  return <>
    <PageHead title={details ? shipment!.id : "Create Shipment"} description="Manage shipment details and rule-based tracking in this local prototype.">
      <Button variant="secondary" onClick={() => go("shipments")}>Back to shipments</Button>
      {details && !editing && <><Button onClick={() => setEditing(true)}>Edit shipment</Button>
        {status !== "Delivered" && <Button onClick={() => {
          store.updateShipment(shipment!.id, { status: "Delivered", updatedAt: new Date().toISOString() });
          notify("Shipment marked delivered.");
        }}>Mark delivered</Button>}
        <Button variant="danger" onClick={() => {
          if (window.confirm(`Delete shipment ${shipment!.id}?`)) { store.deleteShipment(shipment!.id); go("shipments"); notify("Shipment deleted."); }
        }}>Delete shipment</Button></>}
    </PageHead>
    {editing ? <form ref={formRef} key={shipment?.updatedAt || "new"} onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const record = {
        orderId: String(data.get("orderId")), carrier: String(data.get("carrier")).trim(),
        origin: String(data.get("origin")).trim(), destination: String(data.get("destination")),
        expected: String(data.get("expected")), dispatchedAt: String(data.get("dispatchedAt")),
        trackingNumber: String(data.get("trackingNumber")).trim(), notes: String(data.get("notes")),
        status: String(data.get("status")) as "Scheduled" | "In transit" | "Delivered" | "Delayed",
        updatedAt: new Date().toISOString(),
      };
      if (!record.orderId || !record.carrier || !record.origin || !record.destination || !record.expected) { notify("Complete all required shipment fields."); return; }
      if (record.dispatchedAt && record.expected < record.dispatchedAt) { notify("Expected delivery cannot precede dispatch."); return; }
      if (record.trackingNumber && store.state.shipments.some(item => item.id !== shipment?.id && item.trackingNumber === record.trackingNumber)) { notify("Tracking number already exists."); return; }
      if (details && shipment) store.updateShipment(shipment.id, record); else store.addShipment(record);
      setEditing(false); notify(details ? "Shipment updated." : "Shipment created."); if (!details) go("shipments");
    }}>
      <Card className="form-card"><div className="form-section-head"><span><Icon name="truck" /></span><div><h3>Shipment information</h3><p>Provide the purchase order, carrier, route, and delivery information.</p></div></div>
        <div className="two-col-form">
          <SelectField name="orderId" label="Purchase order" required defaultValue={shipment?.orderId} options={store.state.orders.map(item => item.id)} />
          <Field name="carrier" label="Carrier" defaultValue={shipment?.carrier} placeholder="e.g. Nile Cargo" required />
          <Field name="origin" label="Origin" defaultValue={shipment?.origin} placeholder="e.g. Alexandria Port" required />
          <SelectField name="destination" label="Destination warehouse" required defaultValue={shipment?.destination} options={[...new Set([...(shipment ? [shipment.destination] : []), ...store.state.settings.warehouses.filter(item => item.active).map(item => item.name)])]} />
          <Field name="dispatchedAt" label="Dispatch date" type="date" defaultValue={dateValue(shipment?.dispatchedAt)} />
          <Field name="expected" label="Expected delivery" type="date" defaultValue={dateValue(shipment?.expected)} required />
          <Field name="trackingNumber" label="Tracking reference" defaultValue={shipment?.trackingNumber} placeholder="e.g. NCG-CAI-10482" />
          <SelectField name="status" label="Shipment status" defaultValue={status} options={["Scheduled", "In transit", "Delivered", "Delayed"]} />
          <label className="field full"><span>Notes</span><textarea name="notes" rows={3} defaultValue={shipment?.notes} /></label>
        </div>
      </Card>
      <div className="form-actions"><Button variant="secondary" onClick={() => details ? setEditing(false) : go("shipments")}>Cancel</Button><Button type="submit">Save shipment</Button></div>
    </form> : shipment && <>
      <Card className="form-card"><div className="card-head"><h3>Shipment details</h3><Badge tone={status === "Delayed" ? "amber" : status === "Delivered" ? "green" : "blue"}>{status}</Badge></div>
        <dl className="grid gap-5 md:grid-cols-2">{[
          ["Purchase order", <button className="table-link min-h-11" onClick={() => openRecord("order-details", shipment.orderId)}>{shipment.orderId}</button>],
          ["Carrier", shipment.carrier], ["Tracking reference", shipment.trackingNumber || shipment.id],
          ["Origin", shipment.origin], ["Destination", shipment.destination], ["Expected delivery", shipment.expected],
          ["Dispatch date", shipment.dispatchedAt || "Not recorded"], ["Notes", shipment.notes || "No additional notes"],
        ].map(([label, value]) => <div key={String(label)}><dt className="text-sm text-slate-600">{label}</dt><dd className="mt-1 text-sm font-semibold">{value}</dd></div>)}</dl>
      </Card>
      <Card className="tracking-card mt-4"><h3 className="mb-5">Shipment tracking</h3>
        <div className="tracking-steps !grid-cols-1 gap-5 md:!grid-cols-3">{stages.map((stage, index) => <div key={stage} className={index <= active ? "complete" : ""}><span>{index < active ? <Icon name="check" /> : index + 1}</span><div><b className="!text-sm">{stage}</b><small className="!text-xs !text-slate-600">{index < active ? "Completed" : index === active ? status === "Delayed" ? "Delayed in transit" : "Current stage" : "Upcoming"}</small></div></div>)}</div>
        <p className="mt-6 text-sm text-slate-600">Prototype tracking follows the saved shipment status; no external carrier service is connected.{shipment.updatedAt ? ` Last updated ${new Date(shipment.updatedAt).toLocaleString("en-GB")}.` : ""}</p>
      </Card>
    </>}
  </>;
}

function OperationForm({
  page,
  go,
  notify,
  store,
  selectedId,
}: {
  page: Page;
  go: (p: Page) => void;
  notify: (s: string) => void;
  store: SupplyStore;
  selectedId: string;
}) {
  const existingOrder = store.state.orders.find(item => item.id === selectedId);
  const existingSupplier = store.state.suppliers.find(item => item.id === selectedId);
  const [lines, setLines] = useState(existingOrder?.lines || [{ productId: store.state.products[0]?.id || "", name: store.state.products[0]?.name || "", qty: 1, price: Number(store.state.products[0]?.price.replace(/[^\d.]/g, "")) || 0 }]);
  const total = lines.reduce((sum, line) => sum + line.qty * line.price, 0);
  const [draft, setDraft] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    const requiredNames = page === "create-order" ? ["supplier", "warehouse", "orderDate", "expected"] : page === "add-supplier" ? ["name", "contact", "email", "phone", "address"] : ["name", "type", "period"];
    if (requiredNames.some(name => !String(data.get(name) || "").trim())) { notify("Complete all required fields."); return; }
    if (page === "create-order") {
      if (!lines.length || lines.some(line => !line.productId || !Number.isInteger(line.qty) || line.qty < 1 || !Number.isFinite(line.price) || line.price <= 0)) { notify("Add at least one product with a positive quantity and price."); return; }
      const record = {
        supplier: String(data.get("supplier")),
        value: `EGP ${total.toLocaleString("en-EG", { minimumFractionDigits: 2 })}`,
        status: (draft ? "Draft" : "Pending") as "Draft" | "Pending",
        expected: String(data.get("expected")),
        warehouse: String(data.get("warehouse")),
        notes: String(data.get("notes")),
        orderDate: String(data.get("orderDate")), lines,
      };
      if (record.expected < record.orderDate) { notify("Delivery date cannot precede the order date."); return; }
      if (existingOrder) store.updateOrder(existingOrder.id, record);
      else store.addOrder(record);
      store.logActivity(existingOrder ? `Updated ${existingOrder.id}` : "Created purchase order", "Orders");
      notify("Purchase order created successfully.");
      go("orders");
    } else if (page === "add-supplier") {
      const record = {
        name: String(data.get("name")),
        category: String(data.get("category")),
        contact: String(data.get("contact")),
        email: String(data.get("email")),
        phone: String(data.get("phone")),
        rating: 5,
        status: "Active" as const,
        address: String(data.get("address")), notes: String(data.get("notes")),
        products: data.getAll("products").map(String),
      };
      if (existingSupplier) store.updateSupplier(existingSupplier.id, record);
      else store.addSupplier(record);
      store.logActivity(existingSupplier ? `Updated ${record.name}` : `Added ${record.name}`, "Suppliers");
      notify("Supplier added successfully.");
      go("suppliers");
    } else {
      store.addReport({
        name: String(data.get("name")),
        type: String(data.get("type")),
        period: String(data.get("period")),
        createdAt: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        status: String(data.get("status")) as "Ready" | "Scheduled",
        snapshot: data.get("status") === "Ready" ? reportSnapshot(store, String(data.get("type")), String(data.get("period"))) : undefined,
        generatedAt: data.get("status") === "Ready" ? new Date().toISOString() : undefined,
      });
      notify("Report created successfully.");
      go("reports");
    }
  };
  const isOrder = page === "create-order";
  const isSupplier = page === "add-supplier";
  return (
    <>
      <PageHead
        title={pageTitles[page]}
        description={
          isOrder
            ? "Create a purchasing request with supplier, value, and delivery details."
            : isSupplier
              ? "Add a supplier and primary contact to your approved network."
              : "Configure an operational report using existing supply chain data."
        }
      />
      <form onSubmit={submit}>
        <Card className="form-card">
          <div className="form-section-head">
            <span>{isSupplier ? <Icon name="users" /> : <Icon name="file" />}</span>
            <div>
              <h3>
                {isOrder
                  ? "Order information"
                  : isSupplier
                    ? "Supplier information"
                    : "Report information"}
              </h3>
              <p>All fields marked with an asterisk are required.</p>
            </div>
          </div>
          <div className="two-col-form">
            {isOrder ? (
              <>
                <SelectField
                  name="supplier"
                  label="Supplier"
                  required
                  defaultValue={existingOrder?.supplier}
                  options={store.state.suppliers
                    .filter((item) => item.status === "Active")
                    .map((item) => item.name)}
                />
                <Field name="orderDate" label="Order date" type="date" defaultValue={existingOrder?.orderDate || new Date().toISOString().slice(0, 10)} required />
                <Field name="expected" label="Expected delivery" type="date" defaultValue={existingOrder?.expected.includes("-") ? existingOrder.expected : ""} required />
                <SelectField
                  name="warehouse"
                  label="Destination warehouse"
                  required
                  defaultValue={existingOrder?.warehouse}
                  options={store.state.settings.warehouses
                    .filter((item) => item.active)
                    .map((item) => item.name)}
                />
                <div className="full space-y-4">
                  {lines.map((line, index) => <div key={index} className="grid min-w-0 gap-3 md:grid-cols-4">
                    <label className="field"><span>Product</span><select required aria-label={`Product ${index + 1}`} value={line.productId} onChange={event => {
                      const product = store.state.products.find(item => item.id === event.target.value)!;
                      setLines(lines.map((item, i) => i === index ? { ...item, productId: product.id, name: product.name, price: Number(product.price.replace(/[^\d.]/g, "")) } : item));
                    }}>{store.state.products.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
                    <label className="field"><span>Quantity</span><input aria-label={`Quantity ${index + 1}`} type="number" min="1" step="1" required value={line.qty} onChange={event => setLines(lines.map((item, i) => i === index ? { ...item, qty: Number(event.target.value) } : item))} /></label>
                    <label className="field"><span>Unit price (EGP)</span><input aria-label={`Unit price ${index + 1}`} type="number" min="0.01" step="0.01" required value={line.price} onChange={event => setLines(lines.map((item, i) => i === index ? { ...item, price: Number(event.target.value) } : item))} /></label>
                    <div className="flex items-end"><Button variant="secondary" onClick={() => lines.length > 1 && setLines(lines.filter((_, i) => i !== index))}>Remove line</Button></div>
                  </div>)}
                  <Button variant="secondary" onClick={() => setLines([...lines, { ...lines[0], qty: 1 }])}>Add product</Button>
                  <p className="text-right text-sm font-bold">Subtotal: {egp(total)} · Total: {egp(total)} (excluding VAT)</p>
                </div>
                <label className="field full">
                  <span>Order notes</span>
                  <textarea
                    name="notes"
                    rows={4}
                    defaultValue={existingOrder?.notes}
                    placeholder="Products, quantities, or purchasing instructions..."
                  />
                </label>
              </>
            ) : isSupplier ? (
              <>
                <Field
                  name="name"
                  defaultValue={existingSupplier?.name}
                  label="Supplier name"
                  placeholder="e.g. Giza Industrial Supply"
                  required
                />
                <SelectField
                  name="category"
                  defaultValue={existingSupplier?.category}
                  label="Category"
                  options={["Raw Materials", "Machinery", "Packaging", "Textiles", "Logistics"]}
                />
                <Field name="contact" label="Primary contact" placeholder="Full name" defaultValue={existingSupplier?.contact} required />
                <Field
                  name="email"
                  defaultValue={existingSupplier?.email}
                  label="Business email"
                  type="email"
                  placeholder="contact@supplier.eg"
                  required
                />
                <Field name="phone" label="Phone number" placeholder="+20 2 0000 0000" defaultValue={existingSupplier?.phone} required />
                <Field name="address" label="Company address" defaultValue={existingSupplier?.address} required />
                <label className="field"><span>Supplied products (hold Ctrl / Cmd for multiple)</span><select multiple name="products" defaultValue={existingSupplier?.products || []}>{store.state.products.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
                <label className="field full"><span>Additional notes</span><textarea name="notes" rows={3} defaultValue={existingSupplier?.notes} /></label>
              </>
            ) : (
              <>
                <Field
                  name="name"
                  label="Report name"
                  placeholder="e.g. Monthly Inventory Summary"
                  required
                />
                <SelectField
                  name="type"
                  label="Report type"
                  options={["Inventory", "Suppliers", "Orders", "Shipments"]}
                />
                <Field
                  name="period"
                  label="Reporting period"
                  placeholder="e.g. June 2025"
                  required
                />
                <SelectField name="status" label="Generation" options={["Ready", "Scheduled"]} />
              </>
            )}
          </div>
        </Card>
        <div className="form-actions">
          <Button
            variant="secondary"
            onClick={() => go(isOrder ? "orders" : isSupplier ? "suppliers" : "reports")}
          >
            Cancel
          </Button>
          {isOrder && <button className="btn btn-secondary" type="submit" onClick={() => setDraft(true)}>Save draft</button>}
          <button className="btn btn-primary" type="submit" onClick={() => setDraft(false)}>{isOrder ? "Submit order" : isSupplier ? "Save supplier" : "Create report"}</button>
        </div>
      </form>
    </>
  );
}

function RecordDetails({
  page,
  go,
  notify,
  store,
  selectedId,
  openRecord,
}: {
  page: Page;
  go: (p: Page) => void;
  notify: (s: string) => void;
  store: SupplyStore;
  selectedId: string;
  openRecord: (page: Page, id: string) => void;
}) {
  const [deleting, setDeleting] = useState(false);
  const order = store.state.orders.find((item) => item.id === selectedId) || store.state.orders[0];
  const supplier =
    store.state.suppliers.find((item) => item.id === selectedId) || store.state.suppliers[0];
  const report =
    store.state.reports.find((item) => item.id === selectedId) || store.state.reports[0];
  const [orderStatus, setOrderStatus] = useState(order?.status || "Pending");
  const [contact, setContact] = useState(supplier?.contact || "");
  const [email, setEmail] = useState(supplier?.email || "");
  const isOrder = page === "order-details";
  const isSupplier = page === "supplier-details";
  const title = isOrder ? order?.id : isSupplier ? supplier?.name : report?.name;
  if (!title) return <Card className="empty-state">This record is no longer available.</Card>;
  const deleteRecord = () => {
    if (isOrder && order) store.deleteOrder(order.id);
    else if (isSupplier && supplier) store.deleteSupplier(supplier.id);
    else if (report) store.deleteReport(report.id);
    notify("Record deleted successfully.");
    go(isOrder ? "orders" : isSupplier ? "suppliers" : "reports");
  };
  return (
    <>
      <PageHead
        eyebrow={`${isOrder ? "ORDERS" : isSupplier ? "SUPPLIERS" : "REPORTS"} / ${selectedId || "DETAIL"}`}
        title={title}
        description={
          isOrder
            ? "Purchase order details and fulfilment status."
            : isSupplier
              ? "Supplier profile, contacts, and operational performance."
              : "Detailed operational report summary."
        }
      >
        <Button
          variant="secondary"
          onClick={() => go(isOrder ? "orders" : isSupplier ? "suppliers" : "reports")}
        >
          Back to list
        </Button>
        {isOrder && (
          <Button variant="secondary" onClick={() => go("order-tracking")} icon="truck">
            Track order
          </Button>
        )}
        {(isOrder || isSupplier) && <Button onClick={() => go(isOrder ? "create-order" : "add-supplier")}>Edit {isOrder ? "order" : "supplier"}</Button>}
        {isOrder && order && <Button variant="secondary" onClick={() => {
          if (window.confirm(`Cancel ${order.id}?`)) { store.updateOrder(order.id, { status: "Cancelled" }); store.logActivity(`Cancelled ${order.id}`, "Orders"); notify("Order cancelled."); }
        }}>Cancel Order</Button>}
        <Button variant="danger" onClick={() => setDeleting(true)}>
          Delete
        </Button>
      </PageHead>
      <div className="detail-grid">
        <Card className="detail-summary">
          <div className="detail-product">
            <span>
              <Icon name={isSupplier ? "users" : isOrder ? "file" : "chart"} size={28} />
            </span>
            <div>
              <Badge tone="green">
                {isOrder ? order?.status : isSupplier ? supplier?.status : report?.status}
              </Badge>
              <h3>{title}</h3>
              <p>
                {isOrder
                  ? order?.supplier
                  : isSupplier
                    ? `${supplier?.category} · ${supplier?.id}`
                    : `${report?.type} · ${report?.period}`}
              </p>
            </div>
          </div>
          <div className="detail-values">
            {isOrder ? (
              <>
                <div>
                  <span>Order value</span>
                  <b>{order?.value}</b>
                </div>
                <div>
                  <span>Expected</span>
                  <b>{order?.expected}</b>
                </div>
                <div>
                  <span>Warehouse</span>
                  <b>{order?.warehouse}</b>
                </div>
              </>
            ) : isSupplier ? (
              <>
                <div>
                  <span>Rating</span>
                  <b>{supplier?.rating} / 5</b>
                </div>
                <div>
                  <span>Phone</span>
                  <b>{supplier?.phone}</b>
                </div>
                <div>
                  <span>Status</span>
                  <b>{supplier?.status}</b>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span>Report type</span>
                  <b>{report?.type}</b>
                </div>
                <div>
                  <span>Period</span>
                  <b>{report?.period}</b>
                </div>
                <div>
                  <span>Created</span>
                  <b>{report?.createdAt}</b>
                </div>
              </>
            )}
          </div>
        </Card>
        <Card>
          <div className="card-head">
            <div>
              <h3>{isOrder ? "Update order" : isSupplier ? "Edit contact" : "Report actions"}</h3>
              <p>Changes save to this prototype immediately.</p>
            </div>
          </div>
          {isOrder && order ? (
            <div className="stack-form">
              <label className="field">
                <span>Order status</span>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value as typeof orderStatus)}
                >
                  <option>Pending</option>
                  <option>Processing</option>
                  <option>In transit</option>
                  <option>Delivered</option>
                  <option>Draft</option>
                  <option>Cancelled</option>
                </select>
              </label>
              <Button
                onClick={() => {
                  store.updateOrder(order.id, { status: orderStatus as typeof order.status });
                  notify("Order status updated.");
                }}
              >
                Save status
              </Button>
            </div>
          ) : isSupplier && supplier ? (
            <div className="stack-form">
              <label className="field">
                <span>Primary contact</span>
                <input value={contact} onChange={(e) => setContact(e.target.value)} />
              </label>
              <label className="field">
                <span>Email</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <Button
                onClick={() => {
                  if (!contact.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { notify("Enter a contact name and valid email."); return; }
                  store.updateSupplier(supplier.id, { contact, email });
                  notify("Supplier updated.");
                }}
              >
                Save supplier
              </Button>
            </div>
          ) : (
            <div className="report-download">
              <Icon name="chart" size={32} />
              <p>This report uses saved operational records and predefined calculations.</p>
              {report?.status === "Scheduled" && <Button onClick={() => {
                store.updateReport(report.id, { status: "Ready", snapshot: reportSnapshot(store, report.type, report.period), generatedAt: new Date().toISOString() });
                notify("Report generated from current saved records.");
              }}>Generate report</Button>}
              <Button
                onClick={() => {
                  if (report?.status !== "Ready") { notify("Generate this report before exporting."); return; }
                  downloadPrototypeFile(
                    `${report?.name || "supplyflow-report"}.txt`,
                    report.snapshot || reportSnapshot(store, report.type, report.period),
                  );
                  notify("Report exported successfully.");
                }}
              >
                Export report
              </Button>
            </div>
          )}
        </Card>
      </div>
      {isOrder && order && <Card className="table-card">
        <p className="mb-4 text-sm">Order date: {order.orderDate || "Not recorded"} · {order.notes || "No notes"}</p>
        <DataTable headers={["Product", "Quantity", "Unit price", "Total"]} rows={(order.lines || []).map(line => [line.name, line.qty, egp(line.price), egp(line.qty * line.price)])} />
        {!order.lines?.length && <p className="text-sm text-slate-600">Legacy order: line items were not recorded. Edit the order to add them.</p>}
      </Card>}
      {isSupplier && supplier && <Card className="table-card">
        <p className="mb-4 text-sm">{supplier.address || "Address not recorded"} · {supplier.notes || "No additional notes"}</p>
        <h3 className="mb-3">Supplied products</h3>
        <p className="mb-4 text-sm">{store.state.products.filter(item => supplier.products?.includes(item.id)).map(item => item.name).join(", ") || "No products assigned"}</p>
        <h3 className="mb-3">Order history · {store.state.orders.filter(item => item.supplier === supplier.name).length} total orders</h3>
        <DataTable headers={["Order", "Amount", "Status"]} rows={store.state.orders.filter(item => item.supplier === supplier.name).map(item => [<button className="table-link min-h-11" onClick={() => openRecord("order-details", item.id)}>{item.id}</button>, item.value, item.status])} />
        <Button variant="secondary" onClick={() => go("orders")}>View Orders</Button>
      </Card>}
      {isSupplier && (
        <div className="kpi-grid four">
          <Kpi label="On-time delivery" value="94%" note="Last 90 days" icon="truck" />
          <Kpi
            label="Quality score"
            value="97%"
            note="Accepted deliveries"
            icon="check"
            tone="blue"
          />
          <Kpi label="Orders completed" value="28" note="Current year" icon="file" tone="purple" />
          <Kpi
            label="Average lead time"
            value="5.8 days"
            note="Within target"
            icon="chart"
            tone="amber"
          />
        </div>
      )}
      {deleting && (
        <Modal
          title="Delete this record?"
          confirmLabel="Delete record"
          onClose={() => setDeleting(false)}
          onConfirm={deleteRecord}
        >
          <p className="confirm-copy">
            This action removes the record from its list and cannot be undone.
          </p>
        </Modal>
      )}
    </>
  );
}

function OrderTracking({
  go,
  store,
  selectedId,
}: {
  go: (p: Page) => void;
  store: SupplyStore;
  selectedId: string;
}) {
  const order = store.state.orders.find((item) => item.id === selectedId) || store.state.orders[0];
  if (!order) return null;
  const steps = ["Order Created", "Approved", "Processing", "Shipped", "In Transit", "Delivered"];
  const active =
    order.status === "Pending"
      ? 0
      : order.status === "Processing"
        ? 2
        : order.status === "In transit"
          ? 4
          : order.status === "Delivered" ? 5 : 0;
  return (
    <>
      <PageHead
        eyebrow={`ORDERS / ${order.id}`}
        title="Order tracking"
        description={`Live prototype status for ${order.supplier}.`}
      >
        <Button variant="secondary" onClick={() => go("order-details")}>
          Back to order
        </Button>
      </PageHead>
      <p className="mb-4 text-sm">Expected delivery: {order.expected} · Order: {order.status} · Shipment: {store.state.shipments.find(item => item.orderId === order.id)?.status || "Not scheduled"}</p>
      <Card className="tracking-card">
        <div className="tracking-route">
          <span>Cairo supplier</span>
          <Icon name="truck" />
          <span>{order.warehouse}</span>
        </div>
        <div className="tracking-steps !grid-cols-1 gap-6 lg:!grid-cols-3">
          {steps.map((step, index) => (
            <div className={index <= active ? "complete" : ""} key={step}>
              <span>{index < active ? <Icon name="check" /> : index + 1}</span>
              <div>
                <b>{step}</b>
                <small>
                  {index <= active ? "Completed or in progress" : "Awaiting previous stage"}
                </small>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

function Notifications({
  notify,
  store,
  go,
}: {
  notify: (s: string) => void;
  store: SupplyStore;
  go: (p: Page) => void;
}) {
  const [selected, setSelected] = useState("");
  const notification = store.state.notifications.find(item => item.id === selected);
  return (
    <>
      <PageHead title="Notifications" description="Operational alerts and activity updates.">
        <Button
          variant="secondary"
          onClick={() => {
            store.markAllNotificationsRead();
            notify("All notifications marked as read.");
          }}
        >
          Mark all as read
        </Button>
      </PageHead>
      <Card className="notifications-list">
        {store.state.notifications.map((note, i) => (
          <button
            key={note.id}
            className={!note.read ? "unread" : ""}
            onClick={() => {
              store.markNotificationRead(note.id);
              setSelected(note.id);
            }}
          >
            <span className={`note-icon n${i}`}>
              <Icon name={note.icon} />
            </span>
            <div>
              <b>{note.title}</b>
              <p>{note.message}</p>
              <small>{note.time}</small>
            </div>
            {!note.read && <i />}
          </button>
        ))}
      </Card>
      {notification && <Modal title={notification.title} confirmLabel="Open related module" onClose={() => setSelected("")} onConfirm={() => go(notification.target)}>
        <p className="mb-4 text-sm text-slate-700">{notification.message}</p>
        <p className="text-sm text-slate-600">{notification.time} · {notification.read ? "Read" : "Unread"}</p>
        {!notification.read && <Button onClick={() => store.markNotificationRead(notification.id)}>Mark as read</Button>}
      </Modal>}
    </>
  );
}

function Settings({
  notify,
  settings,
  updateSettings,
}: {
  notify: (s: string) => void;
  settings: SupplySettings;
  updateSettings: SupplyStore["updateSettings"];
}) {
  const [section, setSection] = useState("Profile & company");
  const [draft, setDraft] = useState(settings);
  const [newWarehouse, setNewWarehouse] = useState("");
  const [newMember, setNewMember] = useState("");
  const save = (message = "Settings saved successfully.") => {
    if (!draft.profile.fullName.trim() || !draft.profile.company.trim() || !draft.profile.location.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.profile.email)) {
      notify("Enter a full name, company, location, and valid email before saving."); return;
    }
    if (!Number.isFinite(draft.stockRules.reorderMultiplier) || draft.stockRules.reorderMultiplier < 1) {
      notify("Reorder multiplier must be at least 1."); return;
    }
    updateSettings(draft);
    notify(message);
  };
  const content = () => {
    if (section === "Profile & company")
      return (
        <Card className="form-card">
          <div className="card-head">
            <div>
              <h3>Profile & company</h3>
              <p>Update the information shown across your workspace.</p>
            </div>
          </div>
          <div className="two-col-form">
            <label className="field">
              <span>Full name</span>
              <input
                value={draft.profile.fullName}
                onChange={(e) =>
                  setDraft({ ...draft, profile: { ...draft.profile, fullName: e.target.value } })
                }
              />
            </label>
            <label className="field">
              <span>Work email</span>
              <input
                type="email"
                value={draft.profile.email}
                onChange={(e) =>
                  setDraft({ ...draft, profile: { ...draft.profile, email: e.target.value } })
                }
              />
            </label>
            <label className="field">
              <span>Company name</span>
              <input
                value={draft.profile.company}
                onChange={(e) =>
                  setDraft({ ...draft, profile: { ...draft.profile, company: e.target.value } })
                }
              />
            </label>
            <label className="field">
              <span>Business location</span>
              <input
                value={draft.profile.location}
                onChange={(e) =>
                  setDraft({ ...draft, profile: { ...draft.profile, location: e.target.value } })
                }
              />
            </label>
          </div>
        </Card>
      );
    if (section === "Warehouses")
      return (
        <Card className="form-card">
          <div className="card-head">
            <div>
              <h3>Warehouses</h3>
              <p>Manage active storage locations used by inventory and orders.</p>
            </div>
          </div>
          <div className="settings-list">
            {draft.warehouses.map((warehouse) => (
              <div key={warehouse.id}>
                <span className="row-icon">
                  <Icon name="box" />
                </span>
                <div>
                  <b>{warehouse.name}</b>
                  <small>{warehouse.location}</small>
                </div>
                <button
                  className={`toggle ${warehouse.active ? "on" : ""}`}
                  aria-pressed={warehouse.active}
                  aria-label={`Toggle ${warehouse.name}`}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      warehouses: draft.warehouses.map((item) =>
                        item.id === warehouse.id ? { ...item, active: !item.active } : item,
                      ),
                    })
                  }
                >
                  <i />
                </button>
                <button
                  className="icon-button"
                  aria-label={`Delete ${warehouse.name}`}
                  onClick={() => {
                    if (window.confirm(`Remove ${warehouse.name} from workspace settings?`))
                      setDraft({
                        ...draft,
                        warehouses: draft.warehouses.filter((item) => item.id !== warehouse.id),
                      });
                  }}
                >
                  <Icon name="close" />
                </button>
              </div>
            ))}
          </div>
          <div className="inline-add">
            <input
              value={newWarehouse}
              onChange={(e) => setNewWarehouse(e.target.value)}
              placeholder="New warehouse name"
            />
            <Button
              onClick={() => {
                if (!newWarehouse.trim()) return;
                if (draft.warehouses.some(item => item.name.toLowerCase() === newWarehouse.trim().toLowerCase())) { notify("This warehouse already exists."); return; }
                setDraft({
                  ...draft,
                  warehouses: [
                    ...draft.warehouses,
                    {
                      id: `WH-${Date.now()}`,
                      name: newWarehouse.trim(),
                      location: "Egypt",
                      active: true,
                    },
                  ],
                });
                setNewWarehouse("");
              }}
            >
              Add warehouse
            </Button>
          </div>
        </Card>
      );
    if (section === "Notifications")
      return (
        <Card className="form-card">
          <div className="card-head">
            <div>
              <h3>Notification preferences</h3>
              <p>Choose which operational events create alerts.</p>
            </div>
          </div>
          <div className="preference-list">
            {(
              [
                ["lowStock", "Low stock alerts"],
                ["orderUpdates", "Order updates"],
                ["shipmentUpdates", "Shipment updates"],
                ["weeklySummary", "Weekly operational summary"],
              ] as const
            ).map(([key, label]) => (
              <label key={key}>
                <div>
                  <b>{label}</b>
                  <small>Receive notifications in the SupplyFlow workspace.</small>
                </div>
                <input
                  type="checkbox"
                  checked={draft.notifications[key]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      notifications: { ...draft.notifications, [key]: e.target.checked },
                    })
                  }
                />
              </label>
            ))}
          </div>
        </Card>
      );
    if (section === "Stock rules")
      return (
        <Card className="form-card">
          <div className="card-head">
            <div>
              <h3>Stock rules</h3>
              <p>Configure the predefined rules used for inventory alerts and reorders.</p>
            </div>
          </div>
          <div className="two-col-form">
            <label className="field">
              <span>Reorder multiplier</span>
              <input
                type="number"
                min="1"
                step=".5"
                value={draft.stockRules.reorderMultiplier}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    stockRules: { ...draft.stockRules, reorderMultiplier: +e.target.value },
                  })
                }
              />
            </label>
          </div>
          <div className="preference-list">
            <label>
              <div>
                <b>Alert at minimum level</b>
                <small>Flag stock when quantity reaches the saved minimum.</small>
              </div>
              <input
                type="checkbox"
                checked={draft.stockRules.alertAtMinimum}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    stockRules: { ...draft.stockRules, alertAtMinimum: e.target.checked },
                  })
                }
              />
            </label>
            <label>
              <div>
                <b>Allow negative stock</b>
                <small>Permit adjustments below zero.</small>
              </div>
              <input
                type="checkbox"
                checked={draft.stockRules.allowNegativeStock}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    stockRules: { ...draft.stockRules, allowNegativeStock: e.target.checked },
                  })
                }
              />
            </label>
          </div>
        </Card>
      );
    return (
      <Card className="form-card">
        <div className="card-head">
          <div>
            <h3>Team access</h3>
            <p>Manage prototype users and operational roles.</p>
          </div>
        </div>
        <div className="settings-list">
          {draft.team.map((member) => (
            <div key={member.id}>
              <span className="row-icon">
                <Icon name="users" />
              </span>
              <div>
                <b>{member.name}</b>
                <small>
                  {member.email} · {member.role}
                </small>
              </div>
              <Badge tone={member.active ? "green" : "gray"}>
                {member.active ? "Active" : "Inactive"}
              </Badge>
              <button
                className="icon-button"
                aria-label={`Remove ${member.name}`}
                onClick={() => {
                  if (window.confirm(`Remove ${member.name} from team access?`))
                    setDraft({
                      ...draft,
                      team: draft.team.filter((item) => item.id !== member.id),
                    });
                }}
              >
                <Icon name="close" />
              </button>
            </div>
          ))}
        </div>
        <div className="inline-add">
          <input
            value={newMember}
            onChange={(e) => setNewMember(e.target.value)}
            placeholder="New team member name"
          />
          <Button
            onClick={() => {
              if (!newMember.trim()) return;
              setDraft({
                ...draft,
                team: [
                  ...draft.team,
                  {
                    id: `TM-${Date.now()}`,
                    name: newMember.trim(),
                    email: `${newMember.trim().toLowerCase().replace(/ /g, ".")}@nilecommerce.eg`,
                    role: "Team Member",
                    active: true,
                  },
                ],
              });
              setNewMember("");
            }}
          >
            Add member
          </Button>
        </div>
      </Card>
    );
  };
  return (
    <>
      <PageHead
        title="Settings"
        description="Manage your profile, company preferences, and notification rules."
      />
      <div className="settings-grid">
        <Card className="settings-nav">
          {["Profile & company", "Warehouses", "Notifications", "Stock rules", "Team access"].map(
            (item) => (
              <button
                key={item}
                className={section === item ? "active" : ""}
                onClick={() => setSection(item)}
              >
                {item}
              </button>
            ),
          )}
        </Card>
        <div>
          {content()}
          <div className="form-actions">
            <Button onClick={() => save()}>Save changes</Button>
          </div>
        </div>
      </div>
    </>
  );
}

const egp = (value: number) => `EGP ${value.toLocaleString("en-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function SummaryCards({ items }: { items: { label: string; value: string; note: string; icon: string }[] }) {
  return <div className="kpi-grid four">{items.map((item, index) => <Card key={item.label} className="kpi min-w-0">
    <div className={`kpi-icon ${["", "blue", "amber", "purple"][index]}`}><Icon name={item.icon} /></div>
    <div className="min-w-0"><p className="text-sm text-slate-600">{item.label}</p><strong className="my-1 block text-xl">{item.value}</strong><span className="text-xs text-slate-600">{item.note}</span></div>
  </Card>)}</div>;
}

function ReturnStatus({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Pending: "bg-yellow-100 text-yellow-900", Approved: "bg-emerald-100 text-emerald-900",
    Rejected: "bg-red-100 text-red-800", Completed: "bg-blue-100 text-blue-900",
  };
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${colors[status] || "bg-slate-100 text-slate-700"}`}>{status}</span>;
}

function DataTable({ headers, rows }: { headers: string[]; rows: ReactNode[][] }) {
  return <div className="overflow-x-auto"><table><thead><tr>{headers.map(header => <th key={header} className="!text-xs !text-slate-600">{header}</th>)}</tr></thead>
    <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, i) => <td key={i} className="!text-sm !text-slate-600">{cell}</td>)}</tr>)}
      {!rows.length && <tr><td colSpan={headers.length} className="!text-sm">No records match your selection.</td></tr>}</tbody></table></div>;
}

function ProfilePage({ store, notify }: { store: SupplyStore; notify: (text: string) => void }) {
  const [formVersion, setFormVersion] = useState(0);
  const [editing, setEditing] = useState(false);
  const [password, setPassword] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [picture, setPicture] = useState(store.state.settings.profile.picture || "");
  const profile = store.state.settings.profile;
  const [account] = useState(() => {
    try { return { createdAt: JSON.parse(localStorage.getItem("supplyflow-account") || "{}").createdAt as string | undefined, lastLogin: localStorage.getItem("supplyflow-last-login") || undefined }; }
    catch { return { createdAt: undefined, lastLogin: undefined }; }
  });
  const createdAt = profile.createdAt || account.createdAt;
  const lastLogin = profile.lastLogin || account.lastLogin;
  return <div className="space-y-5 text-sm text-slate-700">
    <PageHead title="User Profile" description="Your personal details and company information, saved on this browser.">
      <Button variant="secondary" onClick={() => setPassword(!password)}>Change Password</Button>
      <Button onClick={() => setEditing(true)}>Edit Profile</Button>
    </PageHead>
    <form key={formVersion} onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      store.updateSettings({ ...store.state.settings, profile: { ...profile, picture,
        fullName: String(data.get("fullName")), email: String(data.get("email")), phone: String(data.get("phone")),
        jobTitle: String(data.get("jobTitle")), department: String(data.get("department")), company: String(data.get("company")), location: String(data.get("location")),
        language: String(data.get("language")), timeZone: String(data.get("timeZone")) } });
      store.logActivity("Updated personal profile", "Profile"); setEditing(false); notify("Profile saved on this browser.");
    }}>
      <Card className="form-card">
        <div className="mb-6 flex items-center gap-4">
          <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-teal-50 text-teal-800">
            {picture && !imageError ? <img className="h-full w-full object-cover" src={picture} alt="Your profile" onError={() => setImageError(true)} /> : <Icon name="users" size={36} />}
          </div>
          <div><h3>{profile.fullName}</h3><p>{profile.jobTitle || "Supply Chain Manager"}</p>
            {editing && <label className="field mt-3"><span>Profile picture (maximum 500 KB)</span><input aria-label="Upload profile picture" type="file" accept="image/png,image/jpeg,image/webp" onChange={event => {
              const file = event.target.files?.[0]; if (!file) return;
              if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) { notify("Choose a PNG, JPEG, or WebP image."); return; }
              if (file.size > 500000) { notify("Choose an image smaller than 500 KB."); return; }
              const reader = new FileReader(); reader.onload = () => { setPicture(String(reader.result)); setImageError(false); }; reader.readAsDataURL(file);
            }} /></label>}
          </div>
        </div>
        <fieldset disabled={!editing} className="two-col-form">
          <Field name="fullName" label="Full name" defaultValue={profile.fullName} required />
          <Field name="email" label="Email" type="email" defaultValue={profile.email} required />
          <Field name="phone" label="Phone number" defaultValue={profile.phone || "+20 100 234 5678"} />
          <Field name="jobTitle" label="Job title" defaultValue={profile.jobTitle || "Supply Chain Manager"} />
          <Field name="department" label="Department" defaultValue={profile.department || "Operations"} />
          <Field name="company" label="Company" defaultValue={profile.company} required />
          <Field name="location" label="Company location" defaultValue={profile.location} />
        </fieldset>
        <h3 className="mb-4 mt-6">Personal Preferences</h3>
        <fieldset disabled={!editing} className="two-col-form">
          <SelectField name="language" label="Preferred language" defaultValue={profile.language || "English"} options={["English", "العربية (Arabic)"]} />
          <SelectField name="timeZone" label="Time zone" defaultValue={profile.timeZone || "Africa/Cairo"} options={["Africa/Cairo", "Africa/Alexandria", "Asia/Riyadh", "Asia/Dubai", "Europe/London", "UTC"].filter(value => value !== "Africa/Alexandria")} />
        </fieldset>
        <p className="mt-3 text-sm text-slate-600">Preferences are saved for this prototype. The interface remains in English.</p>
        {editing && <div className="form-actions"><Button variant="secondary" onClick={() => { setEditing(false); setPicture(profile.picture || ""); setImageError(false); setFormVersion(value => value + 1); }}>Cancel</Button><Button type="submit">Save Changes</Button></div>}
      </Card>
    </form>
    <Card className="form-card"><h3 className="mb-4">Account Information</h3>
      <dl className="grid gap-5 md:grid-cols-2">
        <div><dt className="text-sm text-slate-600">Account creation date</dt><dd className="mt-1 font-semibold">{createdAt ? new Date(createdAt).toLocaleString("en-GB") : "Not recorded for this existing demo account"}</dd></div>
        <div><dt className="text-sm text-slate-600">Last login</dt><dd className="mt-1 font-semibold">{lastLogin ? new Date(lastLogin).toLocaleString("en-GB") : "No login recorded on this browser"}</dd></div>
      </dl>
    </Card>
    {password && <Card className="form-card"><h3 className="mb-4">Change Password</h3><p className="mb-4">Prototype only: validates your entry but does not change real authentication credentials.</p>
      <form className="stack-form" onSubmit={event => {
        event.preventDefault(); const data = new FormData(event.currentTarget);
        if (data.get("new") !== data.get("confirm")) { notify("Passwords must match."); return; }
        setPassword(false); notify("Password validation passed. No real account password was changed.");
      }}><label className="field"><span>New password</span><input name="new" type="password" minLength={8} required autoComplete="new-password" /></label>
        <Field name="confirm" label="Confirm new password" type="password" required /><div className="flex gap-3"><Button variant="secondary" onClick={() => setPassword(false)}>Cancel</Button><Button type="submit">Validate password change</Button></div></form></Card>}
  </div>;
}

function WarehousePage({ store, notify, go, openRecord }: { store: SupplyStore; notify: (text: string) => void; go: (page: Page) => void; openRecord: (page: Page, id: string) => void }) {
  const [selected, setSelected] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const warehouses = store.state.settings.warehouses;
  const current = warehouses.find(item => item.id === editing);
  const stock = (id: string) => {
    const warehouse = warehouses.find(item => item.id === id);
    const index = warehouses.findIndex(item => item.id === id);
    const legacy = ["Cairo Central", "Alexandria Port", "6th of October", "Suez Logistics"];
    return store.state.inventory.filter(item => item.warehouse === warehouse?.name || item.warehouse === (warehouse?.inventoryName || legacy[index]));
  };
  const capacities = warehouses.map(item => ({ capacity: item.capacity || 10000, used: stock(item.id).reduce((sum, row) => sum + row.qty, 0) }));
  const totalCapacity = capacities.reduce((sum, item) => sum + item.capacity, 0);
  const usedCapacity = capacities.reduce((sum, item) => sum + item.used, 0);
  const averageUtilization = capacities.length ? capacities.reduce((sum, item) => sum + item.used / item.capacity * 100, 0) / capacities.length : 0;
  return <div className="space-y-5 text-sm text-slate-700">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-slate-600">Manage your Egyptian warehouse network and stored inventory.</p><div className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={() => go("inventory")}>Back to Inventory</Button><Button icon="plus" onClick={() => setEditing("")}>Add Warehouse</Button>
      </div></div>
    <SummaryCards items={[
      { label: "Total Warehouses", value: warehouses.length.toLocaleString(), note: "All warehouse locations", icon: "box" },
      { label: "Total Capacity", value: totalCapacity.toLocaleString(), note: "Stock units · prototype capacity", icon: "package" },
      { label: "Used Capacity", value: usedCapacity.toLocaleString(), note: "Stock units currently stored", icon: "chart" },
      { label: "Average Utilization", value: `${averageUtilization.toFixed(1)}%`, note: "Mean of warehouse utilization", icon: "chart" },
    ]} />
    <Card className="form-card">
      <label className="field mb-5"><span>Search warehouses</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Name or location" /></label>
      <DataTable headers={["Warehouse", "Location", "Capacity (stock units)", "Utilization", "Status", "Actions"]} rows={warehouses.filter(item => `${item.name} ${item.location}`.toLowerCase().includes(query.toLowerCase())).map(item => {
        const units = stock(item.id).reduce((sum, item) => sum + item.qty, 0);
        const capacity = item.capacity || 10000;
        return [<span className="block w-44 whitespace-normal font-semibold">{item.name}</span>, <span className="block w-32 whitespace-normal">{item.location}</span>, capacity.toLocaleString(), <div className="w-40 pr-5"><span className="mb-2 block">{units.toLocaleString()} · {(units / capacity * 100).toFixed(1)}%</span><progress aria-label={`${item.name} utilization`} className="block h-2 w-full accent-teal-700" value={units} max={capacity} /></div>, <Badge tone={item.active ? "green" : "gray"}><span className="text-xs">{item.active ? "Active" : "Inactive"}</span></Badge>,
          <div className="flex gap-2"><Button variant="secondary" onClick={() => setEditing(item.id)}>Edit Warehouse</Button><Button variant="secondary" onClick={() => setSelected(item.id)}>View Details</Button></div>];
      })} />
    </Card>
    {editing !== null && <Card className="form-card"><h3 className="mb-5">{current ? "Edit Warehouse" : "Add Warehouse"}</h3>
      <form key={editing} onSubmit={event => {
        event.preventDefault(); const data = new FormData(event.currentTarget);
        const name = String(data.get("name")).trim();
        if (warehouses.some(item => item.id !== editing && item.name.toLowerCase() === name.toLowerCase())) { notify("A warehouse with this name already exists."); return; }
        const record = { id: current?.id || `WH-${Date.now()}`, name, location: String(data.get("location")), active: data.get("status") === "Active", capacity: Number(data.get("capacity")), inventoryName: current?.inventoryName || current?.name };
        if (record.capacity < (current ? stock(current.id).reduce((sum, item) => sum + item.qty, 0) : 0)) { notify("Capacity cannot be less than current stock."); return; }
        store.updateSettings({ ...store.state.settings, warehouses: current ? warehouses.map(item => item.id === current.id ? record : item) : [...warehouses, record] });
        if (current) store.setCollection("inventory", store.state.inventory.map(item => stock(current.id).some(row => row.id === item.id) ? { ...item, warehouse: name } : item));
        store.logActivity(`${current ? "Updated" : "Added"} warehouse ${name}`, "Warehouses");
        setEditing(null); notify("Warehouse saved.");
      }}><div className="two-col-form"><Field name="name" label="Warehouse name" defaultValue={current?.name} required /><Field name="location" label="Location" defaultValue={current?.location} required />
          <label className="field"><span>Storage capacity (stock units)</span><input name="capacity" type="number" min="1" step="1" defaultValue={current?.capacity || 10000} required /></label>
          <SelectField name="status" label="Status" options={["Active", "Inactive"]} defaultValue={current?.active === false ? "Inactive" : "Active"} /></div>
        <div className="form-actions"><Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button><Button type="submit">Save Warehouse</Button></div></form>
    </Card>}
    {selected && <Card className="table-card"><h3 className="mb-4">{warehouses.find(item => item.id === selected)?.name} · Stored inventory</h3>
      <DataTable headers={["Product", "SKU", "Quantity", "Status"]} rows={stock(selected).map(item => [<button className="table-link min-h-11" onClick={() => openRecord("inventory-details", item.id)}>{item.name}</button>, item.sku, `${item.qty} ${item.unit}`, item.status])} />
    </Card>}
  </div>;
}

function ReturnsPage({ store, go, notify, openRecord }: { store: SupplyStore; go: (page: Page) => void; notify: (text: string) => void; openRecord: (page: Page, id: string) => void }) {
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const rows = store.state.returns.filter(item => `${item.id} ${item.orderId} ${store.state.inventory.find(row => row.id === item.inventoryId)?.name || ""}`.toLowerCase().includes(query.toLowerCase()) && (status === "All statuses" || item.status === status));
  const update = (id: string, status: "Approved" | "Rejected" | "Completed") => {
    const record = store.state.returns.find(item => item.id === id)!;
    if (status === "Completed" && (store.state.inventory.find(item => item.id === record.inventoryId)?.qty || 0) < record.qty) { notify("Insufficient inventory to dispatch this return."); return; }
    store.updateReturn(id, status); store.logActivity(`${status} return ${id}`, "Returns"); notify(`Return ${status.toLowerCase()}.`);
  };
  return <div className="space-y-5 text-sm text-slate-700">
    <PageHead title="Returns Management" description="Supplier returns: approval does not adjust stock; completion deducts dispatched units.">
      <Button variant="secondary" onClick={() => go("orders")}>Orders</Button><Button variant="secondary" onClick={() => go("inventory")}>Inventory</Button><Button onClick={() => setCreating(true)}>Create Return</Button>
    </PageHead>
    <SummaryCards items={[
      { label: "Total Returns", value: String(store.state.returns.length), note: "All supplier return records", icon: "package" },
      { label: "Pending Returns", value: String(store.state.returns.filter(item => item.status === "Pending").length), note: "Awaiting review", icon: "alert" },
      { label: "Approved Returns", value: String(store.state.returns.filter(item => item.status === "Approved").length), note: "Ready for dispatch", icon: "check" },
      { label: "Rejected Returns", value: String(store.state.returns.filter(item => item.status === "Rejected").length), note: "No stock adjustment", icon: "close" },
    ]} />
    {creating && <Card className="form-card"><form onSubmit={event => {
      event.preventDefault(); const data = new FormData(event.currentTarget);
      store.addReturn({ orderId: String(data.get("order")), inventoryId: String(data.get("product")), qty: Number(data.get("qty")), reason: String(data.get("reason")), date: String(data.get("date")) });
      store.logActivity("Created supplier return", "Returns"); setCreating(false); notify("Return saved as pending.");
    }}><div className="two-col-form">
        <SelectField name="order" label="Purchase order" required options={store.state.orders.filter(item => item.status !== "Cancelled" && item.status !== "Draft").map(item => item.id)} />
        <label className="field"><span>Returned product</span><select name="product" required>{store.state.inventory.map(item => <option key={item.id} value={item.id}>{item.name} · {item.warehouse}</option>)}</select></label>
        <label className="field"><span>Quantity</span><input name="qty" type="number" min="1" step="1" required /></label>
        <Field name="date" label="Return date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required />
        <SelectField name="reason" label="Return reason" options={["Damaged Product", "Incorrect Specification", "Wrong Item", "Quality Issue", "Excess Quantity"]} />
      </div><div className="form-actions"><Button variant="secondary" onClick={() => setCreating(false)}>Cancel</Button><Button type="submit">Save Return</Button></div></form></Card>}
    <Card className="table-card">
      <div className="mb-4 grid gap-4 md:grid-cols-2"><label className="field"><span>Search returns</span><input value={query} onChange={event => setQuery(event.target.value)} /></label>
        <label className="field"><span>Status</span><select value={status} onChange={event => setStatus(event.target.value)}>{["All statuses", "Pending", "Approved", "Rejected", "Completed"].map(item => <option key={item}>{item}</option>)}</select></label></div>
      <DataTable headers={["Return ID", "Order", "Product", "Reason", "Quantity", "Date", "Status", "Actions"]} rows={rows.map(item => [
        item.id, <button className="table-link min-h-11" onClick={() => openRecord("order-details", item.orderId)}>{item.orderId}</button>,
        store.state.inventory.find(row => row.id === item.inventoryId)?.name || "Removed product", item.reason, item.qty, item.date, <ReturnStatus status={item.status} />,
        <div className="flex gap-2"><Button variant="secondary" onClick={() => setSelected(item.id)}>View Details</Button>
          {item.status === "Pending" && <><Button onClick={() => update(item.id, "Approved")}>Approve</Button><Button variant="danger" onClick={() => update(item.id, "Rejected")}>Reject</Button></>}
          {item.status === "Approved" && <Button onClick={() => update(item.id, "Completed")}>Complete dispatch</Button>}</div>,
      ])} />
    </Card>
    {selected && <Card className="form-card"><h3 className="mb-4">Return details · {selected}</h3>{store.state.returns.filter(item => item.id === selected).map(item => {
      const product = store.state.inventory.find(row => row.id === item.inventoryId);
      const decision = item.status === "Pending" ? "Awaiting review" : item.status === "Rejected" ? "Rejected — no inventory change" : item.status === "Completed" ? "Approved — dispatch completed" : "Approved — awaiting dispatch";
      return <dl key={item.id} className="mb-5 grid gap-5 md:grid-cols-2">
        {[
          ["Return information", `${item.id} · ${item.date}`],
          ["Related order", <button className="table-link min-h-11" onClick={() => openRecord("order-details", item.orderId)}>{item.orderId}</button>],
          ["Product", product ? `${product.name} · ${product.sku}` : "Removed product"],
          ["Return reason", item.reason], ["Quantity", `${item.qty} ${product?.unit || "units"}`],
          ["Current status", <ReturnStatus status={item.status} />],
          ["Review decision", decision],
          ["Reviewed by", item.reviewedBy ? `${item.reviewedBy} · ${item.reviewedAt ? new Date(item.reviewedAt).toLocaleString("en-GB") : "Date not recorded"}` : item.status === "Pending" ? "Not yet reviewed" : "Legacy review — reviewer not recorded"],
        ].map(([label, value]) => <div key={String(label)}><dt className="mb-1 text-sm text-slate-600">{label}</dt><dd className="font-medium">{value}</dd></div>)}
      </dl>;
    })}<Button variant="secondary" onClick={() => setSelected("")}>Close details</Button></Card>}
  </div>;
}

function ActivityPage({ store }: { store: SupplyStore }) {
  const [query, setQuery] = useState("");
  const [module, setModule] = useState("All modules");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const actionType = (action: string) => {
    if (/^(create|add)/i.test(action)) return "Create";
    if (/^(delete|remove)/i.test(action)) return "Delete";
    if (/^approve/i.test(action)) return "Approve";
    if (/^(complete|receive)/i.test(action)) return "Complete";
    if (/^reject/i.test(action)) return "Reject";
    if (/^cancel/i.test(action)) return "Cancel";
    return "Update";
  };
  const dateKey = (timestamp: string) => new Date(timestamp).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" });
  const today = dateKey(new Date().toISOString());
  const rows = store.state.activities.filter(item => `${item.user} ${item.action}`.toLowerCase().includes(query.toLowerCase()) && (module === "All modules" || item.module === module) && (!from || dateKey(item.timestamp) >= from) && (!to || dateKey(item.timestamp) <= to));
  return <div className="space-y-5 text-sm text-slate-700"><PageHead title="Activity Log" description="Local prototype activity history. Dates and times use Cairo time (Africa/Cairo).">
    <Button variant="secondary" onClick={() => {
      const content = [["User", "Action", "Action Type", "Module", "Date (Cairo)", "Time (Cairo)"], ...rows.map(item => [
        item.user, item.action, actionType(item.action), item.module, dateKey(item.timestamp),
        new Date(item.timestamp).toLocaleTimeString("en-GB", { timeZone: "Africa/Cairo" }),
      ])].map(row => row.map(cell => {
        const safe = /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell;
        return `"${safe.replace(/"/g, '""')}"`;
      }).join(",")).join("\r\n");
      downloadPrototypeFile("supplyflow-activity-log.csv", `\uFEFF${content}`);
    }}>Export CSV</Button>
  </PageHead>
    <SummaryCards items={[
      { label: "Total Activities", value: String(store.state.activities.length), note: "All recorded operations", icon: "file" },
      { label: "Today's Activities", value: String(store.state.activities.filter(item => dateKey(item.timestamp) === today).length), note: "Today in Cairo", icon: "chart" },
      { label: "Active Users", value: String(new Set(store.state.activities.map(item => item.user)).size), note: "Distinct users in activity history", icon: "users" },
      { label: "Modules Used", value: String(new Set(store.state.activities.map(item => item.module)).size), note: "Distinct modules in activity history", icon: "grid" },
    ]} />
    <Card className="table-card"><div className="mb-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <label className="field"><span>Search user or action</span><input value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label className="field"><span>Module</span><select value={module} onChange={event => setModule(event.target.value)}>{["All modules", ...new Set(store.state.activities.map(item => item.module))].map(item => <option key={item}>{item}</option>)}</select></label>
      <label className="field"><span>From</span><input type="date" value={from} max={to || undefined} onChange={event => setFrom(event.target.value)} /></label>
      <label className="field"><span>To</span><input type="date" value={to} min={from || undefined} onChange={event => setTo(event.target.value)} /></label>
    </div><p className="mb-4 text-sm text-slate-600">Showing {rows.length} of {store.state.activities.length} activities. Export includes the filtered records.</p>
      <DataTable headers={["User", "Action", "Action Type", "Module", "Date", "Time"]} rows={rows.map(item => [
        <span className="block min-w-32 font-semibold text-slate-800">{item.user}</span>,
        <span className="block w-64 whitespace-normal leading-relaxed text-slate-700">{item.action}</span>,
        <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{actionType(item.action)}</span>,
        item.module, new Date(item.timestamp).toLocaleDateString("en-GB", { timeZone: "Africa/Cairo" }),
        new Date(item.timestamp).toLocaleTimeString("en-GB", { timeZone: "Africa/Cairo" }),
      ])} /></Card>
  </div>;
}

function DetailedReport({ store, initialType = "Inventory" }: { store: SupplyStore; initialType?: string }) {
  const [type, setType] = useState(initialType);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const inRange = (date: string) => {
    const value = new Date(date).getTime();
    return (!from || value >= new Date(from).getTime()) && (!to || value <= new Date(`${to}T23:59:59`).getTime());
  };
  const orders = store.state.orders.filter(item => inRange(item.orderDate || item.expected));
  const headers = type === "Inventory" ? ["Product", "Warehouse", "Units", "Stock value"] : type === "Suppliers" ? ["Supplier", "Orders", "Delivered", "Delivery completion"] : type === "Shipments" ? ["Shipment", "Order", "Expected", "Status"] : ["Order", "Supplier", "Order date", "Value", "Status"];
  const rows: ReactNode[][] = type === "Inventory" ? store.state.inventory.map(item => [item.name, item.warehouse, item.qty, egp(item.qty * Number(store.state.products.find(row => row.sku === item.sku)?.price.replace(/[^\d.]/g, "") || 0))])
    : type === "Suppliers" ? store.state.suppliers.map(item => { const related = orders.filter(row => row.supplier === item.name); const delivered = related.filter(row => row.status === "Delivered").length; return [item.name, related.length, delivered, related.length ? `${Math.round(delivered / related.length * 100)}%` : "No orders"]; })
    : type === "Shipments" ? store.state.shipments.filter(item => inRange(item.expected)).map(item => [item.id, item.orderId, item.expected, item.status])
    : orders.map(item => [item.id, item.supplier, item.orderDate || "Not recorded", item.value, item.status]);
  const bars = type === "Inventory" ? store.state.inventory.map(item => ({ label: item.sku, value: item.qty })) : ["Pending", "Processing", "In transit", "Delivered", "Cancelled"].map(status => ({ label: status, value: orders.filter(item => item.status === status).length }));
  const max = Math.max(1, ...bars.map(item => item.value));
  return <Card className="form-card"><h3 className="mb-4">Detailed Reports</h3>
    <div className="mb-5 grid gap-4 md:grid-cols-3">
      <label className="field"><span>Report type</span><select value={type} onChange={event => setType(event.target.value)}>{["Inventory", "Purchasing", "Suppliers", "Orders", "Shipments"].map(item => <option key={item}>{item}</option>)}</select></label>
      <label className="field"><span>From date</span><input type="date" value={from} max={to || undefined} onChange={event => setFrom(event.target.value)} /></label>
      <label className="field"><span>To date</span><input type="date" value={to} min={from || undefined} onChange={event => setTo(event.target.value)} /></label>
    </div><p className="mb-5 text-sm text-slate-600">{type === "Inventory" ? "Current stock snapshot; inventory records have no historical dates." : "Dates filter order dates (legacy orders use expected delivery) or shipment expected dates."}</p>
    <div className="mb-6 grid gap-3 md:grid-cols-2" role="img" aria-label={bars.map(item => `${item.label}: ${item.value}`).join(", ")}>
      {bars.map(item => <div key={item.label} className="text-sm text-slate-700"><div className="mb-1 flex justify-between"><span>{item.label}</span><b>{item.value}</b></div><div className="h-3 rounded bg-slate-100"><div className="h-3 rounded bg-teal-700" style={{ width: `${item.value / max * 100}%` }} /></div></div>)}
    </div><DataTable headers={headers} rows={rows} />
    <div className="mt-5"><Button variant="secondary" onClick={() => {
      const csv = [headers, ...rows].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
      downloadPrototypeFile(`supplyflow-${type.toLowerCase()}.csv`, csv);
    }}>Export CSV</Button></div>
  </Card>;
}

function PageContent({
  page,
  go,
  notify,
  store,
  selectedId,
  openRecord,
}: {
  page: Page;
  go: (p: Page) => void;
  notify: (s: string) => void;
  store: SupplyStore;
  selectedId: string;
  openRecord: (page: Page, id: string) => void;
}) {
  switch (page) {
    case "create-shipment":
    case "shipment-details":
      return <ShipmentPage key={`${page}-${selectedId}`} page={page} store={store} selectedId={selectedId} go={go} notify={notify} openRecord={openRecord} />;
    case "profile":
      return <ProfilePage store={store} notify={notify} />;
    case "warehouses":
      return <WarehousePage store={store} notify={notify} go={go} openRecord={openRecord} />;
    case "returns":
      return <ReturnsPage store={store} notify={notify} go={go} openRecord={openRecord} />;
    case "activity-log":
      return <ActivityPage store={store} />;
    case "dashboard":
      return <Dashboard go={go} store={store} openRecord={openRecord} />;
    case "overview":
      return <SupplyOverview notify={notify} />;
    case "inventory":
      return <InventoryList go={go} items={store.state.inventory} openRecord={openRecord} />;
    case "add-inventory":
      return (
        <InventoryForm
          go={go}
          notify={notify}
          products={store.state.products}
          addInventory={store.addInventory}
        />
      );
    case "inventory-details":
      return (
        <InventoryDetails
          go={go}
          item={
            store.state.inventory.find((item) => item.id === selectedId) || store.state.inventory[0]
          }
          updateInventory={store.updateInventory}
          deleteInventory={store.deleteInventory}
          notify={notify}
        />
      );
    case "low-stock":
      return (
        <LowStock go={go} notify={notify} items={store.state.inventory} addOrder={store.addOrder} />
      );
    case "products":
      return <Products go={go} products={store.state.products} openRecord={openRecord} />;
    case "add-product":
      return (
        <ProductForm
          key={`product-${selectedId}`}
          go={go}
          notify={notify}
          product={store.state.products.find((item) => item.id === selectedId)}
          products={store.state.products}
          addProduct={store.addProduct}
          updateProduct={store.updateProduct}
        />
      );
    case "product-details":
      return (
        <ProductDetails
          go={go}
          product={
            store.state.products.find((item) => item.id === selectedId) || store.state.products[0]
          }
          inventory={store.state.inventory}
          deleteProduct={store.deleteProduct}
          notify={notify}
        />
      );
    case "create-order":
    case "add-supplier":
    case "create-report":
      return <OperationForm key={`${page}-${selectedId}`} page={page} go={go} notify={notify} store={store} selectedId={selectedId} />;
    case "order-details":
    case "supplier-details":
    case "report-details":
      return (
        <div className="space-y-5"><RecordDetails key={`${page}-${selectedId}`} page={page} go={go} notify={notify} store={store} selectedId={selectedId} openRecord={openRecord} />
          {page === "report-details" && <DetailedReport key={selectedId} store={store} initialType={store.state.reports.find(item => item.id === selectedId)?.type || "Inventory"} />}</div>
      );
    case "order-tracking":
      return <OrderTracking go={go} store={store} selectedId={selectedId} />;
    case "notifications":
      return <Notifications notify={notify} store={store} go={go} />;
    case "settings":
      return (
        <Settings
          notify={notify}
          settings={store.state.settings}
          updateSettings={store.updateSettings}
        />
      );
    default:
      return (
        <GenericModule key={page} page={page} notify={notify} go={go} store={store} openRecord={openRecord} />
      );
  }
}

export default function App() {
  const store = useSupplyStore();
  const hash = window.location.hash.replace("#/", "") as Page;
  const initial = pageTitles[hash] ? hash : "login";
  const [page, setPage] = useState<Page>(initial);
  const [selectedId, setSelectedId] = useState(
    () => window.localStorage.getItem("supplyflow-selected-record") || "",
  );
  useEffect(() => {
    const syncPageFromHash = () => {
      const next = window.location.hash.replace("#/", "") as Page;
      setPage(pageTitles[next] ? next : "login");
    };
    window.addEventListener("hashchange", syncPageFromHash);
    return () => window.removeEventListener("hashchange", syncPageFromHash);
  }, []);
  const go = (next: Page) => {
    setPage(next);
    if (window.location.hash !== `#/${next}`) window.location.hash = `/${next}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openRecord = (next: Page, id: string) => {
    setSelectedId(id);
    try { window.localStorage.setItem("supplyflow-selected-record", id); } catch {}
    go(next);
  };
  const auth = useMemo(() => ["login", "signup", "forgot"].includes(page), [page]);
  return auth ? (
    <AuthPage page={page} go={go} />
  ) : (
    <AppShell page={page} go={go} store={store} selectedId={selectedId} openRecord={openRecord} />
  );
}
