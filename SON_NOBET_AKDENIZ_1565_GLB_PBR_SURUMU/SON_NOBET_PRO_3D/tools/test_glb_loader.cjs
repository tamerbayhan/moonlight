const fs=require('fs');const path=require('path');const vm=require('vm');
const root=path.resolve(__dirname,'..');
const code=fs.readFileSync(path.join(root,'src/model-loader.js'),'utf8')
  .replace("import { THREE } from './core.js';",'')
  .replace('export async function loadStaticGLB','async function loadStaticGLB');
class Arr3 {fromArray(){return this;} }
class Arr4 {fromArray(){return this;} }
class Mat4 {fromArray(){return this;}decompose(){return this;} }
class Group {constructor(){this.children=[];this.position=new Arr3();this.quaternion=new Arr4();this.scale=new Arr3();this.matrix=new Mat4();this.name='';}add(a){this.children.push(a);} }
class BufferGeometry {constructor(){this.attributes={};this.faces=null;}setAttribute(k,a){this.attributes[k]=a;return this;}setIndex(a){this.faces=a;return this;}getAttribute(k){return this.attributes[k];}computeVertexNormals(){this.attributes.normal={generated:true};}}
class BufferAttribute {constructor(array,itemSize,normalized){this.array=array;this.itemSize=itemSize;this.normalized=normalized;}}
class Mesh {constructor(geometry,mat){this.geometry=geometry;this.material=mat;this.name='';}}
class MeshStandardMaterial {constructor(o){Object.assign(this,o)}}
const THREE={Group,BufferGeometry,BufferAttribute,Mesh,MeshStandardMaterial};
const scope={THREE,TextDecoder,Uint8Array,DataView,Int8Array,Int16Array,Uint16Array,Uint32Array,Float32Array,console,fetch:async (url)=>({ok:true,arrayBuffer:async()=>{const b=fs.readFileSync(path.join(root,url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}})};
vm.runInNewContext(code+';this.load=loadStaticGLB;',scope);
(async ()=>{
 for(const name of ['FENER_1565_DETAYLI.glb','KADIRGA_1565.glb','KUSATMA_KALYONU_1565.glb']){
  const result=await scope.load('./assets/models/'+name);
  const groups=result.children[0].children;
  const vertexCount=groups.reduce((s,g)=>s+g.children.reduce((n,m)=>n+m.geometry.attributes.position.array.length/3,0),0);
  const faceCount=groups.reduce((s,g)=>s+g.children.reduce((n,m)=>n+m.geometry.faces.array.length/3,0),0);
  if(faceCount<1000||vertexCount<1000)throw Error('missing mesh data '+name);
  console.log('GLB loader OK:',name,groups.length,'mesh groups',faceCount,'faces');
 }
})().catch(e=>{console.error(e);process.exit(1)});
