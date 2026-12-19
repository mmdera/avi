const SUPABASE_URL = "https://ibsvjlxfzgskgntknqjs.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_MG2fC3TBruSki22JWsuUIg_mQhb8Tns";
const configured = !!(window.supabase && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_"));
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
let isAdmin=false, tests=[], credits=[], ledger=[], mode="login", editingId=null;
const $=id=>document.getElementById(id);
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});
const safe=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const today=()=>new Date().toISOString().slice(0,10);
const calculateReward=marks=>marks===null||marks===undefined||marks===""?0:(Number(marks)<=10.5?0:(Number(marks)>=27.5?10:Number((Number(marks)/4).toFixed(2))));
function setConnection(t){$("connection").textContent=t}
function showModal(title,sub,fields,submit){$("modalTitle").textContent=title;$("modalSub").textContent=sub;$("formFields").innerHTML=fields;$("modalSubmit").textContent=submit;$("modalError").textContent="";$("modal").classList.add("open")}
function closeModal(){$("modal").classList.remove("open")}
function field(label,name,type="text",value="",extra=""){return `<div class="field"><label>${label}</label><input name="${name}" type="${type}" value="${safe(value)}" ${extra} required></div>`}
function render(){
 const completed=tests.filter(t=>t.completed).length, scored=tests.filter(t=>t.marks!==null&&t.marks!==undefined&&t.max_marks);
 const got=scored.reduce((s,t)=>s+Number(t.marks),0), possible=scored.reduce((s,t)=>s+Number(t.max_marks),0), pct=possible?got/possible*100:0;
 const rewardForTest=t=>calculateReward(t.marks);
 const pendingTestRewards=tests.filter(t=>!t.reward_credited).reduce((sum,t)=>sum+rewardForTest(t),0);
 const creditedTestRewards=tests.filter(t=>t.reward_credited).reduce((sum,t)=>sum+rewardForTest(t),0);
 const pendingLedger=ledger.filter(e=>!e.credited).reduce((s,e)=>s+Number(e.amount||0),0);
 const transferredLedger=ledger.filter(e=>e.credited).reduce((s,e)=>s+Number(e.amount||0),0);
 const directCredits=credits.reduce((s,c)=>s+Number(c.amount||0),0);
 const totalCredited=directCredits+transferredLedger+creditedTestRewards;
 const pending=pendingLedger+pendingTestRewards;
 const totalEarned=pending+totalCredited;
 $("performance").innerHTML=`${pct.toFixed(1)}<small>%</small>`;$("profileScore").textContent=possible?pct.toFixed(1)+"%":"—%";
 $("performanceNote").textContent=scored.length?`${scored.length} test${scored.length===1?"":"s"} with marks entered`:"Based on tests with marks entered";
 $("performanceBar").style.width=Math.min(100,pct)+"%";
 $("completed").innerHTML=`${completed}<small> / ${tests.length}</small>`;$("completedBar").style.width=(tests.length?completed/tests.length*100:0)+"%";
 $("balance").textContent=money(pending);$("pendingLarge").textContent=money(pending);
 $("earned").textContent=money(totalEarned);
 if($("credited"))$("credited").textContent=money(totalCredited);
 $("credited2").textContent=money(totalCredited);
 if($("totalCreditBox"))$("totalCreditBox").textContent=money(totalCredited);
 $("scheduleCount").textContent=tests.length+" TEST"+(tests.length===1?"":"S");
 const breakAfter={"2026-12-23":"BREAK","2026-12-28":"BREAK","2027-01-02":"BREAK","2027-01-12":"BREAK"};
 $("testsBody").innerHTML=tests.length?tests.map(t=>{const reward=rewardForTest(t);return `<tr><td>${new Date(t.test_date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</td><td><strong>${safe(t.subject||"Test")}</strong><span class="syllabus-text">${safe(t.title)}</span></td><td><span class="marks">${t.marks===null||t.marks===undefined?"—":safe(t.marks)+" / "+safe(t.max_marks)}</span></td><td><b>${money(reward)}</b><span class="syllabus-text">${t.reward_credited?"Reward has been granted":"In the ledger"}</span></td><td><span class="status ${t.completed?"done":""}">${t.completed?"Completed":"Upcoming"}</span></td><td>${isAdmin?`<button class="tick-btn ${t.completed?"done":""}" title="Toggle completed" onclick="toggleTest('${t.id}',${!t.completed})">${t.completed?"✓":"○"}</button> <button class="row-action" title="Edit test" onclick="editTest('${t.id}')">✎</button> <button class="row-action" title="Delete test" onclick="deleteTest('${t.id}')">×</button>${reward>0&&!t.reward_credited?` <button class="transfer-btn" onclick="transferTestReward('${t.id}')">Move to credited →</button>`:""}`:`<span>${t.completed?"✓":"—"}</span>`}</td></tr>${breakAfter[t.test_date]?`<tr class="break-row"><td colspan="6">${breakAfter[t.test_date]}</td></tr>`:""}`}).join(""):`<tr><td colspan="6" class="empty">No tests loaded yet. Check the Supabase setup and schedule import SQL.</td></tr>`;
 const ledgerRows=ledger.slice().sort((a,b)=>b.ledger_date.localeCompare(a.ledger_date)).map(e=>`<div class="ledger-item"><div class="ledger-entry-main"><b>${safe(e.note||"Ledger balance")}</b><small>${new Date(e.ledger_date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</small></div><div class="ledger-right"><span class="amount">${money(e.amount)}</span>${e.credited?`<span class="ledger-state">CREDITED</span>`:`<span class="ledger-state pending">PENDING</span>${isAdmin?`<button class="transfer-btn" onclick="transferLedger('${e.id}')">Shift to credit →</button>`:""}`}</div></div>`).join("");
 const creditRows=credits.slice().sort((a,b)=>b.credit_date.localeCompare(a.credit_date)).map(c=>`<div class="ledger-item"><div class="ledger-entry-main"><b>${safe(c.note||"Direct credit")}</b><small>Credited · ${new Date(c.credit_date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</small></div><div class="ledger-right"><span class="amount">${money(c.amount)}</span><span class="ledger-state">CREDITED</span></div></div>`).join("");
 $("ledgerList").innerHTML=(ledgerRows+creditRows)||`<div class="empty">No ledger entries or credits yet.</div>`;
}
async function refresh(){
 if(!db){
  setConnection("Supabase client unavailable");
  $("testsBody").innerHTML='<tr><td colspan="6" class="empty">Could not connect to Supabase. Check the connection and reload.</td></tr>';
  return;
 }
 setConnection("Syncing workspace…");
 const [a,b,c]=await Promise.all([
  db.from("tests").select("*").order("test_date",{ascending:true}),
  db.from("reward_credits").select("*").order("credit_date",{ascending:false}),
  db.from("reward_ledger").select("*").order("ledger_date",{ascending:false})
 ]);
 if(a.error){
  tests=[];
  setConnection("Tests could not load: "+a.error.message);
  $("testsBody").innerHTML=`<tr><td colspan="6" class="empty">Schedule could not load: ${safe(a.error.message)}. Your saved tests have not been deleted.</td></tr>`;
 }else{
  tests=a.data||[];
  setConnection("Live workspace connected · "+tests.length+" tests");
 }
 credits=b.error?[]:(b.data||[]);
 ledger=c.error?[]:(c.data||[]);
 const rewardErrors=[b.error,c.error].filter(Boolean);
 if(rewardErrors.length) setConnection("Schedule loaded; reward data issue: "+rewardErrors.map(e=>e.message).join(" | "));
 render();
}
async function requireAdmin(){
 if(!db){showModal("Connect your workspace","Supabase client or project configuration is missing.",'<p>Check app.js configuration.</p>',"Close");return}
 const {data}=await db.auth.getSession();
 if(data.session){isAdmin=true;document.body.classList.add("is-admin");$("adminBtn").textContent="Sign out ↗";await refresh()}
 else{mode="login";showModal("Admin access","Sign in with your private administrator account.",field("EMAIL","email","email","masterminddivyansh@gmail.com")+field("PASSWORD","password","password"),"Sign in")}
}
$("adminBtn").type="button";
$("adminBtn").addEventListener("click",async e=>{
 e.preventDefault();
 try{
  if(isAdmin){
   await db.auth.signOut();isAdmin=false;document.body.classList.remove("is-admin");
   $("adminBtn").innerHTML='Admin access <span>↗</span>';await refresh();
  }else await requireAdmin();
 }catch(err){console.error("Admin access error:",err);$("modalError").textContent=err.message||"Could not open admin access";}
});
$("modalClose").onclick=closeModal;$("modal").addEventListener("click",e=>{if(e.target===$("modal"))closeModal()});
$("modalForm").onsubmit=async e=>{
 e.preventDefault();const fd=new FormData(e.target);$("modalError").textContent="";
 if(mode==="login"){const {error}=await db.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});if(error){$("modalError").textContent=error.message;return}isAdmin=true;document.body.classList.add("is-admin");$("adminBtn").textContent="Sign out ↗";closeModal();await refresh();return}
 let result;
 if(mode==="test"){
  const enteredMarks=fd.get("marks")===""?null:Number(fd.get("marks"));
  const previous=editingId?tests.find(t=>t.id===editingId):null;
  const payload={title:fd.get("title"),subject:fd.get("subject"),test_date:fd.get("test_date"),max_marks:Number(fd.get("max_marks")),marks:enteredMarks,reward_amount:calculateReward(enteredMarks),reward_credited:previous?.reward_credited||false};
  result=editingId?await db.from("tests").update(payload).eq("id",editingId):await db.from("tests").insert(payload);
 }
 if(mode==="ledger")result=await db.from("reward_ledger").insert({amount:Number(fd.get("amount")),ledger_date:fd.get("ledger_date"),note:fd.get("note"),credited:false});
 if(mode==="credit")result=await db.from("reward_credits").insert({amount:Number(fd.get("amount")),credit_date:fd.get("credit_date"),note:fd.get("note")});
 if(result?.error){$("modalError").textContent=result.error.message;return}
 closeModal();await refresh();
};
$("addTestBtn").onclick=()=>openTest();
function openTest(t=null){editingId=t?.id||null;mode="test";showModal(t?"Edit test":"Add a test","Reward: ₹10 for marks of 27.5 or above; otherwise marks ÷ 4.",field("SYLLABUS / TEST NAME","title","text",t?.title||"")+field("SUBJECT","subject","text",t?.subject||"")+`<div class="form-row">${field("DATE","test_date","date",t?.test_date||today())}${field("MAX MARKS","max_marks","number",t?.max_marks??30,'min="1"')}</div>${field("MARKS OBTAINED","marks","number",t?.marks??"",'min="0" step="0.01"')}<div class="reward-preview">AUTOMATIC REWARD <strong id="rewardPreview">${money(calculateReward(t?.marks))}</strong><small>₹10 at 27.5+ marks; otherwise marks ÷ 4</small></div>`,"Save test");const marksInput=$("formFields").querySelector('[name="marks"]');marksInput.addEventListener("input",()=>{$("rewardPreview").textContent=money(calculateReward(marksInput.value))})}
window.editTest=id=>openTest(tests.find(t=>t.id===id));
window.toggleTest=async(id,value)=>{const {error}=await db.from("tests").update({completed:value}).eq("id",id);if(error)alert(error.message);else await refresh()};
window.deleteTest=async id=>{if(confirm("Delete this test from the schedule?")){const {error}=await db.from("tests").delete().eq("id",id);if(error)alert(error.message);else await refresh()}};
window.transferTestReward=async id=>{const t=tests.find(x=>x.id===id);if(!t||t.reward_credited||t.marks===null||t.marks===undefined)return;const amount=calculateReward(t.marks);if(!confirm(`Move ${money(amount)} for ${t.subject} — ${t.title} from the ledger to Total Credited?`))return;const {error}=await db.from("tests").update({reward_credited:true}).eq("id",id).eq("reward_credited",false);if(error)alert(error.message);else await refresh()};
$("addLedgerBtn").onclick=()=>{mode="ledger";showModal("Add ledger balance","Create a pending reward entry. You can shift this exact entry into the credited total later.",field("AMOUNT (₹)","amount","number","","min=\"0.01\" step=\"0.01\"")+field("DATE","ledger_date","date",today())+field("DESCRIPTION","note","text","Reward balance"),"Add to ledger")};
$("addCreditBtn").onclick=()=>{mode="credit";showModal("Add direct credit","Record money already credited or withdrawn. Every entry adds to the total credited box.",field("AMOUNT CREDITED (₹)","amount","number","","min=\"0.01\" step=\"0.01\"")+field("DATE","credit_date","date",today())+field("DESCRIPTION","note","text","Reward credited"),"Add credit")};
window.transferLedger=async id=>{const entry=ledger.find(e=>e.id===id);if(!entry||entry.credited)return;if(!confirm(`Shift ${money(entry.amount)} from pending ledger to total credited?`))return;const {error}=await db.from("reward_ledger").update({credited:true,credited_at:new Date().toISOString()}).eq("id",id).eq("credited",false);if(error)alert(error.message);else await refresh()};
$("profileBtn").type="button";
$("profileBtn").addEventListener("click",e=>{e.preventDefault();$("profilePop").classList.toggle("open")});
$("closeProfile").type="button";
$("closeProfile").addEventListener("click",()=>$("profilePop").classList.remove("open"));
refresh();
