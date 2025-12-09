import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import { Outlet } from "react-router-dom";

export default function DashboardAdmin() {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 ml-60">
        <Header />
        <main className="pt-20 px-6 bg-[#d1b7b7] min-h-screen font-roboto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
