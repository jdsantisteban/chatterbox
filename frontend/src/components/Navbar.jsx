export default function Navbar({ onLogout, user, onToggleSidebar }) {
  const initials = (user?.username || "?").slice(0, 2).toUpperCase();

  return (
    <nav className="h-14 border-b bg-white px-3 sm:px-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSidebar}
          className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Open channels"
          type="button"
        >
          <svg
            className="h-6 w-6 text-gray-800"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" d="M4 6h16" />
            <path strokeLinecap="round" d="M4 12h16" />
            <path strokeLinecap="round" d="M4 18h16" />
          </svg>
        </button>

        <img
          src="/chatterbox_logo.png"
          alt="ChatterBox logo"
          className="h-14 w-14"
        />
        <span className="text-lg font-semibold">ChatterBox</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-blue-600 text-white grid place-items-center text-xs">
            {initials}
          </div>
          <span className="text-sm text-gray-700 mr-6">
            <b>{user?.username}</b>
          </span>
        </div>
        <button
          onClick={onLogout}
          className="text-sm px-3 py-1 rounded bg-gray-100 hover:bg-gray-200"
          type="button"
        >
          Log out
        </button>
      </div>
    </nav>
  );
}
