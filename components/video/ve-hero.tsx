import Image from "next/image"
import avatar from "@/public/avatar.webp"
import { Mail } from "lucide-react"
import { PROFILE } from "@/data/resume"
import { getCombinedAltText, altTexts } from "@/lib/alt-text"
import { getT } from "@/lib/server-language"
import BlurText from "@/components/ui/blur-text"

export async function VeHero() {
  const t = await getT()

  return (
    <section
      id="about"
      className="hero-section"
    >

      <div className="hero-grid">
        {/* Single avatar, repositioned with `order` — see hero-section.tsx for
            why this isn't two hidden/sm:hidden <Image> elements. */}
        <figure className="hero-portrait">
          <div className="portrait-frame">
            <Image
              src={avatar}
              alt={getCombinedAltText(altTexts.profilePicture)}
              fill
              sizes="(max-width: 639px) 112px, (max-width: 1023px) 220px, 280px"
              className="portrait-image"
              preload
              quality={80}
            />
          </div>
          <figcaption className="portrait-caption"><span>Bogor, Indonesia</span><span>{t("persona.videoEditor")}</span></figcaption>
        </figure>

        {/* ── Left: text content ── */}
        <div className="hero-copy">
          <p className="availability-label">
            {t("videoEditor.heroAvailable")}
          </p>

          <h1 className="hero-title">
            {t("videoEditor.heroTitle").split(/\s+/).slice(0, -1).join(" ")}<br /><em>{t("videoEditor.heroTitle").split(/\s+/).at(-1)}</em>
          </h1>

          <BlurText text={t("videoEditor.heroRole")} className="hero-subtitle" delay={55} blur={5} distance={12} stepDuration={0.3} />

          <p className="max-w-xl mx-auto sm:mx-0 text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-7 sm:leading-8">
            {t("videoEditor.heroTagline")}
          </p>

          {/* CTAs */}
          <div className="hero-actions">
            <a
              href={`mailto:${PROFILE.email}`}
              className="button-primary"
            >
              <Mail className="w-4 h-4" />
              {t("videoEditor.heroGetInTouch")}
            </a>

            <a
              href="#reel"
              className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors flex-shrink-0"
            >
              {t("videoEditor.heroViewReel")}
            </a>
          </div>
        </div>

      </div>
    </section>
  )
}
