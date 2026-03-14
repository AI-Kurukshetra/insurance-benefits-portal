import AdminSidebar from "../../components/layout/AdminSidebar";
import DashboardTopbar from "../../components/layout/DashboardTopbar";
import UserContextProvider from "../../components/shared/UserContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserContextProvider>
      <div className="min-h-screen bg-slate-50 lg:flex">
        <AdminSidebar />
        <div className="flex-1">
          <DashboardTopbar title="Admin" />
          <main className="p-6">{children}</main>
        </div>
      </div>
    </UserContextProvider>
  );
}
