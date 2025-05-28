export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-900">
      {/* You can add <Sidebar /> or <Navbar /> here later */}
      <main className="flex-grow">{children}</main>
    </div>
  );
}
