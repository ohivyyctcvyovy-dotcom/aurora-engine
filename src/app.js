import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { OBJExporter } from "three/addons/exporters/OBJExporter.js";

const $ = id => document.getElementById(id);
const viewport = $("viewport");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#171e2b");
const camera = new THREE.PerspectiveCamera(42, 1, .1, 1000);
camera.position.set(5, 4, 7);
const renderer = new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
viewport.appendChild(renderer.domElement);
const controls = new OrbitControls(camera,renderer.domElement);
controls.enableDamping = true; controls.target.set(0,1,0);
scene.add(new THREE.HemisphereLight(0xc7d7ff,0x353044,2));
const keyLight = new THREE.DirectionalLight(0xffe6cc,3.1); keyLight.position.set(4,8,5); keyLight.castShadow=true; scene.add(keyLight);
const fillLight = new THREE.PointLight(0x8b83ff,22,18); fillLight.position.set(-5,3,-3); scene.add(fillLight);
const grid = new THREE.GridHelper(20,20,0x515c74,0x30394b); grid.position.y=-.012; scene.add(grid);
const world = new THREE.Group(); scene.add(world);
let selected=null, mixer=null, clock=new THREE.Clock(), currentAnimation="idle", rig=null, objectCounter=0;
const material = (color,roughness=.78,metalness=.05)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
function mesh(geometry,mat,name){const m=new THREE.Mesh(geometry,mat);m.name=name;m.castShadow=true;m.receiveShadow=true;return m;}
function addPart(parent,geometry,mat,name,pos,scale){const m=mesh(geometry,mat,name);m.position.set(...pos);if(scale)m.scale.set(...scale);parent.add(m);return m;}
function makeMat(color){return material(color);}
function addPrimitive(type,color="#8c83c7",size=1){
 const group=new THREE.Group();group.name=type+" "+(++objectCounter);
 const mat=makeMat(color),s=size;
 if(type==="Esfera")addPart(group,new THREE.SphereGeometry(s,32,20),mat,"Esfera",[0,s,0]);
 else if(type==="Cubo")addPart(group,new THREE.BoxGeometry(s*1.5,s*1.5,s*1.5),mat,"Cubo",[0,s*.75,0]);
 else if(type==="Cilindro")addPart(group,new THREE.CylinderGeometry(s*.55,s*.55,s*1.8,24),mat,"Cilindro",[0,s*.9,0]);
 else if(type==="Cone")addPart(group,new THREE.ConeGeometry(s*.7,s*1.8,24),mat,"Cone",[0,s*.9,0]);
 else if(type==="Torus")addPart(group,new THREE.TorusGeometry(s*.7,s*.18,12,40),mat,"Anel",[0,s,0]);
 else if(type==="Relíquia")makeRelic(group,mat,s);
 else if(type==="Árvore")makeTree(group,mat,s);
 else if(type==="Rocha")addPart(group,new THREE.IcosahedronGeometry(s,1),mat,"Rocha",[0,s*.65,0],[1,.75,.9]);
 else if(type==="Baú")makeChest(group,mat,s);
 else makeCrate(group,mat,s);
 return group;
}
function makeRelic(g,mat,s=1){
 const crystal=material("#8c83c7",.22,.25),gold=material("#c79a4d",.35,.65);
 addPart(g,new THREE.OctahedronGeometry(.42*s,1),crystal,"Cristal central",[0,1.05*s,0]);
 addPart(g,new THREE.TorusGeometry(.62*s,.055*s,10,36),gold,"Aro ornamental",[0,1.05*s,0]);
 addPart(g,new THREE.CylinderGeometry(.12*s,.18*s,.55*s,10),gold,"Base decorativa",[0,.35*s,0]);
}
function makeTree(g,mat,s=1){
 const trunk=material("#765039"),leaves=material("#4f8d68");
 addPart(g,new THREE.CylinderGeometry(.13*s,.2*s,1.2*s,8),trunk,"Tronco",[0,.6*s,0]);
 addPart(g,new THREE.ConeGeometry(.8*s,1.5*s,7),leaves,"Copa inferior",[0,1.55*s,0]);
 addPart(g,new THREE.ConeGeometry(.58*s,1.2*s,7),leaves,"Copa superior",[0,2.35*s,0]);
}
function makeChest(g,mat,s=1){
 const wood=material("#79543c"),gold=material("#c7a15a",.4,.6);
 addPart(g,new THREE.BoxGeometry(1.5*s,.85*s,1*s),wood,"Corpo do baú",[0,.5*s,0]);
 addPart(g,new THREE.BoxGeometry(1.52*s,.12*s,1.02*s),gold,"Faixa",[0,.75*s,.01]);
 addPart(g,new THREE.BoxGeometry(.2*s,.24*s,.06*s),gold,"Fecho",[0,.48*s,.53*s]);
}
function makeCrate(g,mat,s=1){addPart(g,new THREE.BoxGeometry(1.3*s,1.3*s,1.3*s),mat,"Caixa",[0,.65*s,0]);}
function makeCharacter(style="stylized",cape=false,animal=false,tail=false,nocturnal=false){
 const root=new THREE.Group();root.name="Personagem "+(++objectCounter);
 const colors=nocturnal?{skin:"#8b829b",armor:"#20283f",cloth:"#353451",accent:"#b9c8e8"}:{skin:"#bd8f72",armor:"#454b5d",cloth:"#7657a8",accent:"#c49b55"};
 const skin=makeMat(colors.skin),armor=makeMat(colors.armor),cloth=makeMat(colors.cloth),gold=material(colors.accent,.4,.65);
 const bone={};
 const torso=new THREE.Group();torso.position.y=1.45;root.add(torso);bone.torso=torso;
 addPart(torso,new THREE.CapsuleGeometry(.42,.55,5,10),armor,"Peitoral",[0,.25,0],[1,.95,.7]);
 addPart(torso,new THREE.SphereGeometry(.28,16,12),skin,"Cabeça",[0,1.02,0],[.86,1,.8]);
 addPart(torso,new THREE.CylinderGeometry(.31,.38,.15,8),gold,"Ombreira",[0,.78,0],[1.4,1,1]);
 addPart(torso,new THREE.SphereGeometry(.34,12,8,0,Math.PI*2,0,Math.PI*.62),armor,"Capacete",[0,1.1,0],[1.05,1.1,1]);
 addPart(torso,new THREE.BoxGeometry(.42,.12,.12),gold,"Viseira",[0,1.02,.25]);
 if(animal){
  const earMat=nocturnal?material("#596080") : armor;
  const earL=addPart(torso,new THREE.ConeGeometry(.13,.42,8),earMat,"Orelha animal esquerda",[-.2,1.42,0],[1,.8,1]);earL.rotation.z=.22;
  const earR=addPart(torso,new THREE.ConeGeometry(.13,.42,8),earMat,"Orelha animal direita",[.2,1.42,0],[1,.8,1]);earR.rotation.z=-.22;
 }
 const armL=new THREE.Group();armL.position.set(-.52,.68,0);torso.add(armL);bone.armL=armL;
 addPart(armL,new THREE.CapsuleGeometry(.13,.58,4,8),armor,"Braço esquerdo",[0,-.35,0]);
 addPart(armL,new THREE.SphereGeometry(.14,12,8),skin,"Mão esquerda",[0,-.76,0]);
 const armR=new THREE.Group();armR.position.set(.52,.68,0);torso.add(armR);bone.armR=armR;
 addPart(armR,new THREE.CapsuleGeometry(.13,.58,4,8),armor,"Braço direito",[0,-.35,0]);
 addPart(armR,new THREE.SphereGeometry(.14,12,8),skin,"Mão direita",[0,-.76,0]);
 const legL=new THREE.Group();legL.position.set(-.23,.9,0);root.add(legL);bone.legL=legL;
 addPart(legL,new THREE.CapsuleGeometry(.17,.66,4,8),cloth,"Perna esquerda",[0,-.42,0]);
 addPart(legL,new THREE.BoxGeometry(.34,.18,.52),armor,"Bota esquerda",[0,-.82,.1]);
 const legR=new THREE.Group();legR.position.set(.23,.9,0);root.add(legR);bone.legR=legR;
 addPart(legR,new THREE.CapsuleGeometry(.17,.66,4,8),cloth,"Perna direita",[0,-.42,0]);
 addPart(legR,new THREE.BoxGeometry(.34,.18,.52),armor,"Bota direita",[0,-.82,.1]);
 if(cape){const capeMesh=addPart(torso,new THREE.ConeGeometry(.62,1.35,4,1,true),cloth,"Capa",[0,.05,-.48],[1,1,.45]);capeMesh.rotation.x=Math.PI/2;}
 if(tail){
  const tailCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.12,-.38),new THREE.Vector3(.08,-.05,-.72),new THREE.Vector3(.28,-.2,-1.02),new THREE.Vector3(.42,-.05,-1.22)]);
  const tailMesh=mesh(new THREE.TubeGeometry(tailCurve,18,.085,8,false),nocturnal?material("#55516f"):cloth,"Cauda animal");torso.add(tailMesh);
  addPart(torso,new THREE.SphereGeometry(.13,10,8),nocturnal?material("#b9c8e8",.35,.4):gold,"Ponta da cauda",[.42,-.05,-1.22]);
 }
 root.userData.bones=bone;root.userData.kind="character";
 return root;
}
function steelMaterial(){return material("#c4ccd8",.25,.8);}
function makeEnvironment(){
 const g=new THREE.Group();g.name="Ilha de cenário "+(++objectCounter);
 const grass=material("#587d61"),dirt=material("#725b48");
 addPart(g,new THREE.CylinderGeometry(3.2,3.7,.45,12),dirt,"Base do terreno",[0,-.1,0]);
 addPart(g,new THREE.CylinderGeometry(3.15,3.2,.12,12),grass,"Grama",[0,.17,0]);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,r=1.8;const tree=addPrimitive("Árvore","#4f8d68",.65);tree.position.set(Math.cos(a)*r,.2,Math.sin(a)*r);g.add(tree);}
 const rock=addPrimitive("Rocha","#8a8991",.7);rock.position.set(0,.2,0);g.add(rock);return g;
}
function createTextureCanvas(kind="noise",base="#8a765f",detail="#bca88a",size=512){
 const c=document.createElement("canvas");c.width=c.height=size;const ctx=c.getContext("2d");ctx.fillStyle=base;ctx.fillRect(0,0,size,size);
 let seed=42;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 if(kind==="wood"){for(let i=0;i<90;i++){ctx.strokeStyle=i%3?detail:"#594332";ctx.globalAlpha=.12+rand()*.22;ctx.lineWidth=1+rand()*5;ctx.beginPath();const y=rand()*size;ctx.moveTo(0,y);ctx.bezierCurveTo(size*.3,y-12,size*.6,y+12,size,y+(rand()-.5)*20);ctx.stroke();}}
 else if(kind==="stone"){for(let i=0;i<160;i++){ctx.fillStyle=i%2?detail:"#4c4c55";ctx.globalAlpha=.12+rand()*.3;ctx.beginPath();ctx.moveTo(rand()*size,rand()*size);for(let j=0;j<5;j++)ctx.lineTo(rand()*size,rand()*size);ctx.closePath();ctx.fill();}}
 else if(kind==="fabric"){ctx.globalAlpha=.2;for(let i=0;i<size;i+=5){ctx.strokeStyle=i%10?detail:"#111";ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,size);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(size,i);ctx.stroke();}}
 else {for(let i=0;i<9000;i++){ctx.fillStyle=rand()>.5?detail:"#111";ctx.globalAlpha=rand()*.18;ctx.fillRect(rand()*size,rand()*size,1+rand()*3,1+rand()*3);}}
 ctx.globalAlpha=1;return c;
}
function addToScene(obj){world.add(obj);selected=obj;refreshLayers();updateStats();focusObject(obj);}
function focusObject(obj){const box=new THREE.Box3().setFromObject(obj);const center=box.getCenter(new THREE.Vector3());controls.target.copy(center);camera.position.set(center.x+4,center.y+2.8,center.z+5);controls.update();$("objectName").textContent=obj.name;}
function refreshLayers(){const list=$("layerList");list.replaceChildren();if(!world.children.length){list.innerHTML='<div class="empty-state">Sua cena está vazia.</div>';return;}world.children.forEach(o=>{const row=document.createElement("div");row.className="layer-row";const icon=document.createElement("span");icon.className="layer-icon";icon.textContent=o.userData.kind==="character"?"♙":"⬡";const label=document.createElement("span");label.textContent=o.name;const del=document.createElement("button");del.textContent="×";del.title="Remover";del.onclick=()=>{world.remove(o);if(selected===o)selected=null;refreshLayers();updateStats();};row.onclick=()=>{selected=o;focusObject(o);};row.append(icon,label,del);list.append(row);});}
function updateStats(){let vertices=0,faces=0;world.traverse(o=>{if(o.isMesh&&o.geometry){const p=o.geometry.getAttribute("position");if(p){vertices+=p.count;faces+=o.geometry.index?o.geometry.index.count/3:p.count/3;}}});$("meshStats").textContent=vertices.toLocaleString("pt-BR")+" vértices · "+Math.floor(faces).toLocaleString("pt-BR")+" faces";}
function clearScene(){while(world.children.length)world.remove(world.children[0]);selected=null;mixer=null;rig=null;refreshLayers();updateStats();$("objectName").textContent="Nenhum objeto selecionado";}
function render(){requestAnimationFrame(render);const dt=clock.getDelta();if(mixer)mixer.update(dt);if(rig&&currentAnimation!=="idle"){const t=clock.elapsedTime;const s=Math.sin(t*7)*.65;if(currentAnimation==="walk"||currentAnimation==="run"){rig.legL.rotation.x=s*(currentAnimation==="run"?1.5:1);rig.legR.rotation.x=-s*(currentAnimation==="run"?1.5:1);rig.armL.rotation.x=-s*.7;rig.armR.rotation.x=s*.7;}else if(currentAnimation==="jump"){rig.legL.rotation.x=-.65;rig.legR.rotation.x=-.65;rig.torso.position.y=1.45+Math.abs(Math.sin(t*3))*.65;}else{rig.legL.rotation.x=0;rig.legR.rotation.x=0;}}controls.update();renderer.render(scene,camera);}
function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
new ResizeObserver(resize).observe(viewport);resize();render();$("loadingScene").remove();

