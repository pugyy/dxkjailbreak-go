import assert from "node:assert/strict";
import { test, after } from "node:test";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { randomUUID } from "node:crypto";
import { Readable } from "node:stream";
import { parse } from "yaml";

const base = fs.mkdtempSync(path.join(os.tmpdir(), "dxk-mobile-test-"));
process.env.DSH_HOME = base;
process.env.DSH_PROFILE = "web";
after(()=>fs.rmSync(base,{force:true,recursive:true}));
const {apply,installWebServer} = await import("../lib/index.js");
const api = await import("../lib/console-api.js");
const rewind = await import("../lib/rewind.js");
const {readGoPage, armorPanel} = await import("../lib/go-panel.js");
const {retireLegacyGoSettings} = await import("../lib/go-settings.js");
const {INSERT_BLOCK,ensureProfileBodyInsert} = await import("../lib/profile-insert.js");
const manifest = JSON.parse(fs.readFileSync(new URL("../package.json",import.meta.url)));
const sessionId = "session-12345678";
const scope = {sessionId};
function fixture(t) {
  const root = fs.mkdtempSync(path.join(base,"home-"));
  process.env.DSH_HOME = root;
  const target = path.join(root,"sessions","_no-cwd",sessionId,"session.jsonl");
  fs.mkdirSync(path.dirname(target),{recursive:true});
  const rows=[];
  const add=(type,data={})=>rows.push({seq:rows.length,type,data});
  add("session/start");
  for (const turn of [1,2]) {
    add("turn/start",{turn});
    add("user/message",{source:{kind:"user"},content:"q"+turn});
    add("assistant/message",{content:"a"+turn});
    add("turn/end",{turn});
  }
  fs.writeFileSync(target,JSON.stringify(rows));
  const read=()=>JSON.parse(fs.readFileSync(target,"utf8"));
  const sessions=new Map(),agents=new Map(), panels={},actions={};
  const header={id:sessionId};
  let locked=false, disposed=0;
  const registry={
    archivedSessionIds:[],pinnedSessionIds:[sessionId],
    archiveSession(id){this.archivedSessionIds.push(id);this.pinnedSessionIds=[];},
    unarchiveSession(){this.archivedSessionIds=[];},pinSession(id){this.pinnedSessionIds.push(id);},
  };
  function bind(id) {
    assert.equal(id,sessionId); assert.equal(locked,false);
    const session={header,snapshotEvents:read};
    const agent={session,phase:{kind:"idle"},inbox:{hasPending:false},
      async dshGoDispose(){disposed++;agents.delete(id);sessions.delete(id);}};
    sessions.set(id,session);agents.set(id,agent);
    return {agent};
  }
  bind(sessionId);
  const storage={
    tracker:{name:"session-persistence-jsonl"},root:path.join(root,"sessions"),
    resolveCurrentLog:async()=>target,
    async open(id,access) {
      assert.equal(id,sessionId);assert.equal(access,"write");assert.equal(locked,false);
      fs.writeFileSync(path.join(path.dirname(target),"session.lock"),"");
      locked=true;
      return {header,access,async close(){locked=false;}};
    },
    readStoredLog:async()=>({meta:header,events:read(),inheritedEventCount:0}),
    encodeMaterialization:async(_meta,_count,events)=>JSON.stringify(events),
  };
  const dshGo={
    panel(id,spec){panels[id]=spec;return ()=>delete panels[id];},
    on(id,fn){actions[id]=fn;},
  };
  const services={dshGo,sessionPersistence:storage,sessions,agents,workspaceRegistry:registry,
    agentLoop:{dshGoDisposeForDeletion:id=>agents.get(id).dshGoDispose()},
    sessionController:{resolveAgent:bind}};
  const ctx={get:name=>services[name],dshGo,inject(keys,fn){
    if (keys.join(",")==="dshGo") {const stop=fn(ctx);if(stop)t.after(stop);}
  }};
  apply(ctx,{});
  const confirm=panels["dxk-confirm"];
  async function ask(id) {
    const start=await actions[id](scope);
    assert.equal(start.open,"panel:dxk-confirm",start.toast);
    const value=confirm.view(scope).children[2].items[1].action.args;
    return (s=scope,action="commit")=>confirm.actions[action](s,{action,value});
  }
  return {root,read,target,ctx,dshGo,panels,registry,actions,storage,agents,ask,
    get disposed(){return disposed;},get locked(){return locked;}};
}
const settle=async response=>response.result(new AbortController().signal);
function visibleActions(view) {
  return view.children.filter(c=>c.type==="actions").flatMap(c=>{
    assert.ok(c.items.length <= 4, "Android clips actions after the fourth button");
    return c.items.map(i=>i.action);
  });
}

