// Inventory beta: fixed four-column layout, independently matched sprites.
// 8x8 RGB descriptors extracted from supplied inventory screenshots, not whole images.
(function(root){"use strict";
const templates=Object.fromEntries(Object.entries({"medals":"48a47a99598598788857958a28b18bf949aa988e7265438b28b18bb6558e9aec5417a38b38b28b468857b6455628b38b39b38afd2ec2fd367529b39b39bba3fc4fc4e93b8129b49b39cba3fb3fb4e93b9139c49c4aca94e82f93c728623ac4ac","UR":"e83e83e83e83d94d94e83e83e83e83eb7fc8eb5fc4d73e83e83e83fd7fc6fc5eb4d83e83e93eb5fc6fc4fb4fb2e93e93e94fc4fc5fb3fb2fb1a61e93eb5fc4fb3fb2fa1fa1fa1c84c83d93fb1fb1fa1d92f90b73fa3da4fa1e91fa1a62b72e94","SSR":"94d94d94d94da6da6d94d94d94d94dc9debed9deaf84c94da4d94debfeaffafe8e94c94da4dc8ef9ff8ef8ff7ed7ea4da5de8ef8ee6ee6ee6ec3ca4dc7df8fe6ee5ee5ee5ee5ea5ca4bd4ee6ee5ee5ee5ee5e94bc5dc7de6ee4ee6e93ac3cb5c","SR":"18b18b18b18b39b39b18b18b18b18b7cd8ee5cd5ff17a18b18b18b8ff6ff6ff5df18a18b28b5cd6ef5ff4ff2ef3cd28b29b3ef5ef2ef2ef1ef17c29b3bd1ef2ef1ef1ef0df1df49b27b2ae1ef1ef0df2be0cf38a3ac4bd1ef1be1df26917c39b","ew":"e83d83cb7fe7db5d95c95e83e83c74853b83a73d83fe9b73e83c84a75edca85e72ec7c73e93ca6c95975b94d94d94e94e93866422da5a85db4c62e93d84765432753a63ed6c73e93c94543754b73eb4eb4c83e94ca4c94963c83da3dc7ca3c94","aw":"e83e83c74b84d96e83e83e83e83b74a61b71d93db5d83e83e83c96c82eb4c94ec4c84e83e83ec7eb4c93b73b73eb4e84c84d95b73eb4c72d82eb4c74da6d94941951d92db6da3c73c84da3d93b61ea3ea4c61e94ea4d93c61c41d82ea4a41fa3","gearMythicBP":"e44e44e44e44e44e44e44e44e44d44b45fbbe9ad77c55e44e54c88fddc88eddfdce87e54e55c55d88eede98c76e54e55e55d77a44a44e98c76c33e55e55fdcf77f76fedd98b34e55d55e76e87d54e87c43d55e55d44e32e87fa9fbad32e65e65","gearCeramic":"e83e83e83e83e83e83e83e83e83e83d83ed8fe9ea6e83e83e83e83eb2fe3fe5febec6e83e93e93ec1764995fe7eb3e93e93ea2ed1764dc4ed7b72e93e93fb1ca2fd1fd1d83a73e93e94896fb1ec3fd3c71e94e94ea4322565ba5c83952ea4fa3","gearBP":"e83e83d73c73c73d84e84e83e83d84ca9edcedbedaec8b63e83b85edcba8eecedbecad83e93d84cb9eecec9964eb7e93e93ca8ca8a86db8a97ea6e93e93ecab85c95edbca7b74e93e94c97db9b86b96a73b73f94d84a63d95ec9edbe93e94ea3","mat3":"94d94d94d94d94d94d94d94d94d94d94ac52ea494d94d94d94d94dd72c61b41c74a5994da4dc73e91d82eb4c52d6294ca5dd71fd2eb1fe3c62c62a5da4bc71fb1fd1fd2ec3ea4a5da5be92d81fb1fd2ec3965b5db5d947c73c71eb2dc5c5dc5e","mat2":"18b18b18b18b18b18b18b18b18b18b18b18b18b18b18b18b18b18b18b28b6ae49c18b18b29b28b49c7be7be7ae47b28b29b9cd8ce9ce8be45b46c29b29ceeeeff58c55b55b28a29c39cccdeee77c65a39b3ac2ac3ac39b78956939b3ac3ac3ac","mat1":"1961961961961961961961961a61a61a61963a72961a61a61a61a68cbdefdef8ba1a61a61a61a6ceeceecde8aa1a61a61a61a7acdacdacd9ac5a91a62a79bbbcdabdabdace69a2a72b7abdabd9ac9ac9ac5792b72b799c99c89c89c99b2962b7","mat0":"777777777777777778777777878878878777889778878878888888888667899aba778888888888888788eeeccb777888989989677999eedaaa777989999777888eedbbbeed667999888899ddcaaa66666666699a999cccaa9777aaaa9aaaaaaa","gearOre":"1961961961961961961961961a61a61a62981771a61a61a61a61a61a68de37c1a61a61a61a61a6288dff49e2871a61a61a71a759eeff8be48c1a61a62a72889efcefdef59e2972a72a736d6be39d5be6be7ac2b72b78ac8bc6ac5ad4ad49c2b7","gearGold":"ccdccdccdbbbbbcccdccdccdccdccdba4fe2fe2a96cccccdccd996fc1f80e91fe1987ccdccdeb2fb1fc1fd1fd1d95ccdcccfb1fc1fc1fd1fc1ea3ccdcccfb1fb1fc1fd1fd1e82ccdccdea2fc1fd1fe2fd1b51ccdccd864fb1fd2fc1d91766ccd"}).map(([k,v])=>[k,Array.from(v,x=>parseInt(x,16))]));
const materials=["mat0","mat1","mat2","mat3"];
function parse(raw){
 const s=String(raw??"").trim().replace(/[\u00a0\u202f ]/g,"").toUpperCase();
 const m=s.match(/^(\d+)(?:[.,](\d{1,3}))?([KMG])$/);
 if(m){const unit={K:1000,M:1e6,G:1e9}[m[3]],step=unit/10**(m[2]?.length||0),v=Number(m[1])*unit+Number(m[2]||0)*step,min=Math.max(0,Math.ceil(v-step/2)),max=v+step-1;
 return Number.isSafeInteger(min)&&Number.isSafeInteger(max)&&max<=1e12?{min,max,raw:s,approx:true}:null}
 if(!/^\d+$/.test(s)&&!/^\d{1,3}(?:,\d{3})+$/.test(s)&&!/^\d{1,3}(?:\.\d{3})+$/.test(s))return null;
 const n=Number(s.replace(/[,.]/g,""));return Number.isSafeInteger(n)&&n<=1e12?{min:n,max:n,raw:s,approx:false}:null;
}
function ceramics(direct,mats){
 if(!direct||mats.length!==4||mats.some(x=>!x))return null;
 const weights=[1,4,16,64],v=f=>Math.floor(mats.reduce((s,x,i)=>s+x[f]*weights[i],0)/256);
 const extra={min:v("min"),max:v("max")},min=direct.min+extra.min,max=direct.max+extra.max;
 return max<=1e12?{min,max,raw:direct.raw,approx:min!==max,direct:{min:direct.min,max:direct.max},converted:extra,materials:mats.map(x=>({min:x.min,max:x.max,raw:x.raw}))}:null;
}
function feature(p,w,x,y,scale=1){
 const v=[];const d=scale===1?3:2;
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
 const xx=x+Math.round(Math.round(8+(i+.5)*118/8)*scale),yy=y+Math.round(Math.round(7+(j+.5)*94/8)*scale);
 let r=0,g=0,b=0;for(const dy of [-d,0,d])for(const dx of [-d,0,d]){const n=((yy+dy)*w+xx+dx)*4;r+=p[n];g+=p[n+1];b+=p[n+2]}v.push(r/153,g/153,b/153)
 }return v;
}
function score(a,b){let s=0;for(let i=0;i<a.length;i++)s+=Math.abs(a[i]-b[i]);return s/a.length}
function locate(p,w,h){
 if(w!==691||h<850||h>2100)return [];
 let gold=null;
 for(let y=Math.floor(h*.31);y+100<Math.floor(h*.70);y+=2){const z=score(feature(p,w,53,y,100/134),templates.gearGold);if(z<.8&&(!gold||z<gold.score))gold={k:"gearGold",x:53,y,score:z,stats:true}}
 if(gold)return [gold];
 const grid=Object.entries(templates).filter(([k])=>k!=="gearGold"),found=[];
 for(const x of [38,198,359,519]){
 const candidates=[];
 for(let y=Math.floor(h*.13);y+136<Math.min(h,Math.ceil(h*.73));y+=2){
 const f=feature(p,w,x,y),scores=grid.map(([k,t])=>({k,score:score(f,t)})).sort((a,b)=>a.score-b.score);
 if(scores[0].score<=.88&&scores[1].score-scores[0].score>=.3)candidates.push({...scores[0],x,y})}
 const picked=[];for(const v of candidates.sort((a,b)=>a.score-b.score))if(!picked.some(z=>Math.abs(z.y-v.y)<112))picked.push(v);found.push(...picked)
 }return found;
}
function cleanBounds(raw,keys){
 const bounds={},valid=b=>b&&Number.isSafeInteger(b.min)&&Number.isSafeInteger(b.max)&&b.min>=0&&b.max>=b.min&&b.max<=1e12;
 for(const k of keys){const b=raw?.bounds?.[k];if(!valid(b))continue;
 const x={min:b.min,max:b.max,raw:String(b.raw??"").slice(0,40),at:typeof b.at==="string"?b.at.slice(0,40):""};
 if(k==="gearCeramic"&&valid(b.direct)&&valid(b.converted)&&b.direct.min+b.converted.min===b.min&&b.direct.max+b.converted.max===b.max){x.direct={min:b.direct.min,max:b.direct.max};x.converted={min:b.converted.min,max:b.converted.max};if(Array.isArray(b.materials)&&b.materials.length===4&&b.materials.every(valid))x.materials=b.materials.map(y=>({min:y.min,max:y.max,raw:String(y.raw??"").slice(0,40)}))}
 bounds[k]=x}return {bounds}
}
root.LWInventory={version:"1.14.5",parse,ceramics,locate,cleanBounds,materials};
})(globalThis);