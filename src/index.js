const SUPABASE_URL="https://upbfxzrdxvsafrcfbgiq.supabase.co";
const actions=new Set(["create","join","watch","state","ready","begin","start","draft","submit","chat","judge","pause","resume"]);
const json=(body,status=200)=>Response.json(body,{status,headers:{"cache-control":"no-store","x-content-type-options":"nosniff"}});
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
const hash=async s=>hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)));
async function game(request,env){
 if(request.method!=="POST")return json({error:"Método inválido"},405);
 const origin=request.headers.get("origin");if(origin&&origin!==new URL(request.url).origin)return json({error:"Origem inválida"},403);
 if(!env.SUPABASE_SECRET_KEY||!env.CDB_HOST_CODE)return json({error:"Servidor ainda não configurado"},503);
 if(!request.headers.get("content-type")?.includes("application/json"))return json({error:"JSON obrigatório"},415);
 if(Number(request.headers.get("content-length")||0)>50000)return json({error:"Pedido grande demais"},413);
 let a;try{const raw=await request.text();if(raw.length>50000)return json({error:"Pedido grande demais"},413);a=JSON.parse(raw);}catch{return json({error:"JSON inválido"},400)}
 if(!a||typeof a!=="object"||!actions.has(a.action))return json({error:"Ação inválida"},400);
 if(a.action==="create"&&(typeof a.host_code!=="string"||await hash(a.host_code)!==await hash(env.CDB_HOST_CODE)))return json({error:"Código de apresentadora inválido"},403);
 let token;
 if(a.action==="create"||a.action==="join")token=hex(crypto.getRandomValues(new Uint8Array(32)));
 else if(a.action!=="watch"){const bearer=request.headers.get("authorization")||"";token=bearer.slice(7);if(!bearer.startsWith("Bearer ")||!(/^[0-9a-f]{64}$/).test(token))return json({error:"Sessão inválida"},401);}
 const payload={action:a.action};for(const k of ["name","code","look","theme","mode","eligible","round","message","member_id","placement"])if(Object.hasOwn(a,k))payload[k]=a[k];if(token)payload.token_hash=await hash(token);
 const headers={"content-type":"application/json",apikey:env.SUPABASE_SECRET_KEY};if(env.SUPABASE_SECRET_KEY.startsWith("eyJ"))headers.authorization="Bearer "+env.SUPABASE_SECRET_KEY;
 let res;try{res=await fetch(SUPABASE_URL+"/rest/v1/rpc/cdb_action",{method:"POST",headers,body:JSON.stringify({a:payload})});}catch{return json({error:"Banco indisponível"},503)}
 if(!res.ok){let e;try{e=await res.json()}catch{};if(e?.code==="P0001")return json({error:e.message},400);return json({error:"Não foi possível concluir a operação"},502);}
 const state=await res.json();if(a.action==="create"||a.action==="join")state.token=token;return json(state);
}
export default {
 async fetch(request,env) {
 const path = new URL(request.url).pathname;
 if(path==="/health")return json({ok:true,project:"cdb",stage:"multiplayer-core",configured:!!(env.SUPABASE_SECRET_KEY&&env.CDB_HOST_CODE)});
 if(path==="/api/game")return game(request,env);
 if(path!=="/")return new Response("Não encontrado",{status:404});
 return new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Corrida das Blogueiras TURBO</title><style>*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 15%,#532047,#160d20 65%);color:#fff4fb;font:16px system-ui,sans-serif}main{max-width:600px;padding:32px;text-align:center}small{letter-spacing:.25em;color:#e6accd}h1{font:italic 600 clamp(40px,10vw,82px)/.95 Georgia,serif;margin:24px 0}strong{display:block;font:900 clamp(46px,12vw,92px)/1 system-ui;color:#f2a1cf}p{color:#dbc1d7;line-height:1.5}.tag{display:inline-block;border:1px solid #ad6b99;border-radius:40px;padding:10px 20px;font-size:12px}</style></head><body><main><small>FASHION • FANTASY • REALITY</small><h1>Corrida das Blogueiras<strong>TURBO</strong></h1><p>O novo jogo está em construção.</p><span class="tag">INFRAESTRUTURA INICIAL • CDB</span></main></body></html>`,{headers:{"content-type":"text/html; charset=utf-8","x-content-type-options":"nosniff"}});
 }
};