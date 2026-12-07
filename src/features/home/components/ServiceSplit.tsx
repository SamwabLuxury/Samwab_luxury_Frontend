import { Link } from '@/shared/router'
import { buttonStyles, ImageBanner, type MediaAsset } from '@/shared/ui'

export interface ServicePanel {
  id: string
  eyebrow: string
  title: string
  cta: { label: string; href: string }
  image: MediaAsset
}

/** Side-by-side photo panels, each with a call to action. */
export function ServiceSplit({ panels }: { panels: readonly ServicePanel[] }) {
  return (
    <div className="grid md:grid-cols-2">
      {panels.map((panel) => (
        <ImageBanner
          key={panel.id}
          size="panel"
          image={panel.image}
          eyebrow={panel.eyebrow}
          title={panel.title}
        >
          <Link
            to={panel.cta.href}
            className={buttonStyles({
              variant: 'light',
              size: 'sm',
              className:
                'mt-5 h-11 px-6 text-[15px] font-normal md:h-8 md:px-4 md:text-[11px] md:font-medium',
            })}
          >
            {panel.cta.label}
          </Link>
        </ImageBanner>
      ))}
    </div>
  )
}