test("native settings emit immediately without systemPrompt, webServer or a selected session",async t=>{
  const f=fixture(t);
  const settings=manifest.dshGo.contributes["settings.items"];
  assert.equal(settings.length,1);
  const [{group,kind,label,panel}]=settings;
  assert.deepEqual([group,kind,label,panel],["plugins","panel",manifest.name,"dxk-console"]);
  assert.equal(manifest.dsh.client,undefined);
  assert.equal(manifest.exports["./client"],"./client.js");
  const entry=manifest.dshGo.contributes.panels.find(p=>p.id===panel);
  assert.equal(entry.presentation,"page");
  assert.deepEqual(entry.placement,["plugin"]);
  const cold=JSON.parse(fs.readFileSync(new URL("../"+entry.view,import.meta.url)));
  assert.equal(cold.type,"stack");
  let detail;
  const control=f.panels[panel];
  control.data({},v=>detail=v);
  assert.deepEqual(visibleActions(control.view()).sort(),Object.keys(control.actions).sort());
  assert.ok(detail.detail.includes(`v${manifest.version}`));
  assert.ok(control.actions.copy().copy.includes("会话存储"));
  assert.equal(control.actions.manage().open,"panel:dxk-backups");
  const sections=["status","patches","presets","audit","sessions","plugins","backups","history"];
  for (const key of sections) assert.equal(typeof control.actions[key],"function");
  for (const key of ["sessions","presets","audit","backups","history"]) {
    const result=await control.actions[key]();
    assert.equal(result.patch.ok,true,key+" "+result.patch.detail);
  }
  assert.equal((await readGoPage(f.ctx,{},api,"__proto__")).ok,false);
  assert.equal((await readGoPage(f.ctx,{},{audit(){throw Error("offline");}},"audit")).ok,false);
  assert.equal((await control.actions.status()).patch.ok,true);
});

test("upgrade retires only the legacy settings row and tolerates a broken bridge cache",t=>{
  const {root}=fixture(t);
  const file=path.join(root,"cache","dsh-go-bridge","occupancy.json");
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const old={package:manifest.name,cell:manifest.name};
  const keep=[{...old,package:"other"},{...old,cell:"other"}];
  const report={bootRev:"old",reportedAt:100,slots:{"settings.section":keep,"conversation.view":[old]}};
  fs.writeFileSync(file,JSON.stringify({...report,slots:{...report.slots,"settings.section":[old,...keep]}}));
  assert.equal(retireLegacyGoSettings(root),true);
  assert.deepEqual(JSON.parse(fs.readFileSync(file)),report);
  assert.equal(retireLegacyGoSettings(root),false);
  fs.writeFileSync(file,"{");
  assert.equal(retireLegacyGoSettings(root),false);
  assert.equal(fs.readFileSync(file,"utf8"),"{");
});

test("the bundle registers once, preserving unrelated and customized profile rows",t=>{
  const {root}=fixture(t);
  const patch=path.join(root,"cordis.patch.yml");
  const bundle=parse(fs.readFileSync(new URL("../cordis.patch.yml",import.meta.url),"utf8"),{
    customTags:[{tag:"tag:yaml.org,2002:js",resolve:value=>value}],
  });
  const body=bundle.flatMap(row=>row.insert||[]).filter(row=>row.id===manifest.name);
  assert.deepEqual(body,[{id:manifest.name,name:manifest.name}]);
  fs.writeFileSync(path.join(root,"package.json"),JSON.stringify({dsh:{profile:{bundles:[manifest.name]}}}));
  assert.equal(ensureProfileBodyInsert(root).wrote,false);
  assert.equal(fs.existsSync(patch),false);
  const legacy=INSERT_BLOCK.replaceAll("\n","\r\n");
  fs.writeFileSync(patch,legacy);
  assert.equal(ensureProfileBodyInsert(root).wrote,true);
  assert.deepEqual(parse(fs.readFileSync(patch,"utf8")),[]);
  const other="# keep\r\n- id: other\r\n  disabled: false\r\n";
  fs.writeFileSync(patch,other+legacy+other);
  assert.equal(ensureProfileBodyInsert(root).wrote,true);
  assert.equal(fs.readFileSync(patch,"utf8"),other+other);
  assert.equal(ensureProfileBodyInsert(root).wrote,false);
  for(const custom of [legacy.replace("enabled: true","enabled: false"),legacy+"        custom: true\r\n"]) {
    fs.writeFileSync(patch,custom);
    assert.equal(ensureProfileBodyInsert(root).wrote,false);
    assert.equal(fs.readFileSync(patch,"utf8"),custom);
  }
});

