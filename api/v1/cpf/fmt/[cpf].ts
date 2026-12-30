import { CpfFormatterException, CpfFormatterTypeError, cpfUtils } from 'br-utils';

import { auth, middlewareChain } from '../../middlewares.js';
import { flagParam } from '../../query-params.js';

export async function GET(request: Request): Promise<Response> {
  try {
    await middlewareChain(request, auth());

    const { pathname, searchParams } = new URL(request.url);
    const rawCpfValue = pathname.split('/').at(-1) as string;
    const cpfValue = decodeURIComponent(rawCpfValue);
    const dotKey = searchParams.get('dot_key') ?? '.';
    const dashKey = searchParams.get('dash_key') ?? '-';
    const encode = flagParam(searchParams, 'encode');
    const escape = flagParam(searchParams, 'escape');
    const hidden = flagParam(searchParams, 'hidden');
    const hiddenKey = searchParams.get('hidden_key') ?? '*';
    const hiddenStart = searchParams.get('hidden_start') ?? '3';
    const hiddenEnd = searchParams.get('hidden_end') ?? '10';
    const result = cpfUtils.format(cpfValue, {
      dotKey,
      dashKey,
      encode,
      escape,
      hidden,
      hiddenKey,
      hiddenStart: parseInt(hiddenStart),
      hiddenEnd: parseInt(hiddenEnd),
      onFail(_value, error) {
        throw error;
      },
    });

    return Response.json({ result }, { status: 200 });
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
