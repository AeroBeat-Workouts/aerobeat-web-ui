// @ts-check
/**
 * Read-only third-party notices supplied in display order by the consumer.
 * The host owns completeness, exact legal copy, source destinations and routes.
 * No licence/body/URL is inferred, fetched or bundled by this presenter.
 *
 * @typedef {Readonly<{
 * id:string,name:string,license:string,copyright:string|null,body:string,sourceUrl:string|null
 * }>} InfoNotice
 * @typedef {Readonly<{title?:string,notices:ReadonlyArray<InfoNotice>}>} InfoModel
 * @typedef {Readonly<{
 * back?:(part:object,input:unknown)=>void,
 * openSource?:(noticeId:string,sourceUrl:string,part:object,input:unknown)=>void
 * }>} InfoActions
 *
 * Title defaults to Info. Nullable copyright/sourceUrl omit only that field.
 * Full supplied text, including URL text without an openSource callback, remains
 * readable through the native scroll region and paging arrows at profile floors.
 * Back is shown only when supplied; persistent host chrome remains external.
 * openSource is a synchronous intent, never a navigation/fetch performed here.
 * Hosts must decide URL policy and the actual link action. Updates request no
 * actions; remove is idempotent and disables stale controls/releases scrolling.
 */
export {};
