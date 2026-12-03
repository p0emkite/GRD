import {createClient} from "npm:@supabase/supabase-js@2.57.0";
const allowed=new Set(["https://grd.asia","https://p0emkite.github.io","http://localhost:8000","http://127.0.0.1:8000"]);
const url=Deno.env.get("SUPABASE_URL")||"",key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";
const mailKey=Deno.env.get("RESEND_API_KEY")||"",from=Deno.env.get("GRD_RECOVERY_FROM")||"";
const enabled=!!(url&&key&&mailKey&&from&&Deno.env.get("GRD_RECOVERY_ENABLED")==="true");
const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const encoder=new TextEncoder();
async function hash(value:string){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",encoder.encode(value)))).map(b=>b.toString(16).padStart(2,"0")).join("")}
const emailOf=(v:unknown)=>typeof v==="string"?v.trim().toLowerCase():"";
const validEmail=(v:string)=>v.length<=254&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v)&&!v.endsWith("@accounts.grd.example");
async function limit(s:string){const {data,error}=await admin.rpc("grd_signup_attempt",{p_client_hash:await hash("grd-recovery:"+s+":"+key)});return !error&&data===true}
async function send(to:string,subject:string,body:string){const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+mailKey,"Content-Type":"application/json"},body:JSON.stringify({from,to:[to],subject,text:body}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error("MAIL_DELIVERY_FAILED")}
function reply(origin:string,body:Record<string,unknown>,status=200){return new Response(status===204?null:JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","Vary":"Origin",...(allowed.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"apikey, authorization, content-type"}:{})}})}
Deno.serve(async req=>{
 const origin=req.headers.get("origin")||"";
 if(!allowed.has(origin))return reply(origin,{error:"지원하지 않는 요청입니다."},403);
 if(req.method==="OPTIONS")return reply(origin,{},204);
 if(req.method!=="POST")return reply(origin,{error:"지원하지 않는 요청입니다."},405);
 try{
 const raw=await req.text();if(raw.length>4096)return reply(origin,{error:"입력값을 확인하세요."},400);
 const b=JSON.parse(raw);
 if(b.action==="status")return reply(origin,{available:enabled});
 if(!enabled)return reply(origin,{error:"이메일 발송 서비스 준비 중입니다."},503);
 const ip=(req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]||"unknown").trim().slice(0,80);
 if(!await limit("ip:"+ip))return reply(origin,{error:"요청이 많습니다. 잠시 후 다시 시도하세요."},429);
 if(b.action==="verify"){
  const token=typeof b.token==="string"?b.token:"";
  if(!/^[a-f0-9]{64}$/.test(token))return reply(origin,{error:"유효하지 않은 인증 링크입니다."},400);
  const {data,error}=await admin.rpc("grd_verify_recovery_email",{p_hash:await hash("verify:"+token)});
  if(error||data!==true)return reply(origin,{error:"만료되었거나 사용할 수 없는 인증 링크입니다."},400);
  return reply(origin,{ok:true});
 }
 const email=emailOf(b.email);
 if(!validEmail(email))return reply(origin,{error:"올바른 이메일을 입력하세요."},400);
 if(!await limit("email:"+email))return reply(origin,{error:"요청이 많습니다. 잠시 후 다시 시도하세요."},429);
 if(b.action==="begin"){
  const auth=req.headers.get("authorization")||"";
  if(!auth.startsWith("Bearer "))return reply(origin,{error:"로그인이 필요합니다."},401);
  const {data:{user},error}=await admin.auth.getUser(auth.slice(7));
  if(error||!user||user.app_metadata.grd_named_account!==true)return reply(origin,{error:"로그인이 필요합니다."},401);
  const token=Array.from(crypto.getRandomValues(new Uint8Array(32))).map(b=>b.toString(16).padStart(2,"0")).join("");
  const {error:saveError}=await admin.from("grd_recovery_addresses").upsert({user_id:user.id,pending_email:email,pending_hash:await hash("verify:"+token),pending_expires_at:new Date(Date.now()+3600000).toISOString()},{onConflict:"user_id"});
  if(saveError)throw Error("RECOVERY_SAVE_FAILED");
  await send(email,"[GRD] 복구 이메일 인증","걸그룹 랜덤 디펜스 계정의 복구 이메일을 인증하세요. 링크는 1시간 동안 유효합니다. 요청하지 않았다면 무시하세요.\n\nhttps://grd.asia/account-recovery.html#verify="+token);
  return reply(origin,{ok:true});
 }
 if(b.action!=="find"&&b.action!=="reset")return reply(origin,{error:"지원하지 않는 요청입니다."},400);
 // Identical public response regardless of whether the email exists or mail delivery fails.
 try{
 const {data:row,error}=await admin.from("grd_recovery_addresses").select("user_id").eq("email",email).not("verified_at","is",null).maybeSingle();
 if(error)throw Error("RECOVERY_LOOKUP_FAILED");
 if(row){
  const {data:{user},error:userError}=await admin.auth.admin.getUserById(row.user_id);
  if(!userError&&user?.app_metadata?.grd_named_account===true&&typeof user.email==="string"){
   const username=String(user.app_metadata.grd_username||"");
   if(/^[a-z][a-z0-9_]{3,19}$/.test(username)){
    if(b.action==="find")await send(email,"[GRD] 아이디 찾기","걸그룹 랜덤 디펜스 로그인 아이디: "+username+"\n요청하지 않았다면 무시하세요.");
    else {
     const {data:link,error:linkError}=await admin.auth.admin.generateLink({type:"recovery",email:user.email});
     if(linkError||!link?.properties?.hashed_token)throw Error("RECOVERY_TOKEN_FAILED");
     await send(email,"[GRD] 비밀번호 재설정","비밀번호를 재설정하려면 아래 링크를 여세요. 요청하지 않았다면 무시하세요.\n\nhttps://grd.asia/account-recovery.html#reset="+encodeURIComponent(link.properties.hashed_token));
    }
   }
  }
 }
 }catch{console.warn("GRD recovery dispatch failed")}
 return reply(origin,{ok:true});
 }catch{console.warn("GRD recovery request failed");return reply(origin,{error:"요청을 처리하지 못했습니다. 잠시 후 다시 시도하세요."},503)}
});