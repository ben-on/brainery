import { useEffect, useState } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo, ButtonLink } from "../components/ui";
export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    const titles: Record<string, string> = {
      "/": "Great minds are built.",
      "/about": "Our purpose",
      "/program": "Our program",
      "/curriculum": "The learning journey",
      "/brain-gym": "Brain Gym",
      "/apply": "Apply",
      "/contact": "Contact",
      "/privacy": "Privacy",
      "/admin": "Administration",
    };
    document.title = `${titles[pathname] || "Page not found"} | Brainery`;
    const descriptions: Record<string, string> = {
      "/about":
        "Why Brainery combines logic, mathematics and programming to build independent thinkers in Ethiopia.",
      "/program":
        "Explore a six-month problem-solving program for beginners in grades 7–12, with Junior and Senior difficulty tracks.",
      "/curriculum":
        "Explore six months of logic, Python, data structures, algorithms and responsible AI literacy.",
      "/brain-gym":
        "Try original puzzles in logic, mathematics, patterns and computational thinking. No account needed.",
      "/apply":
        "Parents and guardians can submit enrollment interest and discuss program fit and cohort availability with Brainery.",
      "/contact":
        "Ask Brainery about the program, school inquiries and learning opportunities.",
      "/privacy":
        "Understand the information Brainery collects and how it is used.",
    };
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        descriptions[pathname] ||
          "Brainery helps students in grades 7–12 become independent thinkers through logic, mathematics and programming.",
      );
  }, [pathname]);
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="site-header">
        <div className="nav-wrap">
          <Logo />
          <button
            className="menu-toggle"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav className={open ? "open" : ""} aria-label="Main navigation">
            {[
              ["/about", "About"],
              ["/program", "Our program"],
              ["/curriculum", "Curriculum"],
              ["/brain-gym", "Brain Gym"],
            ].map(([p, t]) => (
              <NavLink key={p} to={p}>
                {t}
              </NavLink>
            ))}
            <ButtonLink to="/apply">Apply now</ButtonLink>
          </nav>
        </div>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer>
        <div className="footer-top">
          <div>
            <Logo />
            <p>
              Building minds.
              <br />
              Opening possibilities.
            </p>
            <small>Made for curious minds in Ethiopia.</small>
          </div>
          <div>
            <span>Discover</span>
            <Link to="/about">About Brainery</Link>
            <Link to="/program">Our program</Link>
            <Link to="/curriculum">Curriculum</Link>
          </div>
          <div>
            <span>Take the next step</span>
            <Link to="/brain-gym">Try Brain Gym</Link>
            <Link to="/apply">Apply to Brainery</Link>
            <Link to="/contact">Get in touch</Link>
          </div>
          <div className="footer-note">
            A better question.
            <br />A new perspective.
            <br />
            <strong>A mind that keeps growing.</strong>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Brainery</span>
          <div>
            <Link to="/privacy">Privacy</Link>
            <Link to="/admin">Admin</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
