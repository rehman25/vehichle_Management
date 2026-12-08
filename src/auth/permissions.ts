// Mirrors the API's permission catalog (Mazilytic.OpsConnect.Web/Security/Allow.cs). The API is the
// real gate; these codes only decide what the screen shows. Keep the two lists in step.
export const P = {
  DashboardView: "Dashboard.View",
  DashboardViewFigures: "Dashboard.ViewFigures",

  ServicesView: "Services.View",
  ServicesAdd: "Services.Add",
  ServicesEdit: "Services.Edit",

  CustomersView: "Customers.View",
  CustomersAdd: "Customers.Add",
  CustomersEdit: "Customers.Edit",
  CustomersDelete: "Customers.Delete",

  VehiclesView: "Vehicles.View",
  VehiclesAdd: "Vehicles.Add",
  VehiclesEdit: "Vehicles.Edit",
  VehiclesDelete: "Vehicles.Delete",
  VehiclesTransfer: "Vehicles.Transfer",

  PaymentsAdd: "Payments.Add",

  ItemsView: "Items.View",
  ItemsAdd: "Items.Add",
  ItemsEdit: "Items.Edit",

  RemindersView: "Reminders.View",
  RemindersSend: "Reminders.Send",

  ReportsCustomerLedger: "Reports.CustomerLedger",
  ReportsCustomerBalance: "Reports.CustomerBalance",
  ReportsGeneralTransaction: "Reports.GeneralTransaction",

  UsersManage: "Users.Manage",
  RolesManage: "Roles.Manage",
} as const;

// Sentinel for legacy mock pages: only admins see them
export const ADMIN_ONLY = "__admin__";

// Which permission opens each route, in sidebar order (used to pick where to land after login)
export const ROUTE_PERMISSIONS: { route: string; permission: string }[] = [
  { route: "/dashboard", permission: P.DashboardView },
  { route: "/services", permission: P.ServicesView },
  { route: "/customers", permission: P.CustomersView },
  { route: "/Vehicle", permission: P.VehiclesView },
  { route: "/TransferVehicle", permission: P.VehiclesTransfer },
  { route: "/PaymentCollections", permission: P.PaymentsAdd },
  { route: "/items", permission: P.ItemsView },
  { route: "/reminders", permission: P.RemindersView },
  { route: "/CustomerLedger", permission: P.ReportsCustomerLedger },
  { route: "/CustomerBalanceSummary", permission: P.ReportsCustomerBalance },
  { route: "/GeneralTransaction", permission: P.ReportsGeneralTransaction },
  { route: "/users", permission: P.UsersManage },
  { route: "/roles", permission: P.RolesManage },
];
