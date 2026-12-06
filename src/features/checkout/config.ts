/**
 * Collecting at the vault in person (build E34) is built but switched off: the API refuses it
 * (`delivery_choice_not_available`) until the vault's street address is set on the server.
 * Turn this on only when the lead says it is live.
 */
export const COLLECT_IN_PERSON = false
