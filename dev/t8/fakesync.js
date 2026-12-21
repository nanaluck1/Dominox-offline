/* Server Supabase tiruan (di memori) untuk menguji sinkron 2 HP tanpa internet */
module.exports=function(){const rooms={};let seq=0;const log=[];
 const h=async(route)=>{const req=route.request(),fn=req.url().split('/rpc/')[1],a=JSON.parse(req.postData()||'{}');let out=null;
  if(fn==='dxo_room_create'){rooms[a.p_room]={snap:a.p_snap,snap_event:0,ev:[]};out=null;}
  else if(fn==='dxo_room_get'){const r=rooms[a.p_room];out=r?[{snap:r.snap,snap_event:r.snap_event}]:[];}
  else if(fn==='dxo_push'){const r=rooms[a.p_room];seq++;r.ev.push({id:seq,dev:a.p_dev,payload:a.p_payload});log.push({id:seq,dev:a.p_dev,m:(a.p_payload.m||[]).map(m=>m.id+':'+m.st+':'+m.sa+'-'+m.sb)});out=seq;}
  else if(fn==='dxo_pull'){const r=rooms[a.p_room];out=r?r.ev.filter(e=>e.id>a.p_after).slice(0,a.p_limit):[];}
  else if(fn==='dxo_snap'){const r=rooms[a.p_room];if(r){r.snap=a.p_snap;r.snap_event=a.p_event;}}
  await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(out)});};
 return {h,rooms,log};};
