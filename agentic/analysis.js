import {DS,setLoader} from '../js/data.js';
import {erosion,erosionStats,RP0} from '../js/models.js';
let state, jobs=Promise.resolve();
const round=n=>Number(n.toFixed(3));
export function loadState(){return state ||= DS.open('state')}
export function browserLoader(){setLoader(new URL('../data/',import.meta.url).href,async u=>{const r=await fetch(u);if(!r.ok)throw Error('Data unavailable: '+r.status);return r})}
export const scenarios={
  baseline:{till:'conv',cover:false,prac:'none'},
  no_till:{till:'no',cover:false,prac:'none'},
  cover_crop:{till:'conv',cover:true,prac:'none'},
  contour:{till:'conv',cover:false,prac:'contour'},
  combined:{till:'no',cover:true,prac:'contour'}
};
export async function getRegions(){const d=await loadState();return d.counties.map(({id,name})=>({id,name}))}
export async function compare({county,scenario}){
  if(!Object.hasOwn(scenarios,scenario))throw Error('Unsupported scenario');
  const fn=async()=>{const d=await loadState();const c=d.counties.find(x=>x.name.toLowerCase()===String(county).toLowerCase());
  if(!c)throw Error('County not found. Call list_regions.');
  const sel={type:'county',id:c.id}, lc=await d.get('lc2021');
  const b=erosionStats(d,await erosion(d,2021,RP0),lc,sel);
  const a=erosionStats(d,await erosion(d,2021,{...RP0,...scenarios[scenario]}),lc,sel);
  if(!b.cropKm2)throw Error('No valid cropland cells');
  return {county:c.name,scenario,land_cover_year:2021,grid_m:d.res,valid_cropland_km2:round(b.cropKm2),baseline_crop_t_ha_yr:round(b.crop),scenario_crop_t_ha_yr:round(a.crop),reduction_pct:b.crop?round((b.crop-a.crop)/b.crop*100):null,baseline_area_over_11_t_ha_yr_km2:round(b.overKm2),scenario_area_over_11_t_ha_yr_km2:round(a.overKm2),threshold_area_scope:'all valid modeled land, not just cropland',method:'RUSLE model estimate; annual sheet and rill erosion, not field measurement or event prediction',assumptions:scenarios[scenario],caveat:'Screening only; no field validation, treatment feasibility or cost data. Effects are assumed multipliers on eligible annual crops.'}}
  const result=jobs.then(fn);jobs=result.catch(()=>{});return result;
}
