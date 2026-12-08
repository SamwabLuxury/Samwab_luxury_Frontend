import { redirect } from 'next/navigation'

/** The old "Settings and security" address: sign-in and security now live with the profile. */
export default function Page() {
  redirect('/my-vault/profile/security')
}
