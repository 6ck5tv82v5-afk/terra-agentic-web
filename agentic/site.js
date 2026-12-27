import {getRegions} from './analysis.js';
import {runComparison} from './site-actions.js';
import {boot} from './runtime/index.js';
const county=document.querySelector('#county'),scenario=document.querySelector('#scenario'),run=document.querySelector('#run'),status=document.querySelector('#status'),result=document.querySelector('#result');
const safe=(tag,text,cls)=>{const a=document.createElement(tag);a.textContent=text;if(cls)a.className=cls;return a};
document.addEventListener('terra-result',e=>{
 const r=e.detail;result.replaceChildren(safe('p',r.county+' County / '+r.scenario.replaceAll('_',' ')),safe('div',(r.reduction_pct??0).toFixed(1)+'% modeled reduction','metric'));
 const max=Math.max(r.baseline_crop_t_ha_yr,r.scenario_crop_t_ha_yr,1);
 for(const [name,n,cls] of [['Baseline',r.baseline_crop_t_ha_yr,'bar'],['Scenario',r.scenario_crop_t_ha_yr,'bar after']]){result.append(safe('div',name+': '+n+' t/ha/year'));const bar=safe('div','',cls);bar.style.width=(n/max*100)+'%';result.append(bar)}
 result.append(safe('div','Valid cropland: '+r.valid_cropland_km2+' km²','row'),safe('div',r.caveat));
 status.textContent='Calculation complete';
});
try{const regions=await getRegions();county.replaceChildren(...regions.map(r=>{const o=safe('option',r.name);o.value=r.name;return o}));county.value='Whitman';run.disabled=false;status.textContent='Ready';}catch(e){status.textContent=e.message;}
run.addEventListener('click',async()=>{status.textContent='Calculating…';run.disabled=true;try{await runComparison({county:county.value,scenario:scenario.value})}catch(e){status.textContent=e.message}finally{run.disabled=false}});
try{const {engine}=await boot('#agent-app',{originUrl:new URL('./',import.meta.url).href,sandboxWorkerUrl:new URL('./runtime/sandbox-worker.js',import.meta.url).href});document.querySelector('#agent-status').textContent='Network loaded. Configure your provider and key before chatting.';window.terraAgent=engine;}catch(e){document.querySelector('#agent-status').textContent='Agent runtime error: '+e.message;console.error(e)}
