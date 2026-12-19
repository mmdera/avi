// 1. Paste your Supabase project URL and anon/publishable key below.
const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
const configured = !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
let isAdmin=false, tests=[], credits=[], mode="login", editingId=null;
const $=id=>document.getElementById(id);
const money=n=>"₹"+Number(n||0).toLocaleString("en-IN",{maximumFractionDigits:2});
const safe=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function setConnection(t){$("connection").textContent=t}
function showModal(title,sub,fields,submit,eyebrow="ADMIN WORKSPACE"){ $("modalTitle").textContent=title;$("modalSub").textContent=sub;$("modalEyebrow").textContent=eyebrow;$("formFields").innerHTML=fields;$("modalSubmit").textContent=submit;$("modalError").textContent="";$("modal").classList.add("open")}
function closeModal(){$("modal").classList.remove("open")}
function field(label,name,type="text",value="",extra=""){return `<div class="field"><label>${label}</label><input name="${name}" type="${type}" value="${safe(value)}" ${extra} required></div>`}
function render(){
 const marked=tests.filter(t=>t.completed).length, total=tests.length;
 const scored=tests.filter(t=>t.marks!==null&&t.marks!==undefined&&t.max_marks);
 const earnedMarks=scored.reduce((s,t)=>s+Number(t.marks),0), maxMarks=scored.reduce((s,t)=>s+Number(t.max_marks),0);
 const pct=maxMarks?earnedMarks/maxMarks*100:0, earned=tests.reduce((s,t)=>s+Number(t.reward_amount||0),0), credited=credits.reduce((s,c)=>s+Number(c.amount||0),0), pending=earned-credited;
 $("performance").innerHTML=`${pct.toFixed(1)}<small>%</small>`;$("profileScore").textContent=maxMarks?pct.toFixed(1)+"%":"—%";
 $("performanceNote").textContent=scored.length?`${scored.length} test${scored.length===1?"":"s"} with marks entered`:"Based on tests with marks entered";
 $("performanceBar").style.width=Math.min(100,pct)+"%";$("completed").innerHTML=`${marked}<small> / ${total}</small>`;$("completedBar").style.width=(total?marked/total*100:0)+"%";
 $("balance").textContent=money(pending);$("pendingLarge").textContent=money(pending);$("earned").textContent=money(earned);$("credited").textContent=money(credited);$("credited2").textContent=money(credited);$("scheduleCount").textContent=total+" TEST"+(total===1?"":"S");
 $("testsBody").innerHTML=tests.length?tests.map(t=>`<tr><td>${new Date(t.test_date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</td><td><strong>${safe(t.title)}</strong><span class="subject-sub">${safe(t.subject||"")}</span></td><td><span class="marks">${t.marks===null||t.marks===undefined?"—":safe(t.marks)+" / "+safe(t.max_marks)}</span></td><td>${money(t.reward_amount)}</td><td><span class="status ${t.completed?"done":""}">${t.completed?"Completed":"Upcoming"}</span></td><td>${isAdmin?`<button class="tick-btn ${t.completed?"done":""}" title="Toggle completed" onclick="toggleTest('${t.id}',${!t.completed})">${t.completed?"✓":"○"}</button> <button class="row-action" title="Edit test" onclick="editTest('${t.id}')">✎</button> <button class="row-action" title="Delete test" onclick="deleteTest('${t.id}')">×</button>`:`<span>${t.completed?"✓":"—"}</span>`}</td></tr>`).join(""):`<tr><td colspan="6" class="empty">${configured?"Your schedule will appear here once it is added.":"Connect Supabase to load your live schedule."}</td></tr>`;
 $("ledgerList").innerHTML=credits.length?credits.slice().sort((a,b)=>b.credit_date.localeCompare(a.credit_date)).map(c=>`<div class="ledger-item"><div><b>${safe(c.note||"Reward credited")}</b><small>${new Date(c.credit_date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</small></div><b>− ${money(c.amount)}</b></div>`).join(""):`<div class="empty">No reward activity yet.</div>`;
}
async function refresh(){
 if(!db){setConnection("Setup required");render();return}
 const [a,b]=await Promise.all([db.from("tests").select("*").order("test_date",{ascending:true}),db.from("reward_credits").select("*").order("credit_date",{ascending:false})]);
 if(a.error||b.error){setConnection("Connection issue");$("modalError").textContent=(a.error||b.error).message;return}
 tests=a.data||[];credits=b.data||[];setConnection("Live workspace connected");render();
}
async function requireAdmin(){if(!db){showModal("Connect your workspace","Add your Supabase URL and anon key in app.js, then follow SETUP.md.",'<p class="modal-sub">The website files are ready. Supabase is required for live, private editing.</p>',"Close");$("modalSubmit").onclick=closeModal;return}
 const {data}=await db.auth.getSession();if(data.session){isAdmin=true;document.body.classList.add("is-admin");$("adminBtn").textContent="Sign out ↗";await refresh()}else{mode="login";showModal("Admin access","Sign in with the administrator account you created in Supabase.",field("EMAIL","email","email")+field("PASSWORD","password","password"),"Sign in")}}
