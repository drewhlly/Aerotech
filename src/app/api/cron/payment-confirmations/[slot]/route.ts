// Each Hobby schedule runs once per day. Stagger protected retries under separate paths.
export {GET} from '../route';
export const runtime='nodejs';
export const maxDuration=60;
