// Original logo scene and material settings, independent of the Nuxt page lifecycle.
import {j as Scene,k as PerspectiveCamera,W as WebGLRenderer,S as SRGBColorSpace,A as ToneMapping,l as PMREMGenerator,R as RoomEnvironment,y as DirectionalLight,am as AmbientLight,G as Group,r as MeshPhysicalMaterial,D as DoubleSide,C as Color,aw as ExtrudeGeometry,i as Mesh,q as Box3,V as Vector3,s as MathUtils} from '../_nuxt/CYqYa4ZY.js';
import {SVGLoader} from './mj-svg-loader.js';

export async function mountMJLogo(container){
 if(!container||container.querySelector('canvas'))return;
 const size=()=>({width:container.clientWidth||container.getBoundingClientRect().width||1,height:container.clientHeight||container.getBoundingClientRect().height||1});
 const initial=size(),scene=new Scene(),camera=new PerspectiveCamera(10,initial.width/initial.height,.1,100);
 camera.position.set(0,0,13);
 const renderer=new WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(initial.width,initial.height);
 renderer.outputColorSpace=SRGBColorSpace;renderer.toneMapping=ToneMapping;renderer.toneMappingExposure=1.15;
 const environment=new PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=environment.fromScene(room,.04).texture;
 const key=new DirectionalLight(16777215,2.6);key.position.set(3,4,8);scene.add(key);
 const fill=new DirectionalLight(11065343,1.2);fill.position.set(-4,-1,6);scene.add(fill);
 const rim=new DirectionalLight(16777215,1);rim.position.set(0,2,-8);scene.add(rim);
 scene.add(new AmbientLight(16777215,.8));
 const group=new Group();scene.add(group);
 const material=new MeshPhysicalMaterial({color:new Color(15199734),metalness:.92,roughness:.05,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.7,side:DoubleSide});
 const loader=new SVGLoader();
 const source=await loader.loadAsync(new URL('./mj-monogram.svg',import.meta.url).href);
 if(container.querySelector('canvas')){renderer.dispose();material.dispose();scene.environment.dispose();environment.dispose();room.dispose();return;}
 for(const shapePath of source.paths)for(const shape of SVGLoader.createShapes(shapePath)){
  const geometry=new ExtrudeGeometry(shape,{depth:30,bevelEnabled:true,bevelSegments:2,steps:10,bevelSize:.5,bevelThickness:1,curveSegments:50});
  group.add(new Mesh(geometry,material));
 }
 const bounds=new Box3().setFromObject(group),extent=bounds.getSize(new Vector3()),center=bounds.getCenter(new Vector3());
 for(const mesh of group.children){mesh.geometry.translate(-center.x,-center.y,-center.z);mesh.geometry.scale(1,-1,1);mesh.geometry.computeVertexNormals();}
 group.rotation.set(0,-.45,0);
 function resize(){const measured=size();camera.aspect=measured.width/measured.height;camera.updateProjectionMatrix();renderer.setSize(measured.width,measured.height);const height=2*camera.position.z*Math.tan(MathUtils.degToRad(camera.fov/2)),width=height*camera.aspect;group.scale.setScalar(Math.min(width*.8/extent.x,height*.8/extent.y));}
 resize();
 renderer.domElement.setAttribute('aria-label','GX monogram in reflective chrome');renderer.domElement.setAttribute('role','img');renderer.domElement.dataset.odId='home-mj-chrome-canvas';
 container.appendChild(renderer.domElement);renderer.render(scene,camera);container.querySelector('img')?.remove();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let visible=true,frame=0,previousScroll=window.scrollY,impulse=0,spin=0;
 const onScroll=()=>{impulse+=(window.scrollY-previousScroll)*.00002;previousScroll=window.scrollY;};
 function draw(){if(!visible)return;if(!reduced.matches){impulse*=.9;spin+=(impulse-spin)*.16;group.rotation.y+=-.01+spin;}renderer.render(scene,camera);frame=requestAnimationFrame(draw);}
 const observer=new IntersectionObserver(entries=>{const next=entries.some(entry=>entry.isIntersecting);if(next&&!visible){visible=true;draw();}else if(!next){visible=false;cancelAnimationFrame(frame);}});observer.observe(container);draw();
 addEventListener('resize',resize);addEventListener('scroll',onScroll,{passive:true});
 addEventListener('pagehide',()=>{cancelAnimationFrame(frame);observer.disconnect();removeEventListener('resize',resize);removeEventListener('scroll',onScroll);for(const mesh of group.children)mesh.geometry.dispose();material.dispose();scene.environment.dispose();environment.dispose();room.dispose();renderer.dispose();},{once:true});
}
