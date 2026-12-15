import type { ContentEntry, Section } from './types'

export const sectionLabels:Record<Section,string> = {
  profile:'Profile', expertise:'Expertise', education:'Education', experience:'Experience', leadership:'Leadership', projects:'Projects', skills:'Skills', research:'Research', certifications:'Certifications', achievements:'Achievements', social:'Social links',
}
export const sectionHelp:Record<Section,string> = {
  profile:'Hero, biography, location and contact introduction.', expertise:'Discipline or area of work with a short explanation.', education:'Academic qualification and institution details.', experience:'Professional, teaching or development experience.', leadership:'Leadership positions and organisational involvement.', projects:'Portfolio projects, technologies, status and links.', skills:'Grouped technical skills. Keep skills as an array.', research:'Research summary, interests and publications.', certifications:'Verified certifications and credentials.', achievements:'Awards, milestones and recognitions.', social:'Public contact and social profile links.',
}
export const templates:Record<Section,Record<string,unknown>> = {
  profile:{headline:'Robotics, AI and Engineering',intro:'I build systems that connect intelligence and machines.',name:'Job F C',biography:'',location:'India',email:'jobfenilchiriyankandath@gmail.com',linkedin:'https://www.linkedin.com/in/jobfc/',github:'https://github.com/jobfc'},
  expertise:{description:'',category:'Engineering'},
  education:{institution:'',qualification:'',field:'',description:'',startDate:'',endDate:'',expectedGraduation:'',location:''},
  experience:{organisation:'',position:'',category:'Development',description:'',startDate:'',endDate:'',current:true,location:''},
  leadership:{organisation:'',position:'',description:'',startDate:'',endDate:'',current:true},
  projects:{category:'',description:'',technologies:[],status:'In development',url:'',repository:'',imageUrl:''},
  skills:{group:'',skills:[]},
  research:{introduction:'',interests:[],publications:[]},
  certifications:{issuer:'',issueDate:'',credentialUrl:'',description:''},
  achievements:{organisation:'',date:'',description:'',evidenceUrl:''},
  social:{platform:'',url:'',label:'',visibility:true},
}
export function slugify(value:string){return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
export function asText(value:unknown){return typeof value==='string'?value:''}
export function asList(value:unknown):string[]{return Array.isArray(value)?value.filter((x):x is string=>typeof x==='string'):[]}
export function sectionEntries(entries:ContentEntry[],section:Section){return entries.filter(e=>e.section===section&&e.visible&&!e.deletedAt).sort((a,b)=>a.sortOrder-b.sortOrder)}