function field(label,html){return '<div class="field"><label>'+label+'</label>'+html+'</div>';}
function group(title,content){return '<div class="control-group"><div class="control-title">'+title+'</div>'+content+'</div>';}
function button(label,action,primary=false){return '<button class="'+(primary?'primary-btn wide':'secondary-btn')+'" data-action="'+action+'">'+label+'</button>';}
function renderPanel(key){
 const titleMap={create:"Visão geral",assistant:"Assistente local",characters:"Personagens",objects:"Objetos e armas",environments:"Cenários",materials:"Materiais e texturas",animation:"Esqueleto e animação",lighting:"Iluminação",twoD:"Editor 2D"};
 $("panelTitle").textContent=titleMap[key]||"Visão geral";
 $("viewportTitle").textContent=key==="twoD"?"Prévia 2D":"Cena 3D";
 let html="";
 if(key==="assistant"){
 html=group("CONVERSA COM O MOTOR PROCEDURAL",'<div class="chat-box"><div id="chatLog" class="chat-log"><div class="chat-msg assistant">Olá! Sou o assistente local do Aurora. Posso criar objetos e personagens usando comandos programados. Experimente: “crie um guerreiro”, “adicione uma espada” ou “crie uma árvore”.</div></div><div class="chat-compose"><textarea id="chatInput" rows="2" placeholder="Descreva o que deseja construir..."></textarea><button class="primary-btn" data-action="sendChat">Enviar</button></div><p class="microcopy">Este assistente usa regras e palavras-chave locais. Não é o ChatGPT, não usa IA e não envia dados para servidores.</p></div>');
 }else if(key==="characters"){
 html=group("FORMA DO PERSONAGEM",field("Estilo",'<select id="charStyle"><option value="stylized">Estilizado</option><option value="smooth">Suave / não low-poly</option><option value="low">Low-poly</option></select>')+field("Cor da armadura",'<input id="charColor" type="color" value="#454b5d">')+field("Adicionar capa",'<select id="charCape"><option value="yes">Sim</option><option value="no">Não</option></select>')+button("Criar personagem","character",true))+group("OBSERVAÇÃO",'<p class="section-note">O personagem inicial usa peças geométricas articuladas. O controle de estilo ajusta a densidade visual; formas orgânicas avançadas e roupas personalizadas são etapas de evolução do motor.</p>');
 }else if(key==="objects"){
 html=group("BIBLIOTECA DE FORMAS",field("Tipo de objeto",'<select id="objectType"><option>Espada</option><option>Baú</option><option>Árvore</option><option>Rocha</option><option>Cubo</option><option>Esfera</option><option>Cilindro</option><option>Cone</option><option>Torus</option><option>Caixa</option></select>')+field("Cor principal",'<input id="objectColor" type="color" value="#8c83c7">')+field("Tamanho",'<input id="objectSize" type="range" min=".3" max="2.5" step=".1" value="1">')+button("Adicionar objeto","object",true))+group("OUTROS ITENS",'<p class="section-note">Use os tipos disponíveis como blocos de construção. Cada novo item aparece como elemento independente na lista da cena.</p>');
 }else if(key==="environments"){
 html=group("GERAÇÃO DE CENÁRIO",field("Tema",'<select id="envTheme"><option value="forest">Ilha de floresta</option><option value="desert">Terreno desértico</option><option value="rock">Terreno rochoso</option></select>')+button("Gerar cenário","environment",true))+group("COMPOSIÇÃO",'<p class="section-note">Cria uma base de terreno com vegetação e rochas procedurais. Você pode adicionar objetos separadamente para ampliar a cena.</p>');
 }else if(key==="materials"){
 html=group("CRIAR TEXTURA",field("Tipo de material",'<select id="textureType"><option value="noise">Granulado</option><option value="wood">Madeira</option><option value="stone">Pedra</option><option value="fabric">Tecido</option></select>')+field("Cor base",'<input id="textureBase" type="color" value="#8a765f">')+field("Detalhes",'<input id="textureDetail" type="color" value="#c2aa89">')+button("Gerar textura","texture",true))+group("APLICAR AO OBJETO",field("Acabamento",'<select id="finish"><option value="matte">Fosco</option><option value="metal">Metálico</option><option value="gloss">Brilhante</option></select>')+button("Aplicar material","applyMaterial"));
 }else if(key==="animation"){
 html=group("RIG PROCEDURAL",'<p class="section-note">Selecione um personagem criado na ferramenta Personagens. O rig de demonstração possui articulações de tronco, braços e pernas.</p>'+button("Preparar esqueleto","rig",true))+group("MOVIMENTOS",'<div class="action-row">'+button("Parado","idle")+button("Andar","walk")+'</div><div class="action-row">'+button("Correr","run")+button("Pular","jump")+'</div>'+button("Parar animação","stop"))+group("NOTA",'<p class="section-note">As animações são ciclos procedurais de demonstração, não captura de movimento. A exportação GLB desta versão não inclui clips de animação.</p>');
 }else if(key==="lighting"){
 html=group("ILUMINAÇÃO DA CENA",field("Luz principal",'<input id="lightPower" type="range" min="0" max="6" step=".1" value="3.1">')+field("Cor da luz",'<input id="lightColor" type="color" value="#ffe6cc">')+button("Atualizar iluminação","light",true))+group("AMBIENTE",field("Intensidade ambiente",'<input id="ambientPower" type="range" min="0" max="4" step=".1" value="2">')+button("Adicionar luz pontual","pointLight"));
 }else if(key==="twoD"){
 html=group("CRIAR SPRITE 2D",field("Tipo",'<select id="spriteType"><option value="hero">Personagem simples</option><option value="gem">Cristal</option><option value="tree">Árvore</option><option value="potion">Poção</option></select>')+field("Cor principal",'<input id="spriteColor" type="color" value="#9b7be8">')+field("Tamanho",'<select id="spriteSize"><option value="256">256 × 256</option><option value="512" selected>512 × 512</option><option value="1024">1024 × 1024</option></select>')+button("Desenhar sprite","sprite",true))+group("EXPORTAÇÃO 2D",'<div class="sprite-wrap"><canvas id="spriteCanvas" width="512" height="512"></canvas></div>'+button("Salvar PNG","savePng"));
 }else{
 html='<div class="welcome-card"><div class="welcome-icon">✧</div><h3>Escolha uma ferramenta</h3><p>As ferramentas estão separadas por categoria. O espaço 3D permanece no centro enquanto você configura cada item.</p></div><div class="quick-grid"><button data-go="characters"><span>♙</span><b>Personagens</b><small>Corpo e acessórios</small></button><button data-go="objects"><span>⬡</span><b>Objetos</b><small>Armas e itens</small></button><button data-go="materials"><span>◈</span><b>Texturas</b><small>Materiais por código</small></button><button data-go="twoD"><span>▣</span><b>Editor 2D</b><small>Sprites e formas</small></button></div>';
 }
 $("panelContent").innerHTML=html;
}
function go(key){document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.panel===key));renderPanel(key);}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>go(b.dataset.panel)));
document.addEventListener("click",e=>{
 const goBtn=e.target.closest("[data-go]");if(goBtn){go(goBtn.dataset.go);return;}
 const act=e.target.closest("[data-action]");if(!act)return;
 const a=act.dataset.action;
 if(a==="sendChat"){const input=$("chatInput");const log=$("chatLog");const text=input.value.trim();if(!text)return;const user=document.createElement("div");user.className="chat-msg user";user.textContent=text;log.append(user);const answer=document.createElement("div");answer.className="chat-msg assistant";answer.textContent=assistantCommand(text);log.append(answer);input.value="";log.scrollTop=log.scrollHeight;return;}
 if(a==="character"){const obj=makeCharacter($("charStyle").value,$("charCape").value==="yes");obj.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.name==="Peitoral")o.material.color.set($("charColor").value);});addToScene(obj);rig=obj.userData.bones;go("animation");}
 if(a==="object"){addToScene(addPrimitive($("objectType").value,$("objectColor").value,Number($("objectSize").value)));}
 if(a==="environment"){addToScene(makeEnvironment());}
 if(a==="texture"){const c=createTextureCanvas($("textureType").value,$("textureBase").value,$("textureDetail").value);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const preview=window.open("","_blank");if(preview){preview.document.write('<title>Textura procedural</title><img style="max-width:100%;image-rendering:auto" src="'+c.toDataURL()+'">');}window.lastProceduralTexture=tex;window.lastTextureCanvas=c;}
 if(a==="applyMaterial"){if(!selected){alert("Crie ou selecione um objeto primeiro.");return;}const c=window.lastProceduralTexture;if(!c){alert("Gere uma textura primeiro.");return;}const finish=$("finish").value;selected.traverse(o=>{if(o.isMesh)o.material=new THREE.MeshStandardMaterial({map:c,roughness:finish==="matte"?.95:finish==="metal"?.32:.18,metalness:finish==="metal"?.75:.03});});}
 if(a==="rig"){if(!selected||!selected.userData.bones){alert("Selecione um personagem criado na ferramenta Personagens.");return;}rig=selected.userData.bones;currentAnimation="idle";alert("Esqueleto procedural preparado. Escolha um movimento para visualizar.");}
 if(["idle","walk","run","jump"].includes(a)){if(!rig){alert("Crie um personagem e prepare o esqueleto primeiro.");return;}currentAnimation=a;rig.torso.position.y=1.45; if(a==="idle"){rig.legL.rotation.x=0;rig.legR.rotation.x=0;rig.armL.rotation.x=0;rig.armR.rotation.x=0;}}
 if(a==="stop"){currentAnimation="idle";if(rig){rig.torso.position.y=1.45;for(const k of ["legL","legR","armL","armR"])rig[k].rotation.x=0;}}
 if(a==="light"){keyLight.intensity=Number($("lightPower").value);keyLight.color.set($("lightColor").value);scene.children.find(o=>o.isHemisphereLight).intensity=Number($("ambientPower").value);}
 if(a==="pointLight"){const l=new THREE.PointLight("#a78bfa",35,14);l.position.set(Math.random()*4-2,3,Math.random()*4-2);scene.add(l);}
 if(a==="sprite"){drawSprite($("spriteType").value,$("spriteColor").value,Number($("spriteSize").value));}
 if(a==="savePng"){const c=$("spriteCanvas");const link=document.createElement("a");link.download="aurora-sprite.png";link.href=c.toDataURL("image/png");link.click();}
});
function drawSprite(type,color,size){const c=$("spriteCanvas");c.width=c.height=size;const x=c.getContext("2d");x.clearRect(0,0,size,size);const s=size/512;x.save();x.scale(s,s);x.translate(0,0);x.fillStyle=color;x.strokeStyle="#20263a";x.lineWidth=13;
 if(type==="gem"){x.beginPath();x.moveTo(256,55);x.lineTo(390,190);x.lineTo(330,410);x.lineTo(180,410);x.lineTo(122,190);x.closePath();x.fill();x.stroke();x.fillStyle="#ffffff55";x.beginPath();x.moveTo(256,55);x.lineTo(256,410);x.lineTo(122,190);x.closePath();x.fill();}
 else if(type==="tree"){x.fillStyle="#795039";x.fillRect(220,280,72,150);x.fillStyle=color;for(const [cx,cy,r] of [[256,140,110],[190,230,90],[320,230,90]]){x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fill();x.stroke();}}
 else if(type==="potion"){x.fillStyle="#b8c4d8";x.fillRect(215,75,82,100);x.fillStyle=color;x.beginPath();x.moveTo(185,165);x.lineTo(325,165);x.lineTo(355,360);x.quadraticCurveTo(256,445,157,360);x.closePath();x.fill();x.stroke();}
 else {x.fillStyle="#d3a17b";x.beginPath();x.arc(256,145,75,0,Math.PI*2);x.fill();x.stroke();x.fillStyle=color;x.fillRect(160,225,192,190);x.strokeRect(160,225,192,190);x.fillStyle="#d3a17b";x.fillRect(105,240,65,145);x.fillRect(342,240,65,145);}
 x.restore();}
