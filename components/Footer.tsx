import type { Dictionary } from "@/content/types";
import { ThemeToggle } from "./client/ThemeToggle";

export function Footer({ dict }: { dict: Dictionary["footer"] }) {
  return (
    <footer className="foot-site">
      <p>{dict.madeBy}</p>
      <ul>
        <li>
          <a href="https://portafolio.some-website.dev">{dict.portfolio}</a>
        </li>
        <li>
          <a href="https://github.com/cml096">{dict.github}</a>
        </li>
        <li>
          <ThemeToggle label={dict.theme.label} />
        </li>
      </ul>
    </footer>
  );
}
