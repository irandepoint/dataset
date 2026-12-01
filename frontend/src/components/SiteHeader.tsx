import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleNavigationKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      closeMenu();
      menuButtonRef.current?.focus();
    }
  }

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <a className="brand" href="#top" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 42 42" fill="none">
              <rect x="1" y="1" width="40" height="40" rx="13" />
              <path d="M8.5 22h7l3.2-7.5 5.2 14 3.2-7h6.4" />
            </svg>
          </span>
          <span className="brand-copy">
            <strong>پیش‌بینی پژوهشی</strong>
            <span>بیماری عروق کرونر قلب</span>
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
          <a href="#prediction" onClick={closeMenu}>
            فرم پیش‌بینی
          </a>
          <a href="#model-info" onClick={closeMenu}>
            اطلاعات مدل
          </a>
          <a href="#limitations" onClick={closeMenu}>
            محدودیت‌ها
          </a>
        </nav>
      </div>
    </header>
  );
}
