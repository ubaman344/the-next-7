import test from "node:test";
import assert from "node:assert/strict";
import {ycSource,retrieved} from "../worker/site.mjs";
test("reject arbitrary paths and retrieval of another YC profile",()=>{
  for(const slug of ["../other","example?url=x","",null])assert.equal(ycSource(slug),null);
  const source=ycSource("acme-2");
  const result={urlContextMetadata:{urlMetadata:[{retrievedUrl:source+"/",urlRetrievalStatus:"URL_RETRIEVAL_STATUS_SUCCESS"}]}};
  assert.ok(retrieved(result,source));
  assert.equal(retrieved(result,ycSource("other")),false);
});
