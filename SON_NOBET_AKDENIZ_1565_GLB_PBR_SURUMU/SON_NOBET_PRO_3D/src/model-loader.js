/* SON NÖBET — bağımsız statik GLB 2.0 yükleyici (yerel model; glTF temel veri tipleri).
   Kapsam: statik mesh, mesh düğümleri, PBR adları, pozisyon/UV/normal, indeksler.
   Animasyon, Draco/KTX2, skin ve glTF extension'ları için Three.js GLTFLoader gerekir. */
import { THREE } from './core.js';

export async function loadStaticGLB(url, materials={}) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('3B model yüklenemedi: '+response.status+' '+url);
  const file = await response.arrayBuffer();
  const view = new DataView(file);
  if (view.getUint32(0,true)!==0x46546c67 || view.getUint32(4,true)!==2)
    throw new Error('Dosya geçerli bir GLB 2.0 modeli değil.');
  let offset=12, json=null, binary=null;
  while(offset < file.byteLength){
    const n=view.getUint32(offset,true), type=view.getUint32(offset+4,true);
    offset+=8;
    if(type===0x4e4f534a){json=JSON.parse(new TextDecoder().decode(new Uint8Array(file,offset,n)).replace(/\0+$/g,''));}
    else if(type===0x004e4942){binary={offset,length:n};}
    offset+=n;
  }
  if(!json || !binary) throw new Error('GLB JSON veya binary bölümü eksik.');
  const shapes={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16};
  const types={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
  function accessor(i){
    const a=json.accessors[i],bv=json.bufferViews[a.bufferView],Ctor=types[a.componentType];
    if(!Ctor) throw new Error('GLB verisi desteklenmiyor: '+a.componentType);
    const count=shapes[a.type],byteStart=binary.offset+(bv.byteOffset||0)+(a.byteOffset||0);
    const stride=bv.byteStride || count*Ctor.BYTES_PER_ELEMENT;
    const bytesPer=count*Ctor.BYTES_PER_ELEMENT;
    const packed=new Ctor(a.count*count);
    // Copy out of DataView so the offset alignment cannot break typed arrays.
    for(let v=0;v<a.count;v++){
      const p=byteStart+v*stride;
      for(let k=0;k<count;k++){
        const q=p+k*Ctor.BYTES_PER_ELEMENT;
        let value;
        if(Ctor===Float32Array)value=view.getFloat32(q,true);
        else if(Ctor===Uint32Array)value=view.getUint32(q,true);
        else if(Ctor===Uint16Array)value=view.getUint16(q,true);
        else if(Ctor===Int16Array)value=view.getInt16(q,true);
        else if(Ctor===Uint8Array)value=view.getUint8(q);
        else value=view.getInt8(q);
        packed[v*count+k]=value;
      }
    }
    return {arr:packed,size:count,normalized:!!a.normalized};
  }
  function makeMesh(id){
    const m=json.meshes[id],g=new THREE.Group();g.name=m.name||`model_${id}`;
    for(const primitive of m.primitives){
      if((primitive.mode??4)!==4) continue;
      const geometry=new THREE.BufferGeometry();
      const names={POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',COLOR_0:'color'};
      for(const [a,index] of Object.entries(primitive.attributes||{})){
        if(!names[a])continue;
        const {arr,size,normalized}=accessor(index);
        geometry.setAttribute(names[a],new THREE.BufferAttribute(arr,size,normalized));
      }
      if(primitive.indices!==undefined)geometry.setIndex(new THREE.BufferAttribute(accessor(primitive.indices).arr,1));
      if(!geometry.getAttribute('normal'))geometry.computeVertexNormals();
      const info=json.materials?.[primitive.material]||{},mat=materials[info.name]||new THREE.MeshStandardMaterial({color:0xbcb1a1,roughness:1});
      const obj=new THREE.Mesh(geometry,mat);
      obj.castShadow=info.name!=='glass'&&info.name!=='light';
      obj.receiveShadow=info.name!=='glass';
      obj.name=info.name||m.name||'mesh';g.add(obj);
    }
    return g;
  }
  const built=json.nodes.map(n=>{
    const o=n.mesh!==undefined?makeMesh(n.mesh):new THREE.Group();o.name=n.name||o.name;
    if(n.matrix){o.matrix.fromArray(n.matrix);o.matrix.decompose(o.position,o.quaternion,o.scale);}
    else{
      if(n.translation)o.position.fromArray(n.translation);
      if(n.rotation)o.quaternion.fromArray(n.rotation);
      if(n.scale)o.scale.fromArray(n.scale);
    }
    return o;
  });
  json.nodes.forEach((n,i)=>{(n.children||[]).forEach(child=>built[i].add(built[child]));});
  const root=new THREE.Group();
  const scene=json.scenes?.[json.scene||0];
  (scene?.nodes||[0]).forEach(id=>root.add(built[id]));
  root.name='Harici fener modeli';
  return root;
}
