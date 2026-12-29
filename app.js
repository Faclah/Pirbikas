import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Isi dua nilai ini setelah membuat project Supabase. Petunjuk ada di README.md.
const SUPABASE_URL = "https://xhwcmmbgjnsobjetbqjz.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_FyrcP9_o9pSJkoRn9WSWsg_nKFu1rCQ";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

let user = null;
let transactions = [];
let transactionType = "income";
let authMode = "login";

const $ = id => document.getElementById(id);
const rupiah = value => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value || 0);
const today = () => new Date().toLocaleDateString("en-CA");

function showForm(type){
  transactionType=type;
  $("formTitle").textContent=type==="income"?"Tambah pemasukan":"Tambah pengeluaran";
  $("date").value=today();
  $("entryPanel").hidden=false;
  $("formMessage").textContent="";
  $("amount").focus();
}
$("addIncome").addEventListener("click",()=>showForm("income"));
$("addExpense").addEventListener("click",()=>showForm("expense"));
$("closeForm").addEventListener("click",()=>$("entryPanel").hidden=true);
$("search").addEventListener("input",render);

function totals(){
  const income=transactions.filter(t=>t.type==="income").reduce((s,t)=>s+Number(t.amount),0);
  const expense=transactions.filter(t=>t.type==="expense").reduce((s,t)=>s+Number(t.amount),0);
  $("income").textContent=rupiah(income);
  $("expense").textContent=rupiah(expense);
  $("balance").textContent=rupiah(income-expense);
  $("transactionCount").textContent=`${transactions.length} transaksi`;
}
function render(){
  totals();
  const q=$("search").value.toLowerCase();
  const rows=transactions.filter(t=>`${t.note} ${t.category}`.toLowerCase().includes(q));
  $("transactionList").innerHTML="";
  if(!rows.length){$("transactionList").innerHTML='<div class="empty">Tidak ada transaksi yang cocok.</div>';return;}
  rows.forEach(t=>{
    const el=document.createElement("article");el.className="transaction";
    const main=document.createElement("div");main.className="tx-main";
    const note=document.createElement("div");note.className="tx-note";note.textContent=t.note;
    const meta=document.createElement("div");meta.className="tx-meta";meta.textContent=`${t.category} · ${new Date(t.date+"T00:00:00").toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"})}`;
    main.append(note,meta);
    const right=document.createElement("div");
    const amount=document.createElement("div");amount.className=`tx-amount ${t.type==="income"?"positive":"negative"}`;amount.textContent=`${t.type==="income"?"+":"−"}${rupiah(t.amount)}`;
    const del=document.createElement("button");del.className="delete";del.textContent="Hapus";del.addEventListener("click",()=>removeTransaction(t.id));
    right.append(amount,del);el.append(main,right);$("transactionList").append(el);
  });
}
async function loadTransactions(){
  if(!user){transactions=[];render();return;}
  const {data,error}=await supabase.from("transactions").select("*").order("date",{ascending:false}).order("created_at",{ascending:false});
  if(error){alert("Gagal memuat transaksi: "+error.message);return;}
  transactions=data||[];render();
}
$("transactionForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const amount=Number($("amount").value);
  if(!Number.isFinite(amount)||amount<=0){$("formMessage").textContent="Masukkan jumlah yang valid.";return;}
  if(!user){$("formMessage").textContent="Masuk atau daftar terlebih dahulu agar transaksi tersimpan aman di cloud.";return;}
  const row={user_id:user.id,type:transactionType,amount,note:$("note").value.trim(),category:$("category").value,date:$("date").value};
  const {error}=await supabase.from("transactions").insert(row);
  if(error){$("formMessage").textContent=error.message;return;}
  e.target.reset();$("entryPanel").hidden=true;await loadTransactions();
});
async function removeTransaction(id){
  if(!confirm("Hapus transaksi ini?"))return;
  const {error}=await supabase.from("transactions").delete().eq("id",id);
  if(error){alert(error.message);return;}await loadTransactions();
}
function setAuthUI(){
  $("authBtn").textContent=user?"Keluar":"Masuk";
  if(user){$("authBtn").onclick=logout;}else{$("authBtn").onclick=()=>$("authDialog").showModal();}
}
async function logout(){await supabase.auth.signOut();user=null;transactions=[];setAuthUI();render();}
$("toggleAuth").addEventListener("click",()=>{
  authMode=authMode==="login"?"signup":"login";
  $("authTitle").textContent=authMode==="login"?"Masuk ke KasKu":"Buat akun KasKu";
  $("authSubmit").textContent=authMode==="login"?"Masuk":"Daftar";
  $("toggleAuth").textContent=authMode==="login"?"Belum punya akun? Daftar":"Sudah punya akun? Masuk";
  $("authMessage").textContent="";
});
$("authForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!supabase)return;
  const email=$("email").value.trim(),password=$("password").value;
  const result=authMode==="login"?await supabase.auth.signInWithPassword({email,password}):await supabase.auth.signUp({email,password});
  if(result.error){$("authMessage").textContent=result.error.message;return;}
  if(result.data.user && !result.data.session && authMode==="signup"){$("authMessage").textContent="Periksa email untuk konfirmasi akun, lalu masuk.";return;}
  user=result.data.user;$("authDialog").close();setAuthUI();await loadTransactions();
});
async function start(){
  if(!configured){
    $("authBtn").disabled=true;$("authBtn").textContent="Atur cloud";
    $("transactionList").innerHTML='<div class="empty">Tampilan siap. Hubungkan Supabase mengikuti petunjuk di README.md untuk mengaktifkan akun dan penyimpanan cloud.</div>';
    return;
  }
  const {data}=await supabase.auth.getSession();user=data.session?.user||null;
  supabase.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;setAuthUI();loadTransactions();});
  setAuthUI();await loadTransactions();
}
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
start();