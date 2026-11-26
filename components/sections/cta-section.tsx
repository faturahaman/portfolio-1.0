import { ContactActions } from "@/components/ui/contact-actions"
import { getT } from "@/lib/server-language"

export async function CtaSection() {
  const t = await getT()

  return (
    <section className="contact-section">
      <p className="reveal-child reveal-delay-1 text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-4">
        {t("cta.subtitle")}
      </p>
      <h2 className="reveal-child reveal-delay-2 text-2xl sm:text-4xl font-bold mb-4 sm:mb-6">{t("cta.heading")}</h2>
      <p className="reveal-child reveal-delay-3 text-base sm:text-lg text-gray-500 dark:text-gray-300 max-w-sm sm:max-w-md mx-auto mb-6 sm:mb-8">
        {t("cta.description")}
      </p>
      <div className="reveal-child reveal-delay-4">
        <ContactActions label={t("cta.getInTouch")} />
      </div>
    </section>
  )
}
