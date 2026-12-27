import {registerActions as localActions} from '../site-actions.js';
// The only shared operations are read-only on public packaged datasets. No credentials or user data.
export function registerActions(registry){
  localActions({register(def){registry.register({...def,availability:'bridge',callerOrigins:['*']})}});
}
