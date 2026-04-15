import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="app-shell">
      <header className="shell-header">
        <h1 className="shell-title">Research Control Room</h1>
        <nav className="shell-nav" aria-label="Primary Navigation">
          <NavLink
            className={({ isActive }) =>
              `shell-link${isActive ? " active" : ""}`
            }
            to="/"
          >
            Home
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `shell-link${isActive ? " active" : ""}`
            }
            to="/runs"
          >
            Runs Workflow
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `shell-link${isActive ? " active" : ""}`
            }
            to="/compare"
          >
            Compare
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `shell-link${isActive ? " active" : ""}`
            }
            to="/demo"
          >
            Demo Mode
          </NavLink>
        </nav>
      </header>
      <main className="shell-content">{children}</main>
    </div>
  );
}
