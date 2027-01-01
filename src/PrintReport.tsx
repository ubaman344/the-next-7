import { useState } from "react";

export function PrintReport({title, text}: {title:string; text:string}) {
  const [blocked,setBlocked] = useState(false);
  function print(){
    const tab = window.open("","_blank");
    setBlocked(!tab);
    if(!tab) return;
    tab.opener = null;
    const doc = tab.document;
    doc.title = title + " | The Next 7";
    const css = doc.createElement("style");
    css.textContent = `
      @page {size:A4; margin:19mm 18mm}
      body{max-width:174mm;margin:2rem auto;color:#10291f;font:11pt/1.55 Arial,sans-serif;overflow-wrap:anywhere}
      header{border-bottom:2px solid #004b35;padding-bottom:12px;display:flex;justify-content:space-between;color:#004b35}
      h1{font:32pt/1.1 Georgia,serif;color:#003e1f;margin:24px 0}
      p{white-space:pre-wrap;orphans:3;widows:3}
      footer{margin-top:2rem;border-top:1px solid #80cea3;padding-top:10px;color:#235c36}
      @media print{body{margin:0}button{display:none}}
    `;
    doc.head.append(css);
    function line(tag:string,value:string){
      const element=doc.createElement(tag);
      element.textContent=value;
      doc.body.append(element);
      return element;
    }
    line("header","THE NEXT 7     /     "+new Date().toLocaleDateString("en-GB",{dateStyle:"long"}));
    line("h1",title);
    for(const paragraph of text.trim().split(/\n\s*\n/)) line("p",paragraph);
    line("footer","Prepared by Aman · The Next 7");
    line("button","Print / Save as PDF").onclick=()=>tab!.print();
    tab.focus();
    tab.print();
  }
  return <>
    <button type="button" disabled={!text.trim()} onClick={print}>Print / Save as PDF</button>
    {blocked && <p>Allow a new tab to open for the print preview.</p>}
  </>;
}
