import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router";
import SplashPage from "./pages/SplashPage";
import LoginPage from "./pages/Auth/LoginPage";
import SIgnUpPage from "./pages/Auth/SIgnUpPage";
import VerificationPage from "./pages/Auth/VerificationPage";
import OtpPage from "./pages/Auth/OtpPage";
import HomePage from "./pages/HomePage";
import ServicesPage from "./pages/ServicesPage";
import CustomersPage from "./pages/CustomersPage";
import ItemsPage from "./pages/ItemsPage";
import SalesPage from "./pages/SalesPage";
import ExpensePage from "./pages/ExpensePage";
import ExpenseCategoryPage from "./pages/ExpenseCategoryPage";
import ExpenseItemPage from "./pages/ExpenseItemPage";
import PettyCashPage from "./pages/PettyCashPage";
import MessageCenterPage from "./pages/MessageCenterPage";
import InventoryPage from "./pages/InventoryPage";
import ReportsDailySalesPage from "./pages/CustomerLedger";
// import ReportExpensePage from "./pages/ReportExpensePage";
import ReportPettyCashPage from "./pages/ReportPettyCashPage";
import CreditServicingPage from "./pages/CreditServicingPage";
import Vehicle from "./pages/Vehicle";
import TransferVehicle from "./pages/TransferVehicle";
import PaymentCollections from "./pages/Payment&Collections";
import CustomerBalanceSummary from "./pages/CustomerBalanceSummary";
import GeneralTransaction from "./pages/GeneralTransaction";
import ServiceReminders from "./pages/ServiceReminders";
import UsersPage from "./pages/UsersPage";
import RolesPage from "./pages/RolesPage";
import RequireAuth from "./auth/RequireAuth";
import { ADMIN_ONLY, P } from "./auth/permissions";

// Shorthand for a page that needs a signed-in user with this permission
const guard = (permission: string, page: React.ReactElement) => (
  <RequireAuth permission={permission}>{page}</RequireAuth>
);

type AppProps = {};
const App: React.FC<AppProps> = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SplashPage />} />
        <Route path="/sign-in" element={<LoginPage />} />
        <Route path="/sign-up" element={<SIgnUpPage />} />
        <Route path="/verify" element={<VerificationPage />} />
        <Route path="/otp" element={<OtpPage />} />
        <Route path="/dashboard" element={guard(P.DashboardView, <HomePage />)} />
        <Route path="/services" element={guard(P.ServicesView, <ServicesPage />)} />
        <Route path="/customers" element={guard(P.CustomersView, <CustomersPage />)} />
        <Route path="/items" element={guard(P.ItemsView, <ItemsPage />)} />
        <Route path="/Vehicle" element={guard(P.VehiclesView, <Vehicle />)} />
        <Route path="/TransferVehicle" element={guard(P.VehiclesTransfer, <TransferVehicle />)} />
        <Route path="/PaymentCollections" element={guard(P.PaymentsAdd, <PaymentCollections />)} />
        <Route path="/reminders" element={guard(P.RemindersView, <ServiceReminders />)} />
        <Route path="/CustomerLedger" element={guard(P.ReportsCustomerLedger, <ReportsDailySalesPage />)} />
        <Route path="/CustomerBalanceSummary" element={guard(P.ReportsCustomerBalance, <CustomerBalanceSummary />)} />
        <Route path="/GeneralTransaction" element={guard(P.ReportsGeneralTransaction, <GeneralTransaction />)} />
        <Route path="/users" element={guard(P.UsersManage, <UsersPage />)} />
        <Route path="/roles" element={guard(P.RolesManage, <RolesPage />)} />
        {/* Legacy mock pages with hardcoded data: admins only */}
        <Route path="/sales" element={guard(ADMIN_ONLY, <SalesPage />)} />
        <Route path="/expense" element={guard(ADMIN_ONLY, <ExpensePage />)} />
        <Route path="/expense-category" element={guard(ADMIN_ONLY, <ExpenseCategoryPage />)} />
        <Route path="/expense-item" element={guard(ADMIN_ONLY, <ExpenseItemPage />)} />
        <Route path="/petty-cash" element={guard(ADMIN_ONLY, <PettyCashPage />)} />
        <Route path="/message-center" element={guard(ADMIN_ONLY, <MessageCenterPage />)} />
        <Route path="/inventory" element={guard(ADMIN_ONLY, <InventoryPage />)} />
        <Route path="/report-petty-cash" element={guard(ADMIN_ONLY, <ReportPettyCashPage />)} />
        <Route path="/credit-servicing" element={guard(ADMIN_ONLY, <CreditServicingPage />)} />
      </Routes>
    </Router>
  );
};

export default App;
