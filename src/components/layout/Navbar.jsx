import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Home,
  Compass,
  FileText,
  Info,
  BookOpen,
  LayoutDashboard,
  Shield,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import logo from "../../assets/aguaa-logo-r.webp";

const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300";
const item = `inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium hover:bg-white/10 hover:text-white ${focus}`;
const primary = [
  ["/", "Home", Home],
  ["/explore", "Explore", Compass],
  ["/templates", "Templates", FileText],
  ["/about", "About", Info],
  ["/blog", "Blog", BookOpen],
];

function renderLink([path, label, Icon]) {
  return (
    <NavLink
      key={path}
      to={path}
      end={path === "/"}
      className={({
        isActive,
      }) => `relative inline-flex min-h-11 items-center gap-2 whitespace-nowrap px-2 text-sm font-medium transition-colors hover:text-amber-200 ${focus}
        ${isActive ? "text-[#ffda79] after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#ebbc5a]" : "text-[#faf1ec]"}`}
    >
      <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
      {label}
    </NavLink>
  );
}

export default function Navbar() {
  const { currentUser, loading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [openedPath, setOpenedPath] = useState(null);
  const open = openedPath === location.pathname;
  const setOpen = useCallback(
    (next) => {
      setOpenedPath((prev) => {
        const curOpen = prev === location.pathname;
        const val = typeof next === "function" ? next(curOpen) : next;
        return val ? location.pathname : null;
      });
    },
    [location.pathname]
  );
  const bar = useRef(null);
  const toggle = useRef(null);
  const panel = useId();
  const pending = loading && !currentUser;
  const account = currentUser?.name || currentUser?.email;
  const links = [...primary];
  if (currentUser) links.push(["/dashboard", "My Biodatas", LayoutDashboard]);
  if (currentUser?.role === "admin")
    links.push(["/admin", "Admin Panel", Shield]);

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!bar.current?.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    const desktop = window.matchMedia("(min-width: 1152px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open, setOpen]);

  async function signOut() {
    setOpen(false);
    await logout();
    navigate("/");
  }

  const authAction = pending ? null : currentUser ? (
    <button type="button" className={item} onClick={signOut}>
      Sign Out
    </button>
  ) : (
    <Link
      to="/login"
      className={`${item} justify-center border border-[#cfab71]/50 px-4`}
    >
      Sign In
    </Link>
  );

  return (
    <nav
      ref={bar}
      aria-label="Main navigation"
      onClick={(event) => {
        if (event.target.closest("a")) setOpen(false);
      }}
      className="fixed inset-x-0 top-0 z-50 bg-[#350f1c] text-white shadow-[0_3px_14px_rgba(36,6,12,0.14)]"
    >
      <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between gap-2 px-3 sm:px-8 xl:px-14">
        <Link
          to="/"
          aria-label="AGUAA home"
          className={`relative mr-auto min-[1152px]:mr-0 h-14 w-20 shrink-0 overflow-hidden rounded ${focus}`}
        >
          <img
            src={logo}
            alt=""
            width="300"
            height="220"
            className="absolute left-1/2 top-1/2 w-[120px] max-w-none -translate-x-1/2 -translate-y-1/2"
          />
        </Link>
        <div className="hidden items-center gap-1 xl:gap-3 min-[1152px]:flex">
          {links.map(renderLink)}
        </div>
        <div className="flex items-center gap-3">
          <div className="ml-auto min-[1152px]:ml-0 hidden items-center gap-1 xl:gap-3 min-[1152px]:flex">
            {account && (
              <span
                title={account}
                className="hidden max-w-20 truncate text-sm text-amber-100 min-[1440px]:block"
              >
                {account}
              </span>
            )}
            {authAction}
          </div>
          <Link
            to={currentUser ? "/create" : "/signup?redirect=%2Fcreate"}
            className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-gradient-to-b from-[#ffe099] to-[#ecb544] px-3 text-sm font-bold text-[#350f1c] hover:brightness-105 sm:px-5 ${focus}`}
          >
            Create Biodata
          </Link>
        </div>
        <button
          type="button"
          ref={toggle}
          aria-expanded={open}
          aria-controls={panel}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
          className={`min-[1152px]:hidden inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-white/10 ${focus}`}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      <div
        id={panel}
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100vh-68px)] overflow-y-auto overscroll-contain border-t border-white/15 bg-[#350f1c] shadow-lg min-[1152px]:hidden"
        style={{ maxHeight: "calc(100dvh - 68px)" }}
      >
        <div className="flex flex-col p-3">
          <div className="flex flex-col min-[1152px]:hidden">
            {links.map(renderLink)}
          </div>
          <div className="mt-2 flex flex-col border-t border-white/15 pt-2 min-[1152px]:hidden">
            {account && (
              <span className="truncate px-3 py-2 text-sm text-amber-100">
                {account}
              </span>
            )}
            {authAction}
          </div>
        </div>
      </div>
    </nav>
  );
}
