import {
  CpfFormatterException,
  CpfFormatterTypeError,
  CpfGeneratorOptionPrefixInvalidException,
  cpfUtils,
} from 'br-utils';

import { cachedResponse } from '../cache.js';
import { parseFormatParams } from '../format-params.js';
import { auth, middlewareChain } from '../middlewares.js';
import { flagParam } from '../query-params.js';

export async function handleCpfFormat(request: Request): Promise<Response> {
  try {
    await middlewareChain(request, auth());

    return await cachedResponse(request, () => {
      const { pathname, searchParams } = new URL(request.url);
      const rawCpfValue = pathname.split('/').at(-1) as string;
      const cpfValue = decodeURIComponent(rawCpfValue);
      const { dashKey, dotKey, encode, escape, hidden, hiddenEnd, hiddenKey, hiddenStart } =
        parseFormatParams(searchParams, {
          hiddenEndDefault: '10',
          hiddenStartDefault: '3',
        });
      const result = cpfUtils.format(cpfValue, {
        dashKey,
        dotKey,
        encode,
        escape,
        hidden,
        hiddenEnd,
        hiddenKey,
        hiddenStart,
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

    if (error instanceof CpfFormatterException || error instanceof CpfFormatterTypeError) {
      return Response.json({ error: error.message }, { status: 422 });
    }

    return Response.json({ error: 'Unable to format CPF.' }, { status: 500 });
  }
}

export async function handleCpfGenerate(request: Request): Promise<Response> {
  try {
    await middlewareChain(request, auth());

    const { searchParams } = new URL(request.url);
    const prefix = searchParams.get('prefix') || undefined;
    const format = flagParam(searchParams, 'format');
    const result = cpfUtils.generate({
      format,
      prefix,
    });

    return Response.json({ result }, { status: 200 });
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    if (error instanceof CpfGeneratorOptionPrefixInvalidException) {
      return Response.json({ error: error.message }, { status: 422 });
    }

    return Response.json({ error: 'Unable to generate CPF.' }, { status: 500 });
  }
}

export async function handleCpfValidate(request: Request): Promise<Response> {
  try {
    await middlewareChain(request, auth());

    return await cachedResponse(request, () => {
      const { pathname } = new URL(request.url);
      const rawCpfValue = pathname.split('/').at(-1) as string;
      const cpfValue = decodeURIComponent(rawCpfValue);
      const result = cpfUtils.isValid(cpfValue);

      return Response.json({ result }, { status: 200 });
    });
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    return Response.json({ error: 'Unable to validate CPF.' }, { status: 500 });
  }
}
