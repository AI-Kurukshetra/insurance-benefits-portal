import PublicNavbar from "../../components/layout/PublicNavbar";
import MarketingFooter from "../../components/layout/MarketingFooter";
import UserContextProvider from "../../components/shared/UserContext";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserContextProvider>
      <div className="min-h-screen bg-white">
        <PublicNavbar />
        <main className="pt-20">{children}</main>
        <MarketingFooter />
      </div>
    </UserContextProvider>
  );
}
