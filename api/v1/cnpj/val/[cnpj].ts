import { cnpjUtils } from 'br-utils';

import { auth, middlewareChain } from '../../middlewares.js';
import { CNPJ_VALIDATOR_TYPES, enumParam, flagParam } from '../../query-params.js';

export async function GET(request: Request): Promise<Response> {
  try {
    await middlewareChain(request, auth());

    const { pathname, searchParams } = new URL(request.url);
    const rawCnpjValue = pathname.split('/').at(-1) as string;
    const cnpjValue = decodeURIComponent(rawCnpjValue);
    const type = enumParam(searchParams, 'type', CNPJ_VALIDATOR_TYPES, 'numeric');

    if (type === null) {
      return Response.json(
        {
          error: `Invalid type option. Expected one of: ${CNPJ_VALIDATOR_TYPES.join(', ')}.`,
        },
        { status: 422 },
      );
    }

    const caseSensitive = flagParam(searchParams, 'case_sensitive', true);
    const result = cnpjUtils.isValid(cnpjValue, { type, caseSensitive });

    return Response.json({ result }, { status: 200 });
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    return Response.json({ error: 'Unable to validate CNPJ.' }, { status: 500 });
  }
}
