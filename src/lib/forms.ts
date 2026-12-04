// Form provider settings, read at build time from environment variables.
//
//   PUBLIC_<FORM>_ACTION  the URL the form posts to
//   PUBLIC_<FORM>_FIELDS  optional JSON map from our field names to the provider's,
//                         e.g. {"name":"q3_name","email":"q4_email","interest":"q6_interest[]"}
//   PUBLIC_<FORM>_HIDDEN  optional JSON of extra hidden fields to send, e.g. {"q10_typeA":"Newsletter Subscriber"}
//
// <FORM> is NEWSLETTER or ADVERTISE. Jotform is detected from its submit URL: its field
// names (q3_..., q4_...) come from the FIELDS map, and the form ID is added automatically.
type Kind = 'NEWSLETTER' | 'ADVERTISE';

export function formSettings(kind: Kind) {
  const env = import.meta.env as Record<string, string | undefined>;
  const action = env[`PUBLIC_${kind}_ACTION`]?.trim() || undefined;
  let map: Record<string, string> = {};
  try { map = JSON.parse(env[`PUBLIC_${kind}_FIELDS`] || '{}'); } catch { /* bad JSON: use our names */ }
  let hidden: Record<string, string> = {};
  try { hidden = JSON.parse(env[`PUBLIC_${kind}_HIDDEN`] || '{}'); } catch { /* bad JSON: none */ }
  const jotformId = action?.match(/jotform\.com\/submit\/(\d+)/)?.[1];
  return {
    action,
    jotformId,
    /** Extra hidden fields the provider's form expects. */
    hidden,
    /** Field name the provider expects. */
    name: (ours: string) => map[ours] ?? ours,
    /** Jotform does not allow cross-site reads of its reply, so the page cannot see the result. */
    mode: jotformId ? 'no-cors' : 'cors',
    /** Turnstile only helps when the provider verifies its token; Jotform does not. */
    turnstile: !jotformId,
  };
}
