export const EMBED_ORIGIN = "https://easyfinancetools.com";
export const EMBED_TOOLS = Object.freeze({
 mortgage:{en:"Mortgage payment calculator",fr:"Calculateur hypothécaire",enPath:"/tools/mortgage-calculator",frPath:"/fr/outils/calculateur-hypothecaire"},
 tfsa:{en:"TFSA contribution room calculator",fr:"Calculateur des droits CELI",enPath:"/blog/tfsa-contribution-room-calculator",frPath:"/fr/outils/calculateur-droits-celi"},
});
export function getEmbedOptions(search=""){
 const q=new URLSearchParams(search);
 const tool=q.get("tool")==="tfsa"?"tfsa":"mortgage";
 const lang=q.get("lang")==="fr"?"fr":"en";
 return {tool,lang,attribution:q.get("credit")!=="0"};
}
export function embedPath({tool,lang,attribution=true},html=false){
 const options=getEmbedOptions(new URLSearchParams({tool,lang,credit:attribution?"1":"0"}).toString());
 return "/embed/calculator"+(html?".html":"")+"?"+new URLSearchParams({tool:options.tool,lang:options.lang,credit:options.attribution?"1":"0"}).toString();
}
export function embedMarkup(options){
 const {tool,lang,attribution}=getEmbedOptions(embedPath(options).split("?")[1]);
 const title=EMBED_TOOLS[tool][lang];
 const src=EMBED_ORIGIN+embedPath({tool,lang,attribution});
 return '<iframe src="'+src.replaceAll("&","&amp;")+'" title="'+title+'" width="100%" height="860" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" style="border:0;max-width:100%;"></iframe>';
}
