import { useState } from "react";
import Auth from "./components/Auth";
import PublicChannels from "./components/PublicChannels";
import ChannelView from "./components/ChannelView";
import Navbar from "./components/Navbar";
import { hasValidToken, getCurrentUser } from "./lib/auth";

export default function App() {
  const [activeChannelId, setActiveChannelId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!hasValidToken()) return <Auth />;

  const user = getCurrentUser();
  const handleLogout = () => {
    localStorage.removeItem("token");
    setActiveChannelId(null);
    location.reload();
  };

  const closeSidebar = () => setSidebarOpen(false);
  const openSidebar = () => setSidebarOpen(true);

  return (
    <div className="h-screen flex flex-col">
      <Navbar
        onLogout={handleLogout}
        user={user}
        onToggleSidebar={openSidebar}
      />

      <div className="flex flex-1 min-h-0 relative">
        {/* Desktop */}
        <div className="hidden md:block w-80 shrink-0 border-r bg-white">
          <PublicChannels
            activeId={activeChannelId}
            onSelect={(id) => {
              setActiveChannelId(id);
            }}
          />
        </div>

        {/* Mobile */}
        {sidebarOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/30 z-30"
              onClick={closeSidebar}
              aria-hidden="true"
            />
            <div className="fixed inset-y-0 left-0 w-80 bg-white border-r z-40 shadow-lg">
              <PublicChannels
                activeId={activeChannelId}
                onSelect={(id) => {
                  setActiveChannelId(id);
                  closeSidebar();
                }}
                onClose={closeSidebar}
              />
            </div>
          </>
        )}

        {/* Main area */}
        {activeChannelId ? (
          <ChannelView channelId={activeChannelId} />
        ) : (
          <div className="flex-1 grid place-items-center bg-gray-50">
            <div className="text-gray-500 px-4 text-center">
              Select or create a public channel, then click it to join.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
