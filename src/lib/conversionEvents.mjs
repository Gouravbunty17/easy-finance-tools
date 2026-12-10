// Fixed, low-cardinality conversion events. No calculator values, clipboard
// contents, contact details, messages, or external embedding URLs are accepted.
export const CONTACT_TOPICS=Object.freeze({general:"General question",partner:"Partnership or embedding",correction:"Calculator or content correction",feature:"Feature request",privacy:"Privacy request"});
export function embedCopyEvent({tool,lang,attribution}={}){
 if(!["mortgage","tfsa"].includes(tool)||!["en","fr"].includes(lang)||typeof attribution!=="boolean")return null;
 return {name:"embed_code_copy",params:{tool_name:tool==="mortgage"?"mortgage_calculator":"tfsa_room_calculator",method:"clipboard",surface:"partner_landing",language:lang,enabled:attribution}};
}
export function contactAcceptedEvents({topic,accepted,honeypot}={}){
 if(accepted!==true||honeypot||!Object.hasOwn(CONTACT_TOPICS,topic))return [];
 const params={surface:"contact_form",method:"backend_accepted",inquiry_type:topic};
 return [{name:"contact_submit_success",params},...(topic==="partner"?[{name:"partner_inquiry",params}]:[])];
}
