/**
 * Configuração da pré-lista de e-mails do Aurora.
 *
 * A pré-lista guarda o e-mail do visitante + o consentimento ("licença") que
 * ele autoriza, para quando existir um serviço de newsletter dedicado
 * (RSS automatizado + provedor de envio). O registro de consentimento leva:
 * e-mail, texto exato autorizado, versão do texto, data/hora (ISO) e origem.
 *
 * LIGAÇÃO DO SERVIÇO DE CAPTAÇÃO:
 * preencha `endpoint` (URL que recebe o POST JSON) e, se o serviço exigir,
 * `chave`. Enquanto `endpoint` estiver vazio, o formulário de /assine mostra
 * o estado honesto "captação em breve" e não envia nada — nenhum e-mail é
 * perdido em silêncio.
 *
 * Serviços gratuitos que aceitam POST JSON funcionam aqui (ex.: Web3Forms,
 * Formspree). Ajuste o payload/headers no script de src/pages/assine.astro
 * conforme o serviço escolhido.
 */
export const PRELISTA = {
  endpoint: '',
  chave: '',
  consentimento_versao: '1.0',
  consentimento_texto:
    'Autorizo o Aurora Coletivo a guardar o meu e-mail e a enviar-me comunicações sobre o projeto. Posso revogar este consentimento a qualquer momento.',
};