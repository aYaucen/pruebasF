import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";

export default function DashboardChofer() {
  return (
    <div>
      <Sidebar />
      <main className="ml-64 p-6 bg-[#f9f9f9] min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
