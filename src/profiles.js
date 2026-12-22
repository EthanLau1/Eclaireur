'use strict';
(function(){
function createProfiles(engine){
 const input=typeof module!=='undefined'&&module.exports?require('./input-analysis.js'):globalThis.EclaireurInput;
 const catalog=[];
 function getCase(){return undefined;}
 return {catalog,getCase,analyze:(...args)=>input.analyze(engine,...args),fmt:engine.fmt};
}
if(typeof module!=='undefined'&&module.exports)module.exports=createProfiles;
else globalThis.EclaireurProfiles=createProfiles(globalThis.EclaireurEngine);
})();
