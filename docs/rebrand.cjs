/* The site's display name changed from Lx050 to Maniforld (2026-12). Reading-room files are compared byte for
   byte with the commits they were reviewed at; this maps the renamed display strings back so those comparisons
   still prove nothing else changed. GitHub addresses (github.com/Lx050) were never renamed. */
'use strict';
const MAP=[['GitHub · Maniforld','GitHub · Lx050'],['· Maniforld 公开项目','· Lx050 公开项目']];
module.exports=function unbrand(x){
  const isBuf=Buffer.isBuffer(x);let s=isBuf?x.toString('utf8'):String(x);
  for(const [now,was] of MAP)s=s.split(now).join(was);
  return isBuf?Buffer.from(s,'utf8'):s;
};