function assistantCommand(text){
 const t=text.toLowerCase();
 if(/limpar cena|apagar tudo/.test(t)){clearScene();return "Cena limpa. Pode começar uma nova criação.";}
 if(/exportar|baixar/.test(t)){return "Use os botões Exportar GLB ou Exportar OBJ abaixo da visualização 3D para salvar seu modelo.";}
 if(/vermelh|azul|verde|dourad|preto|branco/.test(t)&&selected){
  const colors={vermelho:"#bd454b",azul:"#426eb8",verde:"#43865a",dourado:"#c59a43",preto:"#20232b",branco:"#e5e7eb"};
  const key=Object.keys(colors).find(k=>t.includes(k));if(key){selected.traverse(o=>{if(o.isMesh&&o.material&&o.material.color)o.material.color.set(colors[key]);});return "A cor do objeto selecionado foi alterada para "+key+".";}
 }
 if(/andar|correr|pular|parad/.test(t)&&rig){const a=/correr/.test(t)?"run":/pular/.test(t)?"jump":/andar/.test(t)?"walk":"idle";currentAnimation=a;return "Movimento alterado para: "+({run:"correr",jump:"pular",walk:"andar",idle:"parado"}[a])+".";}
 return parsePrompt(text);
}

function makeProceduralChest(prompt){
 const t=prompt.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"");
 const g=new THREE.Group();g.name="Bau procedural "+(++objectCounter);
 const hasGold=/dourad|ouro|gold/.test(t),hasSilver=/pratead|prata|silver/.test(t);
 const woodColor=/negro|preto|escuro/.test(t)?"#292832":/vermelh/.test(t)?"#713b35":/claro|marfim/.test(t)?"#b99a70":"#795039";
 const trimColor=hasGold?"#d6a84f":hasSilver?"#c5d0df":/bronze/.test(t)?"#9b6738":"#a77b45";
 const wood=material(woodColor,.72,.08),trim=material(trimColor,.34,.72),dark=material("#30251f",.86,.05);
 const W=1.65,D=1.12;
 addPart(g,new THREE.BoxGeometry(W,.78,D),wood,"Corpo principal do baú",[0,.52,0]);
 // Tampa arqueada extrudida: a silhueta é construída a partir da descrição, não de um modelo importado.
 const profile=new THREE.Shape();
 profile.moveTo(-W/2,.0);profile.lineTo(W/2,.0);profile.lineTo(W/2,.27);
 profile.absarc(0,.27,W/2,0,Math.PI,false);profile.lineTo(-W/2,0);
 const lidGeo=new THREE.ExtrudeGeometry(profile,{depth:D,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.035,bevelThickness:.035,curveSegments:16});
 lidGeo.translate(0,0,-D/2);
 const lid=mesh(lidGeo,wood,"Tampa arqueada");lid.position.y=.91;g.add(lid);
 // Tábuas frontais e traseiras, molduras, ferragens e rebites.
 for(let i=0;i<5;i++){
  const x=-.62+i*.31;
  addPart(g,new THREE.BoxGeometry(.018,.66,.018),dark,"Junta entre tábuas",[x,.52,D/2+.012]);
 }
 for(const x of [-.58,.58]){
  addPart(g,new THREE.BoxGeometry(.105,1.13,D+.06),trim,"Cinta metálica frontal",[x,.78,D/2+.035]);
  addPart(g,new THREE.BoxGeometry(.105,1.13,.07),trim,"Cinta lateral",[x,.78,0]);
  for(const y of [.36,.72,1.08]){
   const rivet=addPart(g,new THREE.SphereGeometry(.035,10,8),trim,"Rebite ornamental",[x,y,D/2+.085]);
  }
 }
 addPart(g,new THREE.BoxGeometry(.34,.34,.075),trim,"Placa da fechadura",[0,.55,D/2+.075]);
 addPart(g,new THREE.BoxGeometry(.09,.18,.035),dark,"Entrada da fechadura",[0,.54,D/2+.12]);
 addPart(g,new THREE.TorusGeometry(.075,.018,8,20),trim,"Argola da fechadura",[0,.43,D/2+.12]);
 for(const x of [-.62,.62])for(const z of [-.38,.38]){
  addPart(g,new THREE.BoxGeometry(.22,.16,.22),dark,"Pé reforçado",[x,.12,z]);
 }
 if(/ornament|runas|simbolo|insignia|brasao/.test(t)){
  addPart(g,new THREE.TorusGeometry(.23,.035,10,32),trim,"Emblema circular",[0,1.34,D/2+.035]);
  addPart(g,new THREE.OctahedronGeometry(.14,1),trim,"Joia do emblema",[0,1.34,D/2+.08]);
 }
 if(/cadeado|trancad/.test(t))addPart(g,new THREE.BoxGeometry(.2,.22,.1),dark,"Cadeado",[0,.3,D/2+.12]);
 if(/grande|gigante|enorme/.test(t))g.scale.setScalar(1.28);
 if(/pequeno|miniatura/.test(t))g.scale.setScalar(.72);
 return g;
}
function makeProceduralSword(prompt){
 const t=prompt.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"");
 const g=new THREE.Group();g.name="Espada procedural "+(++objectCounter);
 const bladeColor=/sombria|negra|escura/.test(t)?"#42465a":/dourad/.test(t)?"#d4ad58":"#bfcbd8";
 const blade=material(bladeColor,.25,.82),grip=material(/vermelh/.test(t)?"#713b35":"#49342b",.75,.08),gold=material("#c79a4d",.35,.7);
 addPart(g,new THREE.BoxGeometry(.16,1.55,.075),blade,"Lâmina central",[0,1.12,0]);
 addPart(g,new THREE.ConeGeometry(.115,.38,4),blade,"Ponta da lâmina",[0,2.08,0]);
 addPart(g,new THREE.BoxGeometry(.62,.13,.16),gold,"Guarda",[0,.34,0]);
 addPart(g,new THREE.CylinderGeometry(.085,.09,.55,10),grip,"Empunhadura",[0,.0,0]);
 addPart(g,new THREE.SphereGeometry(.14,12,8),gold,"Pomo",[0,-.34,0]);
 if(/runa|magica|magico|encantad/.test(t))addPart(g,new THREE.OctahedronGeometry(.13,1),material("#69bde0",.2,.55),"Cristal mágico",[0,1.2,.08]);
 return g;
}
function parsePrompt(text){
 const raw=text.trim(),t=raw.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"");
 if(/guerreiro|personagem|cavaleiro|boneco|heroi|criatura|monstro/.test(t)){
  const animal=/animal|fera|lobo|raposa|gato|canino|raptor/.test(t),tail=/cauda|rabo/.test(t),nocturnal=/noturno|noturna|noite|lua|sombr/.test(t);
  const o=makeCharacter("stylized",/capa|manto/.test(t),animal,tail,nocturnal);
  if(/dourad|ouro/.test(t))o.traverse(m=>{if(m.isMesh&&m.material&&m.material.color&&/Ombreira|Viseira/.test(m.name))m.material.color.set("#d6a84f");});
  if(/vermelh/.test(t))o.traverse(m=>{if(m.isMesh&&m.name==="Peitoral")m.material.color.set("#813e43");});
  addToScene(o);return "Personagem montado por componentes procedurais a partir das características reconhecidas no texto.";
 }
 if(/bau|arca|ba[uú] de tesouro/.test(t)){addToScene(makeProceduralChest(raw));return "Baú construído com corpo, tampa arqueada, tábuas, cintas, rebites e fechadura; materiais e ornamentos ajustados ao texto.";}
 if(/espada|lamina|sabre/.test(t)){addToScene(makeProceduralSword(raw));return "Espada construída por componentes procedurais, com lâmina, ponta, guarda, empunhadura e pomo.";}
 let type="Cubo";
 if(/reliquia|artefato|cristal/.test(t))type="Relíquia";
 else if(/arvore|floresta/.test(t))type="Árvore";
 else if(/rocha|pedra/.test(t))type="Rocha";
 else if(/esfera|bola/.test(t))type="Esfera";
 else if(/cone/.test(t))type="Cone";
 else if(/cilindro/.test(t))type="Cilindro";
 else if(/anel|torus/.test(t))type="Torus";
 const color=/vermelh/.test(t)?"#a94747":/azul/.test(t)?"#477db5":/verde/.test(t)?"#4d9369":/dourad|ouro/.test(t)?"#c99b43":/pratead|prata/.test(t)?"#bfc8d5":/preto|negro/.test(t)?"#292b35":/roxo|violet/.test(t)?"#7653a8":"#8c83c7";
 const size=/gigante|enorme|grande/.test(t)?1.7:/pequeno|miniatura/.test(t)?.65:1;
 addToScene(addPrimitive(type,color,size));
 return type+" construído proceduralmente. O texto também ajustou a cor e a escala reconhecidas.";
}



