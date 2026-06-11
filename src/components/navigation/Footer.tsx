import Link from "next/link";
import { FacebookIcon, InstagramIcon, YouTubeIcon } from "../svg";

const FOOTER_LINKS = [
  { href: "/privacy", label: "Нууцлал" },
  { href: "/terms", label: "Үйлчилгээний нөхцөл" },
];

const SOCIALS = [
  {
    href: "https://www.facebook.com/share/1CZC6ZDJoc",
    label: "Facebook",
    Icon: FacebookIcon,
  },
  {
    href: "https://www.facebook.com/share/1CZC6ZDJoc",
    label: "Instagram",
    Icon: InstagramIcon,
  },
  {
    href: "https://www.facebook.com/share/1CZC6ZDJoc",
    label: "YouTube",
    Icon: YouTubeIcon,
  },
];

export const Footer = () => {
  return (
    <footer className="relative w-full overflow-hidden border-t border-neutral-200 bg-white pb-24 text-black md:pb-12">
      <div className="mx-auto w-full max-w-[1540px] px-4 pt-14 md:px-[80px] md:pt-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2">
          {/* Links */}
          <nav
            aria-label="Хөл хэсэг"
            className="flex flex-col items-start gap-1 font-(family-name:--font-display) text-3xl uppercase leading-none tracking-tight md:text-4xl"
          >
            {FOOTER_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="transition-opacity hover:opacity-60 text-brand"
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Hours + contact + socials */}
          <div className="flex flex-col gap-8 text-sm font-medium">
            <div className="leading-relaxed text-brand">
              <p className="opacity-70">Үргэлж нээлттэй</p>
              <p>Өдөр бүр шинэ бүлэг</p>
            </div>
            <div className="leading-relaxed text-brand">
              <a
                href="mailto:hello@manga.app"
                className="block hover:opacity-70"
              >
                hello@manga.app
              </a>
              <p className="opacity-70">Уншигчийн дэмжлэг, долоо хоногийн 7 өдөр</p>
            </div>
            <ul className="flex items-center gap-3">
              {SOCIALS.map(({ href, label, Icon }) => (
                <li key={label}>
                  <Link
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-brand text-brand transition-colors hover:bg-brand hover:text-white"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Giant decorative wordmark — constrained to the content container.
          Sized in `cqw` so it fills the container width, not the viewport. */}
      <div
        aria-hidden
        className="@container pointer-events-none mx-auto mt-14 w-full max-w-[1540px] select-none px-4 md:mt-20 md:px-[80px]"
      >
        <span className="block whitespace-nowrap text-center font-(family-name:--font-display) text-[13cqw] leading-[0.82] tracking-[-0.03em] text-brand">
          Seraphine M.T
        </span>
      </div>
    </footer>
  );
};
