import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { supabase } from '@/integrations/supabase/client';
export function Attachment({path,type='image',alt='Anexo'}:{path:string;type?:string;alt?:string}){
 const [url,setUrl]=useState('');const [failed,setFailed]=useState(false);const retry=useRef(0);const resume=useRef(0);
 useEffect(()=>{let live=true;retry.current=0;resume.current=0;setUrl('');setFailed(false);if(!path){setFailed(true);return;}if(path.startsWith('blob:')||path.startsWith('https:')||path.startsWith('/')){setUrl(path);return;}
 const sign=async()=>{const {data,error}=await supabase.storage.from('team-media').createSignedUrl(path,60);if(live){setUrl(data?.signedUrl??'');if(error)setFailed(true);}};void sign();return()=>{live=false;};},[path]);
 const error=async(e:SyntheticEvent<HTMLImageElement|HTMLVideoElement|HTMLAudioElement>)=>{if(retry.current>=3||path.startsWith('blob:')||path.startsWith('https:')){setFailed(true);return;}retry.current++;if(e.currentTarget instanceof HTMLMediaElement)resume.current=e.currentTarget.currentTime;const{data,error}=await supabase.storage.from('team-media').createSignedUrl(path,60);if(error||!data?.signedUrl){setFailed(true);return;}setUrl(data.signedUrl);};
 const restore=(e:SyntheticEvent<HTMLMediaElement>)=>{if(resume.current){e.currentTarget.currentTime=resume.current;resume.current=0;}};
 if(failed)return <p className="text-xs text-muted-foreground py-3">Anexo indisponível. Verifique seu acesso à equipe.</p>;
 if(!url)return <div className="h-16 animate-pulse bg-muted rounded-lg"/>;
 return type==='video'?<video src={url} controls onError={error} onLoadedMetadata={restore} className="w-full max-h-64 rounded-lg"/>:type==='audio'?<audio src={url} controls onError={error} onLoadedMetadata={restore} className="w-full min-w-0"/>:<img src={url} alt={alt} onError={error} className="w-full max-h-64 object-cover rounded-lg"/>;
}
