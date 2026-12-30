import { handleCnpjValidate } from '../../../_shared/handlers/cnpj.js';

export function GET(request: Request): Promise<Response> {
  return handleCnpjValidate(request, {
    defaultType: 'alphanumeric',
  });
}
