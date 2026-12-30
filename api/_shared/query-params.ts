export const CNPJ_GENERATOR_TYPES = ['numeric', 'alphabetic', 'alphanumeric'] as const;

export type CnpjGeneratorType = (typeof CNPJ_GENERATOR_TYPES)[number];

export const CNPJ_VALIDATOR_TYPES = ['numeric', 'alphanumeric'] as const;

export type CnpjValidatorType = (typeof CNPJ_VALIDATOR_TYPES)[number];

export function flagParam(
  searchParams: URLSearchParams,
  name: string,
  defaultValue = false,
): boolean {
  const value = searchParams.get(name);

  return value === null ? defaultValue : value === 'true';
}

export function enumParam<T extends string>(
  searchParams: URLSearchParams,
  name: string,
  allowed: readonly T[],
  defaultValue: T,
): null | T {
  const value = searchParams.get(name);

  if (value === null) {
    return defaultValue;
  }

  return (allowed as readonly string[]).includes(value) ? (value as T) : null;
}
