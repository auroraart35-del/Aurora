/**
 * Configuração da pré-lista de e-mails do Aurora.
 *
 * Os TEXTOS da seção (título, introdução, placeholder do e-mail, consentimento
 * e botão) vivem em prelista.json — editados no Pages CMS (coleção `prelista`).
 *
 * A pré-lista guarda o e-mail do visitante + o consentimento ("licença") que
 * ele autoriza, para quando existir um serviço de newsletter dedicado
 * (RSS automatizado + provedor de envio). O registro de consentimento leva:
 * e-mail, texto exato autorizado, versão do texto, data/hora (ISO) e origem.
 *
 * LIGAÇÃO DO SERVIÇO DE CAPTAÇÃO (config técnica, fica aqui fora do CMS):
 * preencha `endpoint` (URL que recebe o POST JSON) e, se o serviço exigir,
 * `chave`. Enquanto `endpoint` estiver vazio, o formulário de /assine mostra
 * o estado honesto "captação em breve" e não envia nada — nenhum e-mail é
 * perdido em silêncio.
 *
 * Serviços gratuitos que aceitam POST JSON funcionam aqui (ex.: Web3Forms,
 * Formspree). Ajuste o payload/headers no script de src/pages/assine.astro
 * conforme o serviço escolhido.
 */
import conteudo from './prelista.json';

export const PRELISTA = {
  ...conteudo, // titulo, intro, placeholder, consentimento_texto, consentimento_versao, botao (CMS)
  endpoint: '', // URL que recebe o POST JSON — preencha para ligar a captação
  chave: '', // chave do serviço, se exigir
};