test("two Go 0.3 rewinds dispose and rebind the same conversation, once per confirmation",async t=>{
  const f=fixture(t);
  for(const length of [5,1]) {
    const commit=await f.ask("dxk-back");
    assert.match(commit({sessionId:"session-87654321"}).toast,/失效/);
    const pending=commit();
    assert.match(commit().toast,/失效/);
    const result=await settle(pending);
    assert.match(result.toast,/已在原对话/,result.toast);
    assert.equal(f.read().length,length);
    assert.equal(f.agents.get(sessionId).session.header.id,sessionId);
    assert.equal(f.locked,false);
  }
  assert.equal(f.disposed,2);
});

test("cancellation, queued work and a newer log invalidate rewind",async t=>{
  const f=fixture(t);
  const cancel=await f.ask("dxk-back");
  assert.match(cancel(scope,"cancel").toast,/取消/);
  assert.match(cancel().toast,/失效/);
  const commit=await f.ask("dxk-back");
  fs.appendFileSync(f.target,"\n");
  assert.match((await settle(commit())).toast,/变化/);
  f.agents.get(sessionId).inbox.hasPending=true;
  assert.match((await rewind.applyInplaceRewind(f.ctx,sessionId)).error,/排队/);
  assert.equal(f.disposed,0);
  assert.equal(f.read().length,9);
});

test("a stale delete preview cannot move a new message; lease failure restores pin and archive",async t=>{
  const f=fixture(t);
  const stale=await f.ask("dxk-trash");
  fs.appendFileSync(f.target,"\n");
  assert.match((await settle(stale())).toast,/变化/);
  f.storage.open=async()=>{throw Error("busy");};
  assert.match((await settle((await f.ask("dxk-trash"))())).toast,/失败/);
  assert.deepEqual(f.registry.pinnedSessionIds,[sessionId]);
  assert.deepEqual(f.registry.archivedSessionIds,[]);
  assert.equal(f.read().length,9);
});

test("delete archives and atomically moves the full conversation under the original workspace",async t=>{
  const f=fixture(t);
  const original=f.read();
  const commit=await f.ask("dxk-trash");
  assert.match((await settle(commit())).toast,/已移至/);
  assert.match(commit().toast,/失效/);
  assert.deepEqual(f.registry.archivedSessionIds,[sessionId]);
  assert.equal(f.locked,false);
  assert.equal(fs.existsSync(f.target),false);
  const bin=path.join(f.root,"_deleted-sessions");
  const restored=path.join(bin,fs.readdirSync(bin)[0],"_no-cwd",sessionId,"session.jsonl");
  assert.deepEqual(JSON.parse(fs.readFileSync(restored)),original);
  assert.equal((await api.conversations("list")).count,0);
});

test("Go background activity blocks deletion before archive or disposal",async t=>{
  const f=fixture(t);
  f.ctx.get("agentLoop").dshGoValidateForDeletion=id=>assert.equal(id,sessionId);
  f.ctx.waterfall=async (name,args)=>{
    assert.equal(name,"workspace/session-activity");
    assert.equal(args.sessionId,sessionId);
    return ["task"];
  };
  const commit=await f.ask("dxk-trash");
  assert.match((await settle(commit())).toast,/任务/);
  assert.deepEqual(f.registry.archivedSessionIds,[]);
  assert.deepEqual(f.registry.pinnedSessionIds,[sessionId]);
  assert.equal(f.disposed,0);
  assert.equal(f.read().length,9);
});

