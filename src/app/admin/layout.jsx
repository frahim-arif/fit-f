
import AdminSidebar from "../../Components/AdminSidebar";

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Only one Admin Sidebar */}
      <AdminSidebar />

      {/* Admin Page Content */}
      <main className="min-w-0 flex-1 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
