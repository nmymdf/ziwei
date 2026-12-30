if(!Object.fromEntries)Object.fromEntries=function(it){var o={};for(var e of it)o[e[0]]=e[1];return o};
if(!String.prototype.matchAll)String.prototype.matchAll=function(re){var r=new RegExp(re.source,re.flags),a=[],m;while((m=r.exec(this))){a.push(m);if(m[0]==="")r.lastIndex++}return a};
if(!Array.prototype.flat)Array.prototype.flat=function(d){d=d===undefined?1:d;return this.reduce(function(a,x){return a.concat(Array.isArray(x)&&d>0?x.flat(d-1):[x])},[])};
if(!Array.prototype.flatMap)Array.prototype.flatMap=function(f){return this.map(f).flat()};
if(!Array.prototype.at)Array.prototype.at=function(i){return this[i<0?this.length+i:i]};
