import React,{useState} from "react";
import {Link} from "react-router-dom";
import SEO from "../components/SEO";
import {trackEvent} from "../lib/analytics";
import {embedCopyEvent} from "../lib/conversionEvents.mjs";
import {EMBED_TOOLS,embedPath,embedMarkup} from "../lib/embedConfig.mjs";
const canonical="https://easyfinancetools.com/embed-calculators";
export default function EmbedCalculators(){
 const [tool,setTool]=useState("mortgage"),[lang,setLang]=useState("en"),[attribution,setAttribution]=useState(true),[copied,setCopied]=useState(false);
 const options={tool,lang,attribution},code=embedMarkup(options);
 const change=setter=>e=>{setter(e.target.value);setCopied(false);};
 const copy=async()=>{try{await navigator.clipboard.writeText(code);setCopied(true);const event=embedCopyEvent(options);if(event)trackEvent(event.name,event.params);}catch{setCopied(false);}};
 const field="focus-ring w-full rounded-xl border border-slate-300 bg-white p-3 dark:border-slate-700 dark:bg-slate-900";
 return <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
 <SEO title="Free Embeddable Canadian Financial Calculators" description="Add free Canadian mortgage and TFSA room calculators to your website in English or French. Responsive iframe, no signup or tracking inside the widget." canonical={canonical}/>
 <header className="max-w-3xl"><p className="eft-eyebrow">For websites and community partners</p><h1 className="eft-display mt-3 text-3xl font-extrabold sm:text-4xl">Free embeddable financial calculators</h1><p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">Give your readers practical Canadian planning tools without maintaining tax limits or mortgage formulas yourself. Our initial pilot offers two calculators in English and French, free for educational and commercial websites.</p></header>
 <section className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1fr)]">
 <div className="eft-surface space-y-5 p-5 sm:p-6"><h2 className="text-xl font-bold">Configure your calculator</h2>
 <label className="block text-sm font-semibold">Calculator<select id="embed-tool" className={field+" mt-2"} value={tool} onChange={change(setTool)}>{Object.entries(EMBED_TOOLS).map(([id,item])=><option key={id} value={id}>{item.en}</option>)}</select></label>
 <label className="block text-sm font-semibold">Language<select id="embed-language" className={field+" mt-2"} value={lang} onChange={change(setLang)}><option value="en">English (Canada)</option><option value="fr">Français (Canada)</option></select></label>
 <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={attribution} onChange={e=>{setAttribution(e.target.checked);setCopied(false);}} className="mt-1"/>Include optional EasyFinanceTools attribution and full calculator link</label>
 <label htmlFor="embed-code" className="block text-sm font-semibold">Copy this HTML into your website</label>
 <textarea id="embed-code" readOnly value={code} rows={6} spellCheck={false} className={field+" font-mono text-xs"} onFocus={e=>e.target.select()}/>
 <button type="button" onClick={copy} className="eft-brand-button w-full">{copied?"Copied":"Copy embed code"}</button>
 <p role="status" className="text-xs text-slate-600 dark:text-slate-300">{copied?"Code copied to clipboard.":"If copying is unavailable, select the code manually."}</p>
 <p className="text-sm leading-6">Paste into a custom HTML block in your CMS. The iframe has a fixed initial height; adjust the height for your layout and retain scrolling for narrow screens. Your website's content security policy must permit frames from easyfinancetools.com.</p>
 </div>
 <div className="eft-surface min-w-0 p-3 sm:p-5"><h2 className="mb-3 text-xl font-bold">Live preview</h2><iframe id="embed-preview" title={EMBED_TOOLS[tool][lang]} src={embedPath(options,true)} width="100%" height="860" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" className="block w-full rounded-xl border border-slate-200 dark:border-slate-700"/></div>
 </section>
 <section className="eft-surface mt-8 space-y-4 p-6 text-sm leading-7"><h2 className="text-xl font-bold">Designed for partners</h2><p><strong>Privacy:</strong> widgets calculate locally and load no analytics or advertising scripts. Inputs are not submitted to EasyFinanceTools or encoded in URLs. Standard hosting access logs may record the widget request; the supplied code suppresses the embedding page referrer.</p><p><strong>Free pilot:</strong> attribution is optional, with no required backlink or signup. Keep the educational disclaimer visible and do not present the output as a personalized recommendation or lending approval. The pilot may evolve; no uptime or support SLA is offered.</p><p><strong>Updates:</strong> embeds share the main website’s Canadian mortgage and TFSA calculation helpers. The mortgage widget is intentionally limited to standard monthly payments with amortization up to 25 years; the TFSA widget assumes continuous eligibility and residency.</p><p>Questions or partnership feedback? <Link to="/contact" className="font-bold text-secondary underline">Contact us</Link>. Review our <Link to="/methodology" className="underline">methodology</Link>, <Link to="/privacy" className="underline">privacy policy</Link> and <Link to="/disclaimer" className="underline">disclaimer</Link>.</p></section>
 </main>;
}
