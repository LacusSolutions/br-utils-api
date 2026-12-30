import { handleCnpjFormat } from '../../../_shared/handlers/cnpj.js';

export function GET(request: Request): Promise<Response> {
  return handleCnpjFormat(request, {
    numericOnly: true,
    useTruthyHiddenFallback: true,
  });
}
