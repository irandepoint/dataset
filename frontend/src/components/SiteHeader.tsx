import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";

export type AppPage = "overview" | "execution";

interface SiteHeaderProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
}

export default function SiteHeader({
  activePage,
  onNavigate,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  function navigate(page: AppPage) {
    setMenuOpen(false);
    onNavigate(page);
  }

  function handleNavigationKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    }
  }

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <a
          className="brand"
          href="#top"
          onClick={() => navigate("overview")}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 42 42" fill="none">
              <rect x="1" y="1" width="40" height="40" rx="13" />
              <path d="M8.5 22h7l3.2-7.5 5.2 14 3.2-7h6.4" />
            </svg>
          </span>
          <span className="brand-copy">
            <strong>پیش‌بینی احتمال بیماری عروق کرونر قلب</strong>
            <span>سامانه پژوهشی پیش‌بینی ۱۰ ساله با یادگیری ماشین</span>
          </span>
        </a>

        <button
          ref={menuButtonRef}
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "بستن فهرست" : "باز کردن فهرست"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          className={`primary-navigation${menuOpen ? " is-open" : ""}`}
          id="primary-navigation"
          aria-label="ناوبری اصلی"
          onKeyDown={handleNavigationKeyDown}
        >
          <button
            type="button"
            className={activePage === "overview" ? "is-active" : ""}
            aria-current={activePage === "overview" ? "page" : undefined}
            onClick={() => navigate("overview")}
          >
            توضیحات پروژه
          </button>
          <button
            type="button"
            className={activePage === "execution" ? "is-active" : ""}
            aria-current={activePage === "execution" ? "page" : undefined}
            onClick={() => navigate("execution")}
          >
            اجرای مدل
          </button>
        </nav>
      </div>
    </header>
  );
}
