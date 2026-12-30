import { handleCnpjValidate } from '../../../_shared/handlers/cnpj.js';

export async function GET(request: Request): Promise<Response> {
  return handleCnpjValidate(request, {
    defaultType: 'alphanumeric',
  });
}
