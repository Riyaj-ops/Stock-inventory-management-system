import { createBrowserRouter } from "react-router";
import { RootLayout } from "../components/RootLayout";
import { AuthLayout } from "../components/AuthLayout";
import { Login } from "../pages/Login";
import { Signup } from "../pages/Signup";
import { ResetPassword } from "../pages/ResetPassword";
import { Dashboard } from "../pages/Dashboard";
import { Products } from "../pages/Products";
import { Receipts } from "../pages/Receipts";
import { DeliveryOrders } from "../pages/DeliveryOrders";
import { InternalTransfers } from "../pages/InternalTransfers";
import { Adjustments } from "../pages/Adjustments";
import { MoveHistory } from "../pages/MoveHistory";
import { Warehouses } from "../pages/Warehouses";
import { Profile } from "../pages/Profile";
import { NotFound } from "../pages/NotFound";

export const router = createBrowserRouter([
  {
    path: "/auth",
    Component: AuthLayout,
    children: [
      { index: true, Component: Login },
      { path: "login", Component: Login },
      { path: "signup", Component: Signup },
      { path: "reset-password", Component: ResetPassword },
    ],
  },
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: Dashboard },
      { path: "products", Component: Products },
      { path: "receipts", Component: Receipts },
      { path: "deliveries", Component: DeliveryOrders },
      { path: "transfers", Component: InternalTransfers },
      { path: "adjustments", Component: Adjustments },
      { path: "move-history", Component: MoveHistory },
      { path: "warehouses", Component: Warehouses },
      { path: "profile", Component: Profile },
      { path: "*", Component: NotFound },
    ],
  },
]);
