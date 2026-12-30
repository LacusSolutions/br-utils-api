import { handleCpfValidate } from '../../../_shared/handlers/cpf.js';

export async function GET(request: Request): Promise<Response> {
  return handleCpfValidate(request);
}
