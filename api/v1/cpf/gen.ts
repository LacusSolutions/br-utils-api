import { handleCpfGenerate } from '../../_shared/handlers/cpf.js';

export function GET(request: Request): Promise<Response> {
  return handleCpfGenerate(request);
}
