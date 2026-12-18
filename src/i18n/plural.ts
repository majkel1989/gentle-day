/** The forms a language needs; `other` stands in for any it does not give. */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string
}

/** The form that fits the count in the language of the rules. */
export function plural(
  rules: Intl.PluralRules,
  count: number,
  forms: PluralForms,
): string {
  return forms[rules.select(count)] ?? forms.other
}
