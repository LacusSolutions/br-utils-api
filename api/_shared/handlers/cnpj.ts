import {
  CnpjFormatterException,
  CnpjFormatterTypeError,
  CnpjGeneratorOptionPrefixInvalidException,
  cnpjUtils,
} from 'br-utils';

import { cachedResponse } from '../cache.js';
import { parseFormatParams } from '../format-params.js';
import { auth, middlewareChain } from '../middlewares.js';
import {
  CNPJ_GENERATOR_TYPES,
  CNPJ_VALIDATOR_TYPES,
  type CnpjGeneratorType,
  type CnpjValidatorType,
  enumParam,
  flagParam,
} from '../query-params.js';

export interface CnpjFormatHandlerOptions {
  numericOnly: boolean;
  useTruthyHiddenFallback?: boolean;
}

export interface CnpjGenerateHandlerOptions {
  defaultType: CnpjGeneratorType;
}

export interface CnpjValidateHandlerOptions {
  defaultType: CnpjValidatorType;
}

export async function handleCnpjFormat(
  request: Request,
  options: CnpjFormatHandlerOptions,
): Promise<Response> {
  try {
    await middlewareChain(request, auth());

    return await cachedResponse(request, () => {
      const { pathname, searchParams } = new URL(request.url);
      const rawCnpjValue = pathname.split('/').at(-1) as string;
      const decodedCnpjValue = decodeURIComponent(rawCnpjValue);
      const cnpjValue = options.numericOnly
        ? decodedCnpjValue.replace(/\D/g, '')
        : decodedCnpjValue;
      const {
        dashKey,
        dotKey,
        encode,
        escape,
        hidden,
        hiddenEnd,
        hiddenKey,
        hiddenStart,
        slashKey,
      } = parseFormatParams(searchParams, {
        hiddenEndDefault: '13',
        hiddenStartDefault: '5',
        useTruthyHiddenFallback: options.useTruthyHiddenFallback,
      });
      const result = cnpjUtils.format(cnpjValue, {
        dashKey,
        dotKey,
        encode,
        escape,
        hidden,
        hiddenEnd,
        hiddenKey,
        hiddenStart,
        slashKey,
        onFail(_value, error) {
          throw error;
        },
      });

      return Response.json({ result }, { status: 200 });
    });
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    if (
      !options.numericOnly
      && (error instanceof CnpjFormatterException || error instanceof CnpjFormatterTypeError)
    ) {
      return Response.json({ error: error.message }, { status: 422 });
    }

    return Response.json({ error: 'Unable to format CNPJ.' }, { status: 500 });
  }
}

export async function handleCnpjGenerate(
  request: Request,
  options: CnpjGenerateHandlerOptions,
): Promise<Response> {
  try {
    await middlewareChain(request, auth());

    const { searchParams } = new URL(request.url);
    const format = flagParam(searchParams, 'format');
    const type = enumParam(searchParams, 'type', CNPJ_GENERATOR_TYPES, options.defaultType);

    if (type === null) {
      return Response.json(
        {
          error: `Invalid type option. Expected one of: ${CNPJ_GENERATOR_TYPES.join(', ')}.`,
        },
        { status: 422 },
      );
    }

    const rawPrefix = searchParams.get('prefix') || '';
    const prefix = (type === 'numeric' ? rawPrefix.replace(/\D/g, '') : rawPrefix) || undefined;
    const result = cnpjUtils.generate({
      format,
      prefix,
      type,
    });

    return Response.json({ result }, { status: 200 });
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    if (error instanceof CnpjGeneratorOptionPrefixInvalidException) {
      return Response.json({ error: error.message }, { status: 422 });
    }

    return Response.json({ error: 'Unable to generate CNPJ.' }, { status: 500 });
  }
}

export async function handleCnpjValidate(
  request: Request,
  options: CnpjValidateHandlerOptions,
): Promise<Response> {
  try {
    await middlewareChain(request, auth());

    return await cachedResponse(request, () => {
      const { pathname, searchParams } = new URL(request.url);
      const rawCnpjValue = pathname.split('/').at(-1) as string;
      const cnpjValue = decodeURIComponent(rawCnpjValue);
      const type = enumParam(searchParams, 'type', CNPJ_VALIDATOR_TYPES, options.defaultType);

      if (type === null) {
        return Response.json(
          {
            error: `Invalid type option. Expected one of: ${CNPJ_VALIDATOR_TYPES.join(', ')}.`,
          },
          { status: 422 },
        );
      }

      const caseSensitive = flagParam(searchParams, 'case_sensitive', true);
      const result = cnpjUtils.isValid(cnpjValue, { caseSensitive, type });

      return Response.json({ result }, { status: 200 });
    });
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    return Response.json({ error: 'Unable to validate CNPJ.' }, { status: 500 });
  }
}