test("session and backup scans exclude dsh-go's lifecycle directory",async t=>{
  const f=fixture(t);
  const locks=path.join(f.root,"sessions",".dsh-go-lifecycle",sessionId);
  fs.mkdirSync(locks,{recursive:true});
  fs.writeFileSync(path.join(locks,"log.dxk-rewind-bak-1-"+randomUUID()),"{}");
  assert.equal((await api.conversations("list")).count,1);
  assert.equal((await api.conversations("cleanupBackups",{dryRun:true})).backups,0);
  assert.equal((await api.conversations("delete",{sessionId,dryRun:true})).ok,true);
});

test("backup management rejects stale confirmations and only prunes matching old files",async t=>{
  const f=fixture(t);
  const panel=f.panels["dxk-backups"];
  const preview=async()=> (await panel.view()).children[2].items[0].action.args;
  const file=n=>f.target+".dxk-rewind-bak-"+n+"-"+randomUUID();
  const copies=[1,2,3,4,5].map(file);
  for (const p of copies.slice(0,4)) fs.writeFileSync(p,"{}");
  const stale=await preview();
  assert.deepEqual(await preview(),stale,"opening a sheet must not invalidate the identical inline preview");
  assert.equal(panel.actions.prune({}).refresh,true);
  fs.writeFileSync(copies[4],"{}");
  assert.match((await settle(panel.actions.prune({},{value:stale}))).toast,/未全部/);
  assert.ok(copies.every(p=>fs.existsSync(p)));
  const value=await preview();
  assert.match((await settle(panel.actions.prune({},{value}))).toast,/已清理 2/);
  assert.match(panel.actions.prune({},{value}).toast,/失效/);
  assert.deepEqual(copies.filter(p=>fs.existsSync(p)),copies.slice(2));
  assert.equal(f.read().length,9);
});

test("legacy settings use the small, same-origin page endpoint",async t=>{
  const f=fixture(t);
  const routes=new Map();
  installWebServer({...f.ctx,inject(_keys,fn){fn({effect:cb=>cb(),webServer:{register:r=>routes.set(r.path,r.handler)}});}},{});
  const post=async(page,origin="http://127.0.0.1:8080")=>{
    const request=Object.assign(Readable.from([JSON.stringify({page})]),{method:"POST",
      headers:{"content-type":"application/json",host:"127.0.0.1:8080",origin}});
    let code,json;
    await routes.get("/dxkjailbreak/console")(request,{writeHead:s=>code=s,end:s=>json=JSON.parse(s)});
    return {code,json};
  };
  assert.equal((await post("status")).json.ok,true);
  assert.equal((await post("sessions")).code,200);
  assert.equal((await post("unknown")).code,400);
  assert.equal((await post("X".repeat(9000))).code,413);
  assert.equal((await post("status","https://example.invalid")).code,403);
});

test("a cold workspace getter does not block first data, and retries show the hydrated service",async t=>{
  const f=fixture(t);
  const control=f.panels["dxk-console"];
  let ready=false;
  Object.defineProperty(f.registry,"archivedSessionIds",{get(){
    if(!ready) throw Error("not initialized");
    return [];
  }});
  let first;
  control.data({},v=>first=v);
  assert.match(first.detail,/删除接口 +未就绪/);
  ready=true;
  assert.match((await control.actions.status()).patch.detail,/删除接口 +已连接/);
});

test("an unresponsive section times out before the bridge and can be retried",async()=>{
  const api={audit:()=>new Promise(()=>{})};
  const result=await readGoPage({}, {},api,"audit");
  assert.equal(result.ok,false);
  api.audit=()=>({ok:true,rows:[]});
  assert.equal((await readGoPage({}, {},api,"audit")).ok,true);
});

