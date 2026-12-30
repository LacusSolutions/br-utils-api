import { handleCnpjGenerate } from '../../_shared/handlers/cnpj.js';

export async function GET(request: Request): Promise<Response> {
  return handleCnpjGenerate(request, {
    defaultType: 'alphanumeric',
  });
}
