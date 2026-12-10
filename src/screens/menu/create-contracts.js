// @ts-check
/**
 * Approved minimal current/new builder. Host capabilities gate all real features.
 * @typedef {Readonly<{label:string|null,enabled:boolean|null}>} CreateControl
 * @typedef {Readonly<{id:string,label:string|null,enabled:boolean|null}>} CreateProviderOption
 * @typedef {Readonly<{
 * providerId:string,id:string,title:string|null,subtitle:string|null,providerLabel:string|null,
 * selected:boolean|null,action:CreateControl
 * }>} CreateCatalogSong
 * @typedef {Readonly<{
 * providerId:string,id:string,title:string|null,subtitle:string|null,providerLabel:string|null,
 * upEnabled:boolean|null,downEnabled:boolean|null,removeEnabled:boolean|null
 * }>} CreatePlaylistSong
 * @typedef {Readonly<{
 * title:string|null,subtitle:string|null,capable:boolean|null,enabled:boolean|null,
 * query:string|null,queryControl:CreateControl,typing:boolean|null,
 * providerTitle:string|null,providerId:string|null,providers:ReadonlyArray<CreateProviderOption>,
 * resultsTitle:string|null,resultsMessage:string|null,
 * resultsStatus:import('./search-contracts.js').SearchStatus,results:ReadonlyArray<CreateCatalogSong>,
 * playlist:Readonly<{id:string|null,name:string|null,summary:string|null,message:string|null,
 * songs:ReadonlyArray<CreatePlaylistSong>,rename:CreateControl|null,save:CreateControl|null}>
 * }>} CreateModel
 * @typedef {Readonly<{
 * requestQuery?:(value:string|null,part:object,input:unknown)=>(()=>void)|void,
 * selectProvider?:(providerOptionId:string,part:object,input:unknown)=>void,
 * selectCatalogSong?:(providerId:string,songId:string,part:object,input:unknown)=>void,
 * moveSong?:(providerId:string,songId:string,index:number,delta:-1|1,part:object,input:unknown)=>void,
 * removeSong?:(providerId:string,songId:string,index:number,part:object,input:unknown)=>void,
 * requestName?:(value:string|null,part:object,input:unknown)=>(()=>void)|void,
 * savePlaylist?:(part:object,input:unknown)=>void
 * }>} CreateActions
 *
 * Minimal builder proposal: controlled query/Provider filter, catalog results,
 * current mixed-provider playlist and up/down/remove; optional existing rename/save.
 * No built-in providers, fixtures, default title, count/duration/status or search.
 * providerId+id identify the real provider/map; index disambiguates an occurrence
 * in the CURRENT supplied playlist, not a new synthetic entry/request token.
 * Catalog action label/selected state and intent are host-supplied; the host decides
 * Add/Remove, never the presenter. Host closures bind the current playlist/draft;
 * null playlist ID does not invent a saved identity or prevent a real new draft.
 * Every capability is explicit: capable/enabled plus relevant control/row enabled
 * and named callback must allow the request. The host hides/disables navigation
 * when actual Create capability is absent. SDK never manufactures capability.
 * Host owns queries/results/provider mapping/mixing/policy/auth/playlist mutation,
 * name entry/persistence/route/chrome/async outcomes. Requests run synchronously
 * with actual native part/input; no optimistic query/add/reorder/remove/save.
 * Existing host text entry returns idempotent cleanup, owned by screen lifecycle,
 * not ordinary compatible/body replacement. No keyboard/service is constructed.
 * Selected/enabled/callback facts do not change native target presence. Full copy,
 * live profile floors/native scrolling and staged reveal/rollback apply.
 * Upload/DMCA/share/play/new route or service are not in this bounded proposal.
 */
export {};
