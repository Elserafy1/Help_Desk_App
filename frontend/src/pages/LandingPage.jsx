import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="text-xl font-bold">HelpDesk Lite</div>
        <div className="flex gap-3">
          <Link to="/login" className="btn-secondary border-slate-600 bg-transparent text-white hover:bg-white/10">
            Login
          </Link>
          <Link to="/signup" className="btn-primary">Sign Up</Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold leading-tight md:text-5xl">
            Internal support, simplified.
          </h1>
          <p className="mt-5 text-lg text-slate-300">
            Submit, track, and resolve internal support requests in one lightweight workspace.
          </p>
          <p className="mt-3 text-slate-400">
            Reduce delays, duplicate requests, inconsistent updates, and back-and-forth before issues are clearly assigned and resolved.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/signup" className="btn-primary px-6 py-3">Get Started</Link>
            <Link to="/login" className="btn-secondary border-slate-600 bg-transparent px-6 py-3 text-white hover:bg-white/10">
              Employee Login
            </Link>
          </div>
        </div>
        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {[
            { title: 'Submit requests', desc: 'Create categorized tickets with priority and due dates.' },
            { title: 'Track progress', desc: 'Follow status updates, comments, and activity history.' },
            { title: 'Resolve faster', desc: 'Support staff and managers collaborate in one place.' },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
