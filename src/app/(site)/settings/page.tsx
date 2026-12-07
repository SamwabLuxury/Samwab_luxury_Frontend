import { redirect } from 'next/navigation'

/** Kept for “Settings and security” until its own screens are built. */
export default function Page() {
  redirect('/account')
}
