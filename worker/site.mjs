export function companyHome(domain) {
  if(typeof domain!=="string" || domain.length>253 ||
     !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain) ||
     /\.(local|internal|localhost|test|invalid)$/i.test(domain)) return null;
  return "https://"+domain.toLowerCase()+"/";
}

export function retrieved(candidate,home) {
  const metadata=candidate?.urlContextMetadata?.urlMetadata;
  if(!Array.isArray(metadata))return false;
  return metadata.some(item=>{
    try {
      const url=new URL(item.retrievedUrl);
      return item.urlRetrievalStatus==="URL_RETRIEVAL_STATUS_SUCCESS" &&
        url.protocol==="https:" && url.hostname.replace(/^www\./,"")===new URL(home).hostname.replace(/^www\./,"");
    } catch { return false; }
  });
}
