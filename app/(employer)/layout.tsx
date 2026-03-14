import EmployerSidebar from "../../components/layout/EmployerSidebar";
import DashboardTopbar from "../../components/layout/DashboardTopbar";

export default function EmployerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <EmployerSidebar />
      <div className="flex-1">
        <DashboardTopbar title="Employer" />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
