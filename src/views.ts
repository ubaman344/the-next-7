export type Filters={query:string;stage:string;channel:string;outcome:string;windowName:string;sort:string;missing:boolean};
export type Views={items:{name:string;filters:Filters}[];preferred:string};
export const viewKey="tn7:outreach-views:v1";
export function readViews():Views {
  try{
    const value=JSON.parse(localStorage.getItem(viewKey)||"null");
    if(Array.isArray(value?.items) && value.items.every((v:Views["items"][number])=>
      typeof v?.name==="string" && typeof v.filters?.missing==="boolean" &&
      ["query","stage","channel","outcome","windowName","sort"].every(k=>typeof v.filters[k as keyof Filters]==="string")))return value;
  }catch{ /* Browser storage may be disabled. */ }
  return {items:[],preferred:""};
}
export function putView(state:Views,name:string,filters:Filters,original=""):Views{
  name=name.trim();
  if(!name || name.length>48)throw Error("Use a view name of 1–48 characters.");
  if(state.items.some(v=>v.name!==original && v.name.toLowerCase()===name.toLowerCase()))throw Error("That view name is already used.");
  return {items:[...state.items.filter(v=>v.name!==original),{name,filters}],
    preferred:original && state.preferred===original?name:state.preferred};
}
export function removeView(state:Views,name:string):Views{
  return {items:state.items.filter(v=>v.name!==name),preferred:name===state.preferred?"":state.preferred};
}
