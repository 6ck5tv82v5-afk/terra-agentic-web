import {browserLoader,getRegions,compare,scenarios} from './analysis.js';
browserLoader();
export async function runComparison(args){
  const result=await compare(args);
  if(globalThis.document)document.dispatchEvent(new CustomEvent('terra-result',{detail:result}));
  return result;
}
export function registerActions(actions){
  actions.register({name:'list_regions',description:'Read supported Washington State counties from the dataset.',effect:'read',inputSchema:{type:'object',properties:{},additionalProperties:false},execute:getRegions});
  actions.register({name:'compare_erosion',description:'Calculate county cropland annual RUSLE baseline and a named conservation scenario from packaged grids. Returns actual numeric results and limitations.',effect:'read',inputSchema:{type:'object',properties:{county:{type:'string',description:'English county name from list_regions'},scenario:{type:'string',enum:Object.keys(scenarios)}},required:['county','scenario'],additionalProperties:false},execute:runComparison});
}
