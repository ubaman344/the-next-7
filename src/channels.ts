export function channels(text:string) {
  const parts=text.trim().replace(/\r\n/g,"\n").split(/^\s*(?:\*\*)?(?:email|linkedin):(?:\*\*)?[ \t]*$/gim);
  if(parts.length!==3 || parts[0].trim() || !/^\*{0,2}email:/i.test(text.trim()) ||
     !/^\s*(?:\*\*)?linkedin:/im.test(text) || !parts[1].trim() || !parts[2].trim())return null;
  return {email:parts[1].trim(),linkedin:parts[2].trim()};
}
