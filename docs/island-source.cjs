/* island.html as one text, with its main script (assets/island/island-main.js) and its list of places
   (assets/island/links.js) put back inline where their <script src> tags stand. Checks that search or
   execute the page source read it through this, and see the text as it was when both were inline. */
'use strict';
const fs=require('fs'),path=require('path');
const INLINED=['island-main','links'];
module.exports=function islandSource(root=path.resolve(__dirname,'..')){
  let html=fs.readFileSync(path.join(root,'island.html'),'utf8');
  for(const name of INLINED){
    const tag=new RegExp('<script src="assets/island/'+name+'\\.js(?:\\?v=[0-9a-f]+)?"></script>');
    if(!tag.test(html))throw Error('island.html no longer loads assets/island/'+name+'.js');
    html=html.replace(tag,()=>'<script>'+fs.readFileSync(path.join(root,'assets/island/'+name+'.js'),'utf8')+'</script>');
  }
  return html;
};
