import { PROFILE } from "@/data/resume"
import { getT } from "@/lib/server-language"
import TechText from "@/components/ui/tech-text/TechText"

export async function Footer() {
  const t = await getT()

  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 py-8 transition-colors duration-300">
      <div className="content-shell footer-wordmark">
        <TechText text="riffatur." fontSize={180} fontWeight={600} intro="type" introDuration={1.4} sweep={false} style={{}} />
      </div>
      <div className="content-shell flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500 dark:text-gray-400">
        <p>© {new Date().getFullYear()} {t("footer.copyright")}</p>
        <div className="flex items-center gap-6">
          <a
            href={`mailto:${PROFILE.email}`}
            className="hover:text-black dark:hover:text-white transition-colors"
          >
            {t("footer.email")}
          </a>
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-black dark:hover:text-white transition-colors"
          >
            {t("footer.linkedin")}
          </a>
        </div>
      </div>
    </footer>
  )
}
