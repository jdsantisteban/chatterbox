// AppShell.jsx
export default function AppShell({ Sidebar, People, Content }) {
  return (
    <div className="app">
      <aside className="sidebar">{Sidebar}</aside>
      <main className="content">{Content}</main>
      <aside className="people">{People}</aside>
    </div>
  );
}
