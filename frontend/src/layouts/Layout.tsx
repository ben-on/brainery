import { useEffect, useState } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo, ButtonLink } from "../components/ui";
export default function Layout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const pathname = location.pathname.replace(/\/+$/, "") || "/";
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    const titles: Record<string, string> = {
      "/": "Great minds are built.",
      "/about": "Our purpose",
      "/who-we-are": "Who we are",
      "/program": "Our program",
      "/curriculum": "The learning journey",
      "/brain-gym": "Brain Gym",
      "/apply": "Apply",
      "/contact": "Contact",
      "/privacy": "Privacy",
    };
    document.title = `${titles[pathname] || "Page not found"} | Brainery`;
    const descriptions: Record<string, string> = {
      "/about":
        "Why Brainery combines logic, mathematics and programming to help young people around the world become independent thinkers.",
      "/who-we-are":
        "Meet Beniyam Bezabih and Bahailu Belachew, the software engineers and educators behind Brainery’s global brain-training academy.",
      "/program":
        "Explore a shared six-month problem-solving program for young learners worldwide, including college-bound learners and college freshers.",
      "/curriculum":
        "Explore six months of logic, Python, data structures, algorithms and responsible AI literacy.",
      "/brain-gym":
        "Try original puzzles in logic, mathematics, patterns and computational thinking. No account needed.",
      "/apply":
        "Learners can submit enrollment interest for themselves or their child and discuss program fit and cohort availability with Brainery.",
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
          "Brainery helps young people worldwide become independent thinkers through logic, mathematics and programming.",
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
              ["/who-we-are", "Who we are"],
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
            <small>Made for curious minds, everywhere.</small>
          </div>
          <div>
            <span>Discover</span>
            <Link to="/who-we-are">Who we are</Link>
            <Link to="/about">Our purpose</Link>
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
          </div>
        </div>
      </footer>
    </>
  );
}
