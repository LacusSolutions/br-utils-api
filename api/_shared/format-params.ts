import { flagParam } from './query-params.js';

export interface FormatParamsDefaults {
  hiddenEndDefault: string;
  hiddenStartDefault: string;
  useTruthyHiddenFallback?: boolean;
}

export interface FormatParams {
  dashKey: string;
  dotKey: string;
  encode: boolean;
  escape: boolean;
  hidden: boolean;
  hiddenEnd: number;
  hiddenKey: string;
  hiddenStart: number;
  slashKey: string;
}

export function parseFormatParams(
  searchParams: URLSearchParams,
  defaults: FormatParamsDefaults,
): FormatParams {
  const readHidden = (name: string, fallback: string): string => {
    const value = searchParams.get(name);

    if (value === null) {
      return fallback;
    }

    return defaults.useTruthyHiddenFallback && !value ? fallback : value;
  };

  return {
    dashKey: searchParams.get('dash_key') ?? '-',
    dotKey: searchParams.get('dot_key') ?? '.',
    encode: flagParam(searchParams, 'encode'),
    escape: flagParam(searchParams, 'escape'),
    hidden: flagParam(searchParams, 'hidden'),
    hiddenEnd: parseInt(readHidden('hidden_end', defaults.hiddenEndDefault)),
    hiddenKey: searchParams.get('hidden_key') ?? '*',
    hiddenStart: parseInt(readHidden('hidden_start', defaults.hiddenStartDefault)),
    slashKey: searchParams.get('slash_key') ?? '/',
  };
}
