import { cpfUtils } from 'br-utils';

import { auth, middlewareChain } from '../middlewares.js';
import { flagParam } from '../query-params.js';

export async function GET(request: Request): Promise<Response> {
  try {
    await middlewareChain(request, auth());

    const { searchParams } = new URL(request.url);
    const prefix = searchParams.get('prefix') || undefined;
    const format = flagParam(searchParams, 'format');
    const result = cpfUtils.generate({
      prefix,
      format,
    });

    return Response.json({ result }, { status: 200 });
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }

    return Response.json({ error: 'Unable to generate CPF.' }, { status: 500 });
  }
}
