# T33: hapus untuk semua HP, wewenang peran diperiksa server, link publik dari HP admin mana pun (di atas T32)
# pakai: python3 apply_t33.py <index-t32> <out-index>
import sys,os
src,dst=sys.argv[1:3];s=open(src,encoding='utf-8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
# ---- sinkron ----
R("throw new Error(m||('HTTP '+r.status));}return tx?","var er=new Error(m||('HTTP '+r.status));er.status=r.status;throw er;}return tx?")
R("var id=await rpc('dxo_push',{p_room:room,p_dev:devId(),p_payload:pl});","var id=await rpc('dxo_push',{p_room:room,p_dev:devId(),p_payload:pl,p_v:2});if(id&&typeof id==='object'){if(id.cut&&id.cut.length){SY.cut=SY.cut||{};SY.cut[room]=(SY.cut[room]||[]).concat(id.cut);}id=id.id;}")
R("var np=await syPush(t);if(!np){","var np=await syPush(t),ct=SY.cut&&SY.cut[rm];if(ct){delete SY.cut[rm];t=await syReset(t,ct.filter(function(x,q){return ct.indexOf(x)===q;}));}if(!np){")
R("await sySnap(t);}catch(e){if(isC","await sySnap(t);}catch(e){if(e.status===410&&t.sync){await syGone(t);continue;}if(isC")
R(" if(changed){audSrc('sinkron_masuk'"," if(SY.redraw){SY.redraw=0;changed=changed||1;}\n if(changed){audSrc('sinkron_masuk'")
R("rows.forEach(function(r){if(r.dev!==devId()){","rows.forEach(function(r){if(r.dev!==devId()||(SY.replay&&SY.replay[room])){")
R("if(rows.length<300)break;}\n","if(rows.length<300)break;}if(SY.replay)delete SY.replay[room];\n")
# ---- hapus & tempat sampah ----
i=s.index(" delTour:async function(){");j=s.index("\n addPart:function(){",i);s=s[:i]+s[j+1:]
R("  onCardStat()+\n","  onCardStat()+trCard()+\n")
R("AC.list=L;AC.at=Date.now();","AC.list=L;await trLoad();if(!same())return 0;AC.at=Date.now();")
# ---- link publik ----
R("/* T25: data link publik v2","""/* T33: boleh memperbarui link: HP pembuat link, atau Super Admin / Admin turnamen dari HP mana pun */
function pubBoss(t){var g=syOn(t)?gOf(t):null;return !!(g&&(g.role==='owner'||g.role==='admin'));}
function pubCan(t){return !!(t&&t.pub&&(pubKey(t)||pubBoss(t)));}
function pubArg(t,o){o.p_code=t.pub.code;o.p_admin=pubKey(t)||'';if(pubBoss(t)){o.p_room=t.sync.room;o.p_event=syLast(t.sync.room);}return o;}
/* T25: data link publik v2""")
R("async function pubPush(t,force){var k=pubKey(t);if(!k||!t.pub.on)return 0;var d=pubData(t),h=h32(JSON.stringify(d));if(!force&&PUB.ok[t.pub.code]===h)return 0;\n await rpc('dxo_pub_set',{p_code:t.pub.code,p_admin:k,p_name:t.name||'',p_data:d});PUB.ok",
"""async function pubPush(t,force){if(!pubCan(t)||!t.pub.on)return 0;var c=t.pub.code,d=pubData(t),h=h32(JSON.stringify(d));if(!force){if(PUB.ok[c]===h){delete PUB.due[c];return 0;}
  if(pubBoss(t)&&Object.keys(syDiff(t).ch).length)return 0;                       /* tunggu perubahan terkirim dulu supaya urutannya benar */
  if(!pubKey(t)){if(!PUB.due[c])PUB.due[c]=Date.now()+20000;if(Date.now()<PUB.due[c])return 0;}}   /* HP pembuat link didahulukan */
 delete PUB.due[c];await rpc('dxo_pub_set',pubArg(t,{p_name:t.name||'',p_data:d}));PUB.ok""")
R("var PUB={busy:false,err:'',ok:{},at:{}};","var PUB={busy:false,err:'',ok:{},at:{},due:{}};")
R("return t.pub&&t.pub.on&&pubKey(t);});if(!T.length)return;","return t.pub&&t.pub.on&&pubCan(t);});if(!T.length)return;")
R("if(!pubKey(t))return 'Diperbarui oleh HP panitia yang menyalakan link ini.';","if(!pubCan(t))return 'Diperbarui otomatis oleh HP Super Admin dan Admin.';")
R("diperbarui otomatis selama HP ini ada sinyal.","diperbarui otomatis selama ada HP Super Admin atau Admin yang membuka aplikasi dan punya sinyal.")
R("+(pubKey(t)?'<div class=\"row\" style=\"margin-top:8px\"><button class=\"ghost grow\" onclick=\"DX.pubNow()\">","+(pubCan(t)?'<div class=\"row\" style=\"margin-top:8px\"><button class=\"ghost grow\" onclick=\"DX.pubNow()\">")
R(" var code=t.pub&&t.pub.code&&pubKey(t)?t.pub.code:rndCode("," var reuse=!!(t.pub&&t.pub.code&&pubCan(t)&&DX.pubOn.fresh!==t.pub.code),code=reuse?t.pub.code:rndCode(")
R("k=pubKey(t)||rndCode(28,'abcdefghijkmnopqrstuvwxyz23456789');\n try{localStorage.setItem('dxo_padm_'+code,k);}catch(e){}","k=(reuse&&pubKey(t))||rndCode(28,'abcdefghijkmnopqrstuvwxyz23456789');\n if(!reuse)try{localStorage.setItem('dxo_padm_'+code,k);}catch(e){}")
R("catch(e){t.pub=old;save(true);toast('⚠ Gagal membuat link: '","catch(e){t.pub=old;if(reuse&&e.status===403){DX.pubOn.fresh=code;return DX.pubOn();}save(true);toast('⚠ Gagal membuat link: '")
R(" var k=pubKey(t);if(k){try{await rpc('dxo_pub_close',{p_code:t.pub.code,p_admin:k});}"," if(!pubCan(t)){toast('Hanya Super Admin atau Admin yang bisa menghentikan link ini.');return;}{try{await rpc('dxo_pub_close',pubArg(t,{}));}")
J=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'bersama.js'),encoding='utf-8').read()
i=s.index("/* ================= T31: login Google sebagai pintu utama");s=s[:i]+J+s[i:]
open(dst,'w',encoding='utf-8').write(s)
