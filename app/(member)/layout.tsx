import MemberSidebar from "../../components/layout/MemberSidebar";
import DashboardTopbar from "../../components/layout/DashboardTopbar";
import MobileBottomNav from "../../components/layout/MobileBottomNav";
import UserContextProvider from "../../components/shared/UserContext";
import HipaaGate from "../../components/shared/HipaaGate";
import BenefitsChatbot from "../../components/chatbot/BenefitsChatbot";

export default function MemberLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserContextProvider>
      <div className="min-h-screen bg-slate-50 lg:flex">
        <MemberSidebar />
        <div className="flex-1">
          <DashboardTopbar />
          <main className="p-6 pb-20 lg:pb-6">{children}</main>
        </div>
        <MobileBottomNav />
      </div>
      <HipaaGate />
      <BenefitsChatbot />
    </UserContextProvider>
  );
}
