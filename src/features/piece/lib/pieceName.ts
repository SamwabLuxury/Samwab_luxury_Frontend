/**
 * The piece's name after its house, for the sheets' eyebrow ("Chanel Classic Flap Wallet on
 * Chain"). Live names already begin with the house ("Chanel Classic Flap…"), so the house is
 * written once (found live on 8 Dec, D106: "CHANEL CHANEL CLASSIC FLAP…").
 */
export function houseAndName(house: string, name: string): string {
  const shortName = (name.split(',')[0] ?? name).trim()
  const houseName = house.trim()
  if (!houseName) return shortName
  return shortName.toLowerCase().startsWith(`${houseName.toLowerCase()} `) ||
    shortName.toLowerCase() === houseName.toLowerCase()
    ? shortName
    : `${houseName} ${shortName}`
}
