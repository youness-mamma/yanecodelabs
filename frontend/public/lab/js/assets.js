import {GLTFLoader} from '../vendor/loaders/GLTFLoader.js';
const loader=new GLTFLoader();
window.EduAssets={async maxwell(target){
 try{const gltf=await loader.loadAsync('/lab/assets/models/roue-maxwell.glb');
  const model=gltf.scene;model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  target.children.slice().forEach(child=>{target.remove(child);child.traverse(o=>{if(o.isMesh){o.geometry?.dispose();[].concat(o.material).forEach(m=>m?.dispose());}});});target.add(model);target.userData.blenderAsset=true;
 }catch(e){console.warn('Modèle Blender indisponible : géométrie de secours utilisée.',e.message);}
}};
