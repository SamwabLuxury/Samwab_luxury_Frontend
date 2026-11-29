import type { PostalAddress } from '@/features/account'

export const UNITED_STATES = 'United States'

const COUNTRY_CODES =
  'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(
    ' ',
  )

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

/** A country's English name from its two-letter code; names are returned as they are. */
export function countryName(codeOrName: string): string {
  return COUNTRY_CODES.includes(codeOrName)
    ? (regionNames.of(codeOrName) ?? codeOrName)
    : codeOrName
}

const choice = (value: string) => ({ value, label: value })

export const countryOptions = COUNTRY_CODES.map(countryName)
  .sort((a, b) => a.localeCompare(b))
  .map(choice)

/** State codes: sales tax is looked up by them. */
export const stateOptions =
  'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'
    .split(' ')
    .map(choice)

/** The address without stray spaces, and with its country written out. */
export function tidyAddress(address: PostalAddress): PostalAddress {
  const line2 = address.line2?.trim()
  return {
    line1: address.line1.trim(),
    ...(line2 ? { line2 } : {}),
    city: address.city.trim(),
    region: address.region.trim(),
    postcode: address.postcode.trim(),
    country: countryName(address.country.trim()),
  }
}

/** Whether a courier could deliver to it. Only the US needs a state and postcode. */
export function isCompleteAddress(address: PostalAddress): boolean {
  const { line1, city, country, region, postcode } = tidyAddress(address)
  if (!line1 || !city || !country) return false
  if (country !== UNITED_STATES) return true
  return stateOptions.some((state) => state.value === region) && Boolean(postcode)
}
