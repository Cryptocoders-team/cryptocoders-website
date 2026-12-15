import Link from "next/link";
import { NAV, ORG } from "@/lib/content";
import Logo from "./logo";
import LiveClock from "./fx/live-clock";
import PixelField from "./fx/pixel-field";
import { BrandIcon } from "./brand-icons";

export default function SiteFooter() {
  return (
    <footer className="relative z-[2] bg-ink text-cloud">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.25fr_0.85fr_1.25fr] md:py-24">
        <div>
          <Logo mono="#F4F7FB" className="h-9 w-auto" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-cloud/70">
            Grupo de estudio de Blockchain y Web3. Aprende, construye y despliega con la comunidad.
          </p>
          <PixelField cols={18} rows={3} color="#F4F7FB" className="mt-10 w-60 md:w-72" />
        </div>
        <nav aria-label="Pie de página">
          <p className="micro mb-4 text-red">Índice</p>
          <ul className="space-y-2">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="group flex items-baseline gap-3 text-lg hover:text-white">
                  <span className="micro text-cloud/40">{n.code}</span>
                  <span className="transition-transform group-hover:translate-x-1">{n.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="micro mb-4 text-red">Contacto</p>
          <a
            href={ORG.github}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-between gap-4 border border-cloud/20 bg-cloud/[0.03] px-4 py-3 text-sm font-medium transition-colors duration-300 hover:border-red hover:bg-red hover:text-white"
          >
            <span className="flex min-w-0 items-center gap-3">
              <BrandIcon
                name="github"
                className="size-5 shrink-0 text-cloud transition-transform duration-300 group-hover:scale-110 group-hover:text-white"
              />
              <span className="truncate">github.com/Cryptocoders-team</span>
            </span>
            <span
              aria-hidden
              className="shrink-0 text-cloud/60 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
            >
              ↗
            </span>
          </a>

          <p className="micro mt-6 text-cloud/50">Canales de comunidad</p>
          <ul className="mt-3 grid grid-cols-1 gap-px border border-cloud/15 bg-cloud/15 lg:grid-cols-2">
            {ORG.community.map((channel) => (
              <li key={channel.label} className="bg-ink">
                <a
                  href={channel.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-3 px-3.5 py-3 text-sm font-medium text-cloud/90 transition-colors duration-300 hover:bg-blue hover:text-white"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <BrandIcon
                      name={channel.icon}
                      className="size-4 shrink-0 text-cloud/75 transition-transform duration-300 group-hover:scale-110 group-hover:text-white"
                    />
                    <span className="truncate">{channel.label}</span>
                  </span>
                  <span
                    aria-hidden
                    className="shrink-0 text-xs text-cloud/45 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                  >
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="micro mt-8 text-cloud/50">
            Fundado {ORG.founded} · {ORG.city}
          </p>
        </div>
      </div>
      <div className="border-t border-cloud/10">
        <div className="wrap flex flex-col justify-between gap-2 py-5 md:flex-row">
          <span className="micro text-cloud/50">
            Lee el código. Verifica. Despliega. · © 2023–2026 cryptocoders
          </span>
          <LiveClock className="micro text-cloud/50" />
        </div>
      </div>
    </footer>
  );
}
