import { Link, useLocation } from "react-router";
import { 
  LayoutDashboard, 
  Package, 
  TruckIcon, 
  PackageOpen, 
  ArrowRightLeft, 
  FileEdit, 
  History,
  Warehouse,
  User,
  LogOut
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router";
import { Button } from "./ui/button";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: Package, label: "Products", path: "/products" },
  { icon: PackageOpen, label: "Receipts", path: "/receipts" },
  { icon: TruckIcon, label: "Delivery Orders", path: "/deliveries" },
  { icon: ArrowRightLeft, label: "Internal Transfers", path: "/transfers" },
  { icon: FileEdit, label: "Adjustments", path: "/adjustments" },
  { icon: History, label: "Move History", path: "/move-history" },
  { icon: Warehouse, label: "Warehouses", path: "/warehouses" },
];

export function Sidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/auth/login");
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-blue-600">StockMaster</h2>
        <p className="text-sm text-muted-foreground">Inventory Management</p>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Icon className="size-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 space-y-2">
        <Link
          to="/profile"
          className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
            location.pathname === "/profile"
              ? "bg-blue-50 text-blue-600"
              : "text-gray-700 hover:bg-gray-50"
          }`}
        >
          <User className="size-5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </Link>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3"
          onClick={handleLogout}
        >
          <LogOut className="size-5" />
          <span>Logout</span>
        </Button>
      </div>
    </aside>
  );
}
