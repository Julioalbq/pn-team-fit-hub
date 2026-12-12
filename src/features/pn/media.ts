import hero from '@/assets/home-hero.webp.asset.json';
import logoDark from '@/assets/pn-club-bear-white.png.asset.json';
import logoLight from '@/assets/pn-club-bear-purple.png.asset.json';
import lucas from '@/assets/lucas.webp.asset.json';
import camila from '@/assets/camila.webp.asset.json';
import julio from '@/assets/julio.webp.asset.json';
import mariana from '@/assets/mariana.webp.asset.json';
import pedro from '@/assets/pedro.webp.asset.json';
import renata from '@/assets/renata.webp.asset.json';
import pulldown from '@/assets/exercise-pulldown.webp.asset.json';
import row from '@/assets/exercise-row.webp.asset.json';
import curl from '@/assets/exercise-curl.webp.asset.json';
import meal from '@/assets/meal-lunch.webp.asset.json';
import breakfast from '@/assets/meal-breakfast.webp.asset.json';
import snack from '@/assets/meal-snack.webp.asset.json';
import dinner from '@/assets/meal-dinner.webp.asset.json';
import video from '@/assets/video-legpress.webp.asset.json';
export const media = { hero:hero.url,logoDark:logoDark.url,logoLight:logoLight.url,lucas:lucas.url,camila:camila.url,julio:julio.url,mariana:mariana.url,pedro:pedro.url,renata:renata.url,pulldown:pulldown.url,row:row.url,curl:curl.url,meal:meal.url,breakfast:breakfast.url,snack:snack.url,dinner:dinner.url,video:video.url };
/** Reference photo selected by the meal name, regardless of its position in the plan. */
export function mealImage(name:string){
 const key=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(key.includes('cafe')||key.includes('desjejum'))return media.breakfast;
 if(key.includes('almoco'))return media.meal;
 if(key.includes('jantar'))return media.dinner;
 if(key.includes('lanche')||key.includes('ceia')||key.includes('colacao'))return media.snack;
 return undefined;
}
