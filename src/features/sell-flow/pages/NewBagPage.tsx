import { useEffect, useId, useState, type FormEvent } from 'react'
import { isApiError } from '@/shared/api'
import { routes, paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, useNavigate } from '@/shared/router'
import { Button, Field, SelectInput } from '@/shared/ui'
import { Notice, SellBagFrame, StepHeading, chapterLabel } from '../components/SellBagFrame'
import { sellService } from '../model/service'
import { useSellBrands } from '../model/useSellBrands'

const CATEGORIES = [
  { slug: 'bags', name: 'Bags', note: 'Handbags, totes, clutches', open: true },
  { slug: 'watches', name: 'Watches', note: 'Coming soon', open: false },
  { slug: 'jewellery', name: 'Jewellery', note: 'Coming soon', open: false },
] as const

/**
 * S2 "What are you selling?": the category (bags only for now) and, if she knows it, the brand.
 * Starting here makes her draft; the rest comes from her photos. Every bag is in the United
 * States (the market is the US only, D90), so the Figma's "Where is the bag now?" is left out.
 */
export function NewBagPage() {
  const navigate = useNavigate()
  const brands = useSellBrands()
  const [category, setCategory] = useState<string>('bags')
  const [brand, setBrand] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const name = useId()
  // E71: the photo service sleeps when idle and needs about 75 s; start it now.
  useEffect(() => void sellService.wake(), [])

  async function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setProblem(null)
    try {
      const draft = await sellService.start(category, brand || null)
      navigate(paths.sellBagPhotos(draft.id))
    } catch (error) {
      setBusy(false)
      setProblem(
        isApiError(error, 'email_not_verified')
          ? 'Confirm your email first; the code is waiting at the top of My Vault.'
          : isApiError(error)
            ? error.message
            : 'We couldn’t start your draft. Check your connection and try again.',
      )
    }
  }

  return (
    <form noValidate onSubmit={(event) => void start(event)} aria-busy={busy}>
      <SellBagFrame
        chapter={0}
        actions={
          <>
            <Button type="submit" className="h-12 flex-1 px-6 lg:flex-none" disabled={busy}>
              {busy ? 'Starting your draft…' : 'Continue to photos'}
            </Button>
            <Link
              to={routes.sell}
              className="text-[15px] text-ink underline underline-offset-4 md:text-[14px]"
            >
              Back
            </Link>
          </>
        }
      >
        <StepHeading
          label={chapterLabel(0)}
          title="What are you selling?"
          intro="Start with what the bag is. The rest comes from your photos."
        />
        <fieldset className="mt-8">
          <legend className="text-[16px] text-ink md:text-[15px]">Category</legend>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {CATEGORIES.map((each) => (
              <label
                key={each.slug}
                className={cn(
                  'relative flex min-h-16 flex-col justify-center rounded-[2px] border px-4 py-3 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink',
                  each.open
                    ? 'cursor-pointer bg-paper'
                    : 'cursor-not-allowed border-line bg-transparent',
                  each.open && category === each.slug ? 'border-ink' : 'border-line',
                )}
              >
                <input
                  type="radio"
                  name={name}
                  value={each.slug}
                  checked={category === each.slug}
                  disabled={!each.open}
                  onChange={() => setCategory(each.slug)}
                  className="sr-only"
                />
                <span
                  className={cn(
                    'text-[16px] md:text-[15px]',
                    each.open ? 'text-ink' : 'text-muted',
                  )}
                >
                  {each.name}
                </span>
                <span className="mt-0.5 text-[13px] text-muted md:text-[12px]">{each.note}</span>
                {each.open && category === each.slug && (
                  <span
                    aria-hidden
                    className="absolute top-4 right-4 size-1.5 rounded-full bg-gold"
                  />
                )}
              </label>
            ))}
          </div>
        </fieldset>
        <Field
          label="Brand (optional)"
          hint="Not sure? Skip it. We’ll suggest it from your photos."
          className="mt-7"
        >
          <SelectInput
            placeholder="Choose a brand"
            options={brands.map((each) => ({ value: each.slug, label: each.name }))}
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
          />
        </Field>
        {problem && (
          <div className="mt-6">
            <Notice tone="problem">{problem}</Notice>
          </div>
        )}
      </SellBagFrame>
    </form>
  )
}