const BRIDGE_URL="https://raw.githubusercontent.com/ohivyyctcvyovy-dotcom/aurora-engine/aurora-requests/bridge/inbox.json";
function setBridgeStatus(message){const el=$("bridgeStatus");if(el)el.textContent=message;}
async function checkAuroraInbox(){
 if(new URLSearchParams(location.search).get("bridge")!=="aurora-inbox"){setBridgeStatus("Ponte ChatGPT: desligada");return;}
 try{
  const response=await fetch(BRIDGE_URL+"?t="+Date.now(),{cache:"no-store"});
  if(!response.ok)throw new Error("Inbox indisponível");
  const request=await response.json();
  if(request.requestId&&request.prompt&&localStorage.getItem("aurora-last-request-id")!==request.requestId){
   setBridgeStatus("Ponte ChatGPT: criando item...");
   const result=parsePrompt(request.prompt);
   localStorage.setItem("aurora-last-request-id",request.requestId);
   $("objectName").textContent=result;
   setBridgeStatus("Ponte ChatGPT: item recebido");
  }else setBridgeStatus("Ponte ChatGPT: conectada");
 }catch(error){setBridgeStatus("Ponte ChatGPT: sem conexão");}
}
if(new URLSearchParams(location.search).get("bridge")==="aurora-inbox"){
 checkAuroraInbox();
 setInterval(checkAuroraInbox,5000);
}
$("generateBtn").onclick=()=>{const text=$("promptInput").value.trim();if(!text){alert("Escreva uma descrição primeiro.");return;}const msg=parsePrompt(text);$("objectName").textContent=msg;};
$("clearScene").onclick=clearScene;
$("gridToggle").onclick=()=>{grid.visible=!grid.visible;$("gridToggle").classList.toggle("active",grid.visible);};
$("resetView").onclick=()=>{camera.position.set(5,4,7);controls.target.set(0,1,0);controls.update();};
$("fullscreen").onclick=()=>{if(viewport.requestFullscreen)viewport.requestFullscreen();};
$("helpBtn").onclick=()=>$("helpDialog").showModal();$("closeHelp").onclick=()=>$("helpDialog").close();
const exporter=new GLTFExporter();
function downloadBlob(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function exportGlb(){if(!world.children.length){alert("A cena está vazia.");return;}exporter.parse(world,result=>downloadBlob(new Blob([result],{type:"model/gltf-binary"}),"aurora-modelo.glb"),err=>alert("Falha ao exportar GLB: "+err),{binary:true,onlyVisible:true});}
function exportObj(){if(!world.children.length){alert("A cena está vazia.");return;}downloadBlob(new Blob([new OBJExporter().parse(world)],{type:"text/plain"}),"aurora-modelo.obj");}
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="e"){e.preventDefault();exportGlb();}});
const exportBar=document.createElement("div");exportBar.className="export-fab";exportBar.innerHTML='<button class="secondary-btn" id="exportObj">Exportar OBJ</button><button class="primary-btn" id="exportGlb">Exportar GLB</button>';document.querySelector(".viewport-panel").append(exportBar);$("exportGlb").onclick=exportGlb;$("exportObj").onclick=exportObj;
go("create");
