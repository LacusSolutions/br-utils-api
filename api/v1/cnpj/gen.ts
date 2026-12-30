import { cnpjUtils } from 'br-utils';

import { auth, middlewareChain } from '../middlewares.js';
import { CNPJ_GENERATOR_TYPES, enumParam, flagParam } from '../query-params.js';

export async function GET(request: Request): Promise<Response> {
  try {
    await middlewareChain(request, auth());

    const { searchParams } = new URL(request.url);
    const format = flagParam(searchParams, 'format');
    const type = enumParam(searchParams, 'type', CNPJ_GENERATOR_TYPES, 'numeric');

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
      prefix,
      format,
      type,
    });

    return Response.json({ result }, { status: 200 });
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    return Response.json({ error: 'Unable to generate CNPJ.' }, { status: 500 });
  }
}