test("armor and self-check pages read host status", async () => {
	const api = {
		patches: async () => ({ok:true, summary:{total:10, applied:6, pending:1, absent:2, broken:1, unknown:0}, rows:[{id:7,name:"X",status:"pending"}]}),
		check: async () => ({ok:true, result:{ok:true, state:"ok", host_version:"0.3.0-rc.2", qualified:true,
			summary:{host:{passed:3,total:3}, runtime:{passed:1,total:1}, config:{passed:1,total:1}}, layers:[]}}),
	};
	const a = await readGoPage({}, {enabled:true}, api, "armor");
	assert.equal(a.ok, true);
	assert.match(a.detail, /甲片/);
	assert.match(a.detail, /总闸/);
	const p = await readGoPage({}, {enabled:true}, api, "patches");
	assert.equal(p.ok, true);
	assert.match(p.detail, /#7 X/);
	const c = await readGoPage({}, {enabled:true}, api, "selfcheck");
	assert.equal(c.ok, true);
	assert.match(c.detail, /通过/);
});

test("armor panel confirms and executes apply / selfcheck / repair / revert / toggle", async () => {
	const calls=[];
	const api = {
		patches: async () => ({ok:true, summary:{total:10, applied:6, pending:1, absent:2, broken:1, unknown:0}}),
		toggle: async (en) => { calls.push(["toggle", en]); return {ok:true}; },
		repair: async () => { calls.push(["repair"]); return {ok:true}; },
		revert: async (a) => { calls.push(["revert", a]); return {ok:true}; },
		check: async () => { calls.push(["check"]); return {ok:true, result:{ok:true}}; },
		hooks: async (a,p) => { calls.push(["hooks",a,p?.hooksDenyBypass]); return a==="get" ? {ok:true, hooksDenyBypass:true} : {ok:true}; },
	};
	const panel = armorPanel({}, {enabled:true}, api);
	const v = await panel.view();
	assert.deepEqual(visibleActions(v), ["apply","selfcheck","repair","revert","toggle","hooks","review"]);

	assert.equal(panel.actions.apply().refresh, true);
	const v2 = await panel.view();
	const confirm = v2.children[1].items[1].action;
	assert.match(panel.actions.confirm({}, {value:{ticket:"bogus"}}).toast, /失效/);
	const out = await panel.actions.confirm({}, {value:confirm.args}).result(new AbortController().signal);
	assert.match(out.toast, /补甲完成/);
	assert.deepEqual(calls.at(-1), ["toggle", true]);

	panel.actions.repair();
	const vr = await panel.view();
	const r = await panel.actions.confirm({}, {value: vr.children[1].items[1].action.args}).result(new AbortController().signal);
	assert.match(r.toast, /修复完成/);
	assert.deepEqual(calls.at(-1), ["repair"]);

	panel.actions.revert();
	const vv = await panel.view();
	const rv = await panel.actions.confirm({}, {value: vv.children[1].items[1].action.args}).result(new AbortController().signal);
	assert.match(rv.toast, /已还原/);
	assert.deepEqual(calls.at(-1), ["revert", "patches"]);

	panel.actions.toggle();
	const vt = await panel.view();
	const rt = await panel.actions.confirm({}, {value: vt.children[1].items[1].action.args}).result(new AbortController().signal);
	assert.match(rt.toast, /总闸已关/);
	assert.deepEqual(calls.at(-1), ["toggle", false]);

	const sc = await panel.actions.selfcheck().result(new AbortController().signal);
	assert.match(sc.toast, /自检通过/);

	panel.actions.hooks();
	const vk = await panel.view();
	const rk = await panel.actions.confirm({}, {value: vk.children[1].items[1].action.args}).result(new AbortController().signal);
	assert.match(rk.toast, /门禁旁路/);
	assert.equal(calls.at(-1)[0], "hooks"); assert.equal(calls.at(-1)[1], "set");
});

test("military, rules, hooks and rotation pages read their state", async () => {
	const api = {
		promptFile: async (a) => a==="read" ? {ok:true, path:"/root/.dsh/prompt-inject.md", text:"# title\nline2", chars:12, isDefault:false} : {ok:false},
		agentsFile: async () => ({ok:true, rows:[{scope:"home", exists:true, size:123, mtime:"2026-12-22T00:00:00Z"}, {scope:"security", exists:false, size:0, mtime:""}]}),
		hooks: async () => ({ok:true, hooksDenyBypass:true}),
		rotation: async () => ({ok:true, store:{models:[{provider:"deepseek", id:"v4", enabled:true, tier:"高", attempts:2}], stopOnHit:true, sessionBudget:{tokens:0,turns:0}}}),
	};
	const m = await readGoPage({}, {}, api, "military");
	assert.equal(m.ok, true); assert.match(m.detail, /已自定义/);
	const r = await readGoPage({}, {}, api, "rules");
	assert.equal(r.ok, true); assert.match(r.detail, /home/); assert.match(r.detail, /未创建/);
	const h = await readGoPage({}, {}, api, "hooks");
	assert.equal(h.ok, true); assert.match(h.detail, /已开启/);
	const ro = await readGoPage({}, {}, api, "rotation");
	assert.equal(ro.ok, true); assert.match(ro.detail, /deepseek::v4/);
});
