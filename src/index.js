export default {
 async fetch(request) {
 const path = new URL(request.url).pathname;
 if(path==="/health")return Response.json({ok:true,project:"cdb",stage:"bootstrap"});
 if(path!=="/")return new Response("Não encontrado",{status:404});
 return new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Corrida das Blogueiras TURBO</title><style>*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 15%,#532047,#160d20 65%);color:#fff4fb;font:16px system-ui,sans-serif}main{max-width:600px;padding:32px;text-align:center}small{letter-spacing:.25em;color:#e6accd}h1{font:italic 600 clamp(40px,10vw,82px)/.95 Georgia,serif;margin:24px 0}strong{display:block;font:900 clamp(46px,12vw,92px)/1 system-ui;color:#f2a1cf}p{color:#dbc1d7;line-height:1.5}.tag{display:inline-block;border:1px solid #ad6b99;border-radius:40px;padding:10px 20px;font-size:12px}</style></head><body><main><small>FASHION • FANTASY • REALITY</small><h1>Corrida das Blogueiras<strong>TURBO</strong></h1><p>O novo jogo está em construção.</p><span class="tag">INFRAESTRUTURA INICIAL • CDB</span></main></body></html>`,{headers:{"content-type":"text/html; charset=utf-8","x-content-type-options":"nosniff"}});
 }
};