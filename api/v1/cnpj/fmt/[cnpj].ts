import { cnpjUtils } from 'br-utils';

import { auth, middlewareChain } from '../../middlewares.js';
import { flagParam } from '../../query-params.js';

export async function GET(request: Request): Promise<Response> {
  try {
    await middlewareChain(request, auth());

    const { pathname, searchParams } = new URL(request.url);
    const rawCnpjValue = pathname.split('/').at(-1) as string;
    const cnpjValue = decodeURIComponent(rawCnpjValue).replace(/\D/g, '');
    const dotKey = searchParams.get('dot_key') ?? '.';
    const slashKey = searchParams.get('slash_key') ?? '/';
    const dashKey = searchParams.get('dash_key') ?? '-';
    const encode = flagParam(searchParams, 'encode');
    const escape = flagParam(searchParams, 'escape');
    const hidden = flagParam(searchParams, 'hidden');
    const hiddenKey = searchParams.get('hidden_key') ?? '*';
    const hiddenStart = searchParams.get('hidden_start') || '5';
    const hiddenEnd = searchParams.get('hidden_end') || '13';
    const result = cnpjUtils.format(cnpjValue, {
      dotKey,
      slashKey,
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

    return Response.json({ error: 'Unable to format CNPJ.' }, { status: 500 });
  }
}
