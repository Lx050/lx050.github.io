/* island.html as one text, with assets/island-main.js put back inline where its <script src> tag stands.
   The main script moved out of the page so browsers can cache it; checks that search or execute the page
   source read it through this, and see the same text as when the script was inline. */
'use strict';
const fs=require('fs'),path=require('path');
module.exports=function islandSource(root=path.resolve(__dirname,'..')){
  const html=fs.readFileSync(path.join(root,'island.html'),'utf8'),tag=/<script src="assets\/island-main\.js(?:\?v=[0-9a-f]+)?"><\/script>/;
  if(!tag.test(html))throw Error('island.html no longer loads assets/island-main.js');
  return html.replace(tag,()=>'<script>'+fs.readFileSync(path.join(root,'assets/island-main.js'),'utf8')+'</script>');
};