$("adminBtn").onclick=async()=>{if(isAdmin){await db.auth.signOut();isAdmin=false;document.body.classList.remove("is-admin");$("adminBtn").innerHTML='Admin access <span>↗</span>';await refresh()}else await requireAdmin()};
$("modalClose").onclick=closeModal;$("modal").addEventListener("click",e=>{if(e.target===$("modal"))closeModal()});
$("modalForm").onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target);$("modalError").textContent="";
 if(mode==="login"){const {error}=await db.auth.signInWithPassword({email:fd.get("email"),password:fd.get("password")});if(error){$("modalError").textContent=error.message;return}isAdmin=true;document.body.classList.add("is-admin");$("adminBtn").textContent="Sign out ↗";closeModal();await refresh()}
 if(mode==="test"){const payload={title:fd.get("title"),subject:fd.get("subject"),test_date:fd.get("test_date"),max_marks:Number(fd.get("max_marks")),marks:fd.get("marks")===""?null:Number(fd.get("marks")),reward_amount:Number(fd.get("reward_amount")||0)};const q=editingId?db.from("tests").update(payload).eq("id",editingId):db.from("tests").insert(payload);const {error}=await q;if(error){$("modalError").textContent=error.message;return}closeModal();await refresh()}
 if(mode==="credit"){const {error}=await db.from("reward_credits").insert({amount:Number(fd.get("amount")),credit_date:fd.get("credit_date"),note:fd.get("note")});if(error){$("modalError").textContent=error.message;return}closeModal();await refresh()}
};
$("addTestBtn").onclick=()=>openTest();
function openTest(t=null){editingId=t?.id||null;mode="test";const today=new Date().toISOString().slice(0,10);showModal(t?"Edit test":"Add a test",t?"Update the test details and marks.":"Add a test to the schedule. You can enter marks later.",field("TEST NAME","title","text",t?.title||"")+field("SUBJECT / CHAPTER","subject","text",t?.subject||"")+`<div class="form-row">${field("DATE","test_date","date",t?.test_date||today)}${field("MAX MARKS","max_marks","number",t?.max_marks??30,'min="1"')}</div><div class="form-row">${field("MARKS OBTAINED (OPTIONAL)","marks","number",t?.marks??"",'min="0"')}${field("REWARD EARNED (₹)","reward_amount","number",t?.reward_amount??0,'min="0" step="0.01"')}</div>`,"Save test")}
window.editTest=id=>openTest(tests.find(t=>t.id===id));
window.toggleTest=async(id,value)=>{const {error}=await db.from("tests").update({completed:value}).eq("id",id);if(error)alert(error.message);else await refresh()};
window.deleteTest=async id=>{if(confirm("Delete this test from the schedule?")){const {error}=await db.from("tests").delete().eq("id",id);if(error)alert(error.message);else await refresh()}};
$("creditBtn").onclick=()=>{mode="credit";showModal("Record a reward credit","Record an amount already withdrawn / paid to Aviyanshi.",field("AMOUNT CREDITED (₹)","amount","number","","min=\"0.01\" step=\"0.01\"")+field("DATE","credit_date","date",new Date().toISOString().slice(0,10))+field("NOTE","note","text","Reward credited"),"Save credit")};
$("profileBtn").onclick=()=>$("profilePop").classList.toggle("open");$("closeProfile").onclick=()=>$("profilePop").classList.remove("open");
refresh();
