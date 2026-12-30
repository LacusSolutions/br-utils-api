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
  const hidden = flagParam(searchParams, 'hidden');

  const readHidden = (name: string, fallback: string): string => {
    const value = searchParams.get(name);

    if (value === null) {
      return fallback;
    }

    return defaults.useTruthyHiddenFallback && !value ? fallback : value;
  };

  // br-utils 3 validates hidden bounds even when hidden is false, so unused
  // malformed values must fall back to defaults to keep formatting successful.
  const parseHidden = (name: string, fallback: string): number =>
    hidden ? parseInt(readHidden(name, fallback)) : parseInt(fallback);

  return {
    dashKey: searchParams.get('dash_key') ?? '-',
    dotKey: searchParams.get('dot_key') ?? '.',
    encode: flagParam(searchParams, 'encode'),
    escape: flagParam(searchParams, 'escape'),
    hidden,
    hiddenEnd: parseHidden('hidden_end', defaults.hiddenEndDefault),
    hiddenKey: searchParams.get('hidden_key') ?? '*',
    hiddenStart: parseHidden('hidden_start', defaults.hiddenStartDefault),
    slashKey: searchParams.get('slash_key') ?? '/',
  };
}
