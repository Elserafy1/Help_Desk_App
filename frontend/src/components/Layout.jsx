import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Layout({ title, children }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div className="md:pl-64">
        <TopBar title={title} />
        <main className="px-4 py-6 md:px-6">{children}</main>
      </div>
    </div>
  );
}
