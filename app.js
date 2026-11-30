(() => {
  'use strict';
  const STORE_KEY = 'mymoney.transactions.v1';
  const LEGACY_STORE_KEY = 'ledgerly.transactions.v1';
  const CATEGORIES = {
    expense: ['Food & dining', 'Transport', 'Shopping', 'Home & bills', 'Health', 'Entertainment', 'Travel', 'Other'],
    income: ['Salary', 'Freelance', 'Investments', 'Gift', 'Other income']
  };
  const PALETTE = { 'Food & dining':'#9d9d9d', 'Home & bills':'#979797', 'Shopping':'#b4b4b4', 'Transport':'#ababab', 'Entertainment':'#c9c9c9', 'Health':'#afafaf', 'Travel':'#9f9f9f', 'Other':'#adadad' };
  const CATEGORY_ICONS = { 'Food & dining':'food', 'Home & bills':'home', 'Shopping':'bag', 'Transport':'car', 'Entertainment':'spark', 'Health':'heart', 'Travel':'plane', 'Salary':'briefcase', 'Freelance':'laptop', 'Investments':'chart', 'Gift':'gift', 'Other':'dots', 'Other income':'dots' };
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const money = value => new Intl.NumberFormat('en-NG', { style:'currency', currency:'NGN' }).format(value || 0);
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const todayISO = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const isoMonth = date => date.slice(0,7);
  const dateLabel = value => new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'}).format(new Date(`${value}T12:00:00`));
  const monthLabel = value => new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'}).format(new Date(`${value}-01T12:00:00`));
  const monthShort = value => new Intl.DateTimeFormat('en-US',{month:'short'}).format(new Date(`${value}-01T12:00:00`));
  const newId = () => (globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
  const svg = (body, cls='') => `<svg ${cls ? `class="${cls}"` : ''} viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  const icons = {
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.4"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.4"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.4"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.4"/>',
    arrows: '<path d="M7 7h12l-3-3M17 17H5l3 3"/><path d="M19 7 16 10M5 17l3-3"/>', chart: '<path d="M4 19.5V4.5M4 19.5h16"/><path d="m7 15 4-4 3 2 5-6"/><path d="M16 7h3v3"/>',
    plus:'<path d="M12 5v14M5 12h14"/>', wallet:'<rect x="3" y="6" width="18" height="14" rx="2.4"/><path d="M3 9h18M16 14h2"/><path d="M6 6V4.5A1.5 1.5 0 0 1 7.5 3H18"/>',
    'arrow-down':'<path d="M12 4v15M6 13l6 6 6-6"/>','arrow-up':'<path d="M12 20V5M6 11l6-6 6 6"/>',trend:'<path d="m4 16 5-5 4 3 7-8M15 6h5v5"/>', more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', chevron:'<path d="m7 10 5 5 5-5"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M5 20h14"/>',search:'<circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4 4"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m5 12 4 4L19 6"/>',edit:'<path d="m14 5 5 5M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"/>',trash:'<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    food:'<path d="M7 3v7M4.5 3v4.5A2.5 2.5 0 0 0 7 10h.5V3M7.5 10v11M16 3v18M16 3c2.2 1.9 3.2 4.1 3.2 6.3H16"/>',home:'<path d="m3 11 9-8 9 8M5.5 9v12h13V9M9 21v-7h6v7"/>',bag:'<path d="M4 8h16l-1 13H5L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',car:'<path d="m5 11 1.5-5h11L19 11M4 11h16v8H4zM7 19v2m10-2v2M7 14h.01M17 14h.01"/><path d="m3 11 1-3h2M21 11l-1-3h-2"/>',spark:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z"/>',heart:'<path d="M20.4 8.6c0 4.4-8.4 10.4-8.4 10.4S3.6 13 3.6 8.6a4.1 4.1 0 0 1 7.5-2.2l.9 1.1.9-1.1a4.1 4.1 0 0 1 7.5 2.2Z"/>',plane:'<path d="m3 11 18-7-7 18-3.2-7.8L3 11Z"/><path d="m10.8 14.2 4-4"/>',briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2"/>',laptop:'<rect x="5" y="4" width="14" height="12" rx="1.5"/><path d="M2.5 20h19l-2-4H4.5l-2 4Z"/>',gift:'<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M2 6h20v4H2zM12 6v15M12 6H8a2 2 0 1 1 2-2c0 1.1 2 2 2 2Zm0 0h4a2 2 0 1 0-2-2c0 1.1-2 2-2 2Z"/>',dots:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>'
  };
  $$('[data-icon]').forEach(el => { const name=el.dataset.icon; if(icons[name]) el.innerHTML=svg(icons[name]); });

  function initializeTheme() {
    const button=$('#theme-toggle');
    let saved=null;
    try { saved=localStorage.getItem('mymoney.appearance'); } catch(err) {}
    const preferred=saved==='dark'||saved==='light'?saved:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    const apply=theme=>{
      const dark=theme==='dark';document.body.dataset.theme=theme;
      button.setAttribute('aria-pressed',String(dark));button.title=dark?'Switch to light mode':'Switch to dark mode';
      button.querySelector('.theme-toggle-label').textContent=dark?'Light mode':'Dark mode';
      button.querySelector('.theme-toggle-icon').innerHTML=dark?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 15.1A8.6 8.6 0 0 1 8.9 3.3 8.7 8.7 0 1 0 20.7 15.1Z"/></svg>';
    };
    apply(preferred);
    button.addEventListener('click',()=>{const theme=document.body.dataset.theme==='dark'?'light':'dark';apply(theme);try{localStorage.setItem('mymoney.appearance',theme);}catch(err){}});
  }

  let transactions = [];
  let activeFilter = 'all';
  let showAllTransactions = false;
  let activeCategory = 'all';
  let editId = null;
  let toastTimer;
  let selectedMonth = isoMonth(todayISO());

  function loadData() {
    try {
      const saved=localStorage.getItem(STORE_KEY);
      if(saved!==null) { const parsed=JSON.parse(saved); transactions=Array.isArray(parsed)?parsed.filter(validTransaction):[]; }
      else {
        const legacy=localStorage.getItem(LEGACY_STORE_KEY);
        const legacyWasSample=localStorage.getItem(`${LEGACY_STORE_KEY}.demo`)==='true';
        if(legacy!==null&&!legacyWasSample) { const parsed=JSON.parse(legacy); transactions=Array.isArray(parsed)?parsed.filter(validTransaction):[]; }
        else transactions=[];
        persist();localStorage.removeItem(LEGACY_STORE_KEY);localStorage.removeItem(`${LEGACY_STORE_KEY}.demo`);
      }
    } catch(err) { transactions=[]; showToast('Local storage is unavailable in this browser.'); }
  }
  function validTransaction(t) { return t && typeof t.id==='string' && typeof t.description==='string' && Number.isFinite(Number(t.amount)) && Number(t.amount)>=0 && (t.type==='income'||t.type==='expense') && typeof t.date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date); }
  function persist() { try { localStorage.setItem(STORE_KEY,JSON.stringify(transactions)); } catch(err) { showToast('Could not save: browser storage may be full.'); } }
  function total(type, month=null) { return round(transactions.filter(t=>t.type===type && (!month||isoMonth(t.date)===month)).reduce((sum,t)=>sum+Number(t.amount),0)); }
  function monthTransactions(month=selectedMonth) { return transactions.filter(t=>isoMonth(t.date)===month); }
  function visibleTransactions() {
    const q=$('#search-input').value.trim().toLowerCase();
    return [...transactions].filter(t=>(activeFilter==='all'||t.type===activeFilter)&&(activeCategory==='all'||t.category===activeCategory)&&(!q||`${t.description} ${t.category} ${t.type}`.toLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date)||String(b.id).localeCompare(String(a.id)));
  }
  function categoryIcon(name) { return icons[CATEGORY_ICONS[name]||'dots']; }
  function populateCategoryControls() {
    const cats=[...new Set([...CATEGORIES.expense,...transactions.map(t=>t.category)])].sort((a,b)=>a.localeCompare(b));
    const filter=$('#category-filter'); const previous=activeCategory;
    filter.innerHTML='<option value="all">All categories</option>'+cats.map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    filter.value=cats.includes(previous)?previous:'all'; activeCategory=filter.value;
    const selector=$('#entry-category'); selector.innerHTML='';
    updateEntryCategories();
  }
  function updateEntryCategories() {
    const type=$('#entry-type').value; const select=$('#entry-category');
    const prior=select.value; select.innerHTML=CATEGORIES[type].map(c=>`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    if(CATEGORIES[type].includes(prior)) select.value=prior;
  }
  function escapeHtml(text) { return String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function renderSummary() {
    const income=total('income',selectedMonth), expense=total('expense',selectedMonth), overall=round(total('income')-total('expense'));
    $('#balance-value').textContent=money(overall); $('#income-value').textContent=money(income); $('#expense-value').textContent=money(expense);
    $('#income-count').textContent=monthTransactions().filter(t=>t.type==='income').length;
    $('#expense-count').textContent=monthTransactions().filter(t=>t.type==='expense').length;
    $('#income-change').textContent=monthLabel(selectedMonth).toUpperCase(); $('#expense-change').textContent=monthLabel(selectedMonth).toUpperCase();
    $('#balance-period-label').textContent='ALL TIME';
    $('#balance-note').textContent=transactions.length?`${money(total('income'))} in · ${money(total('expense'))} out since you started`:'Add income and expenses to begin';
    $('#spending-total').textContent=money(expense);
    const net=round(income-expense);$('#monthly-net').textContent=`${net<0?'−':'+'}${money(Math.abs(net))}`;$('#monthly-net').classList.toggle('net-negative',net<0);
    $('#today-label').textContent=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric'}).format(new Date()).toUpperCase();
  }
  function renderMonthSelector() {
    const el=$('#month-select'); const months=new Set(transactions.map(t=>isoMonth(t.date))); months.add(isoMonth(todayISO())); months.add(selectedMonth);
    const now=new Date(); for(let i=0;i<12;i++){const d=new Date(now.getFullYear(),now.getMonth()-i,1);months.add(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`);}
    const list=[...months].sort().reverse();
    el.innerHTML=list.map(m=>`<option value="${m}">${monthLabel(m)}</option>`).join(''); el.value=selectedMonth;
  }
  function renderDonut() {
    const expenses=monthTransactions().filter(t=>t.type==='expense'); const sums={}; expenses.forEach(t=>sums[t.category]=(sums[t.category]||0)+Number(t.amount));
    const sorted=Object.entries(sums).sort((a,b)=>b[1]-a[1]); const sum=sorted.reduce((n,[,v])=>n+v,0); const radius=49,circ=2*Math.PI*radius;
    let offset=0; const segs=sorted.map(([name,value])=>{const len=sum?value/sum*circ:0;const color=PALETTE[name]||'#adadad';const out=`<circle class="donut-segment" cx="60" cy="60" r="${radius}" stroke="${color}" stroke-dasharray="${Math.max(0,len-1)} ${circ-len+1}" stroke-dashoffset="${-offset}"/>`;offset+=len;return out;}).join('');
    $('#donut-chart').innerHTML=`<svg class="donut-svg" viewBox="0 0 120 120" aria-hidden="true"><circle class="donut-track" cx="60" cy="60" r="${radius}"/>${segs}</svg><div class="donut-center"><strong>${expenses.length?expenses.length:'—'}</strong><span>purchase${expenses.length===1?'':'s'}</span></div>`;
    $('#donut-chart').setAttribute('aria-label',sum?`Spending by category for ${monthLabel(selectedMonth)}`:'No expenses in this month');
    $('#category-legend').innerHTML=sorted.length?sorted.slice(0,5).map(([name,value])=>`<div class="legend-row"><span class="legend-name"><i class="legend-dot" style="background:${PALETTE[name]||'#adadad'}"></i><span class="legend-text">${escapeHtml(name)}</span></span><span class="legend-amount">${money(value)}</span></div>`).join(''):'<p class="no-categories">Nothing spent this month.<br>A little breathing room.</p>';
  }
  function renderBars() {
    const count=Number($('#range-select').value)||6; const now=new Date(); const months=[];
    for(let i=count-1;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);months.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`);}
    const data=months.map(m=>({month:m,income:total('income',m),expense:total('expense',m)})); const max=Math.max(100,...data.flatMap(x=>[x.income,x.expense]));
    const W=540,H=157,left=34,right=8,top=10,bottom=25,plotH=H-top-bottom,plotW=W-left-right;
    const step=plotW/count; const fmt=v=>v>=1000?`₦${(v/1000).toFixed(v>=10000?0:1)}k`:`₦${Math.round(v)}`;
    const lines=[0,.5,1].map(f=>{const y=top+plotH*(1-f);return `<line class="grid-line" x1="${left}" y1="${y}" x2="${W-right}" y2="${y}"/><text class="axis-label" x="0" y="${y+3}">${fmt(max*f)}</text>`;}).join('');
    const bars=data.map((d,i)=>{const center=left+step*(i+.5),bw=Math.min(13,step*.24),gap=3,ih=d.income/max*plotH,eh=d.expense/max*plotH;return `<rect class="bar-rect bar-income" x="${center-bw-gap/2}" y="${top+plotH-ih}" width="${bw}" height="${Math.max(ih,1)}" rx="3"><title>${monthLabel(d.month)} income: ${money(d.income)}</title></rect><rect class="bar-rect bar-expense" x="${center+gap/2}" y="${top+plotH-eh}" width="${bw}" height="${Math.max(eh,1)}" rx="3"><title>${monthLabel(d.month)} expenses: ${money(d.expense)}</title></rect><text class="bar-month" text-anchor="middle" x="${center}" y="${H-5}">${monthShort(d.month)}</text>`;}).join('');
    $('#bar-chart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${lines}${bars}</svg>`;
    $('#bar-chart').setAttribute('aria-label',data.map(d=>`${monthLabel(d.month)}: income ${money(d.income)}, expenses ${money(d.expense)}`).join('. '));
  }
  function renderTable() {
    const list=visibleTransactions(); $('#nav-count').textContent=transactions.length; $('#heading-count').textContent=transactions.length; $('#count-all').textContent=transactions.length;
    const visible=showAllTransactions?list:list.slice(0,8);
    $('#transaction-list').innerHTML=visible.map(t=>{
      const positive=t.type==='income'; const tint=positive?'#f3f3f3':(PALETTE[t.category]||'#e8e8e8')+'22'; const color=positive?'#6c6c6c':(PALETTE[t.category]||'#8d8d8d');
      return `<tr class="transaction-row" data-row="${escapeHtml(t.id)}"><td><div class="transaction-name"><span class="transaction-icon" style="background:${tint};color:${color}">${svg(categoryIcon(t.category))}</span><span class="transaction-title"><strong>${escapeHtml(t.description)}</strong><small>${positive?'Income':'Expense'}</small></span></div></td><td><span class="category-pill">${escapeHtml(t.category)}</span></td><td class="date-cell">${dateLabel(t.date)}</td><td class="amount-cell ${positive?'positive':'negative'}">${positive?'+':'−'}${money(t.amount)}</td><td><div class="row-actions"><button class="row-action" data-action="edit" data-id="${escapeHtml(t.id)}" aria-label="Edit ${escapeHtml(t.description)}">${svg(icons.edit)}</button><button class="row-action" data-action="delete" data-id="${escapeHtml(t.id)}" aria-label="Delete ${escapeHtml(t.description)}">${svg(icons.trash)}</button></div></td></tr>`;
    }).join('');
    const empty=list.length===0; $('#empty-state').hidden=!empty; $('.table-wrap').hidden=empty;
    if(empty){const filtered=transactions.length>0;$('#empty-title').textContent=filtered?'No matching transactions.':'A fresh page.';$('#empty-copy').textContent=filtered?'Try a different search or filter.':'Add your first transaction and your money story starts here.';$('#empty-add').hidden=filtered;}
    $('#ledger-summary').textContent=`Showing ${visible.length} of ${list.length} matching transaction${list.length===1?'':'s'}`;$('#show-all').hidden=list.length<=8;$('#show-all').textContent=showAllTransactions?'Show recent':'Show all';
  }
  function render() { populateCategoryControls(); renderMonthSelector(); renderSummary(); renderDonut(); renderBars(); renderTable(); }
  function showToast(message) { const el=$('#toast');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2400); }
  function openDialog(item=null) {
    editId=item?.id||null; $('#dialog-title').textContent=item?'Edit transaction':'Add a transaction';$('#save-entry').innerHTML=`<span class="button-icon">${svg(icons.check)}</span>${item?'Save changes':'Save transaction'}`;
    $('#entry-id').value=item?.id||'';$('#entry-description').value=item?.description||'';$('#entry-amount').value=item?.amount??'';$('#entry-date').value=item?.date||todayISO();$('#entry-type').value=item?.type||'expense';
    $$('.type-option').forEach(b=>b.classList.toggle('active',b.dataset.type===$('#entry-type').value));$('#currency-prefix').textContent='₦';updateEntryCategories();if(item)$('#entry-category').value=item.category;$('#form-error').hidden=true;
    const dialog=$('#transaction-dialog');if(!dialog.open)dialog.showModal();setTimeout(()=>$('#entry-description').focus(),60);
  }
  function closeDialog() { $('#transaction-dialog').close(); }
  function onSubmit(event) {
    event.preventDefault();const description=$('#entry-description').value.trim(),amount=Number($('#entry-amount').value),date=$('#entry-date').value,type=$('#entry-type').value,category=$('#entry-category').value;
    const error=$('#form-error');if(!description||description.length>60||!Number.isFinite(amount)||amount<=0||!date||!category){error.textContent='Add a description, a valid amount, a date, and a category.';error.hidden=false;return;}
    const existing=transactions.find(t=>t.id===editId);const item={id:editId||newId(),description,amount:round(amount),date,type,category};
    if(existing)transactions=transactions.map(t=>t.id===editId?item:t);else transactions.push(item);
    persist();closeDialog();render();showToast(existing?'Transaction updated.':'Transaction saved.');
  }
  function exportCsv() {
    if(!transactions.length){showToast('There are no transactions to export yet.');return;}
    const rows=[['Date','Description','Type','Category','Amount (NGN)'],...transactions.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(t=>[t.date,t.description,t.type,t.category,(t.type==='income'?'':'-')+Number(t.amount).toFixed(2)])];
    const csv=rows.map(row=>row.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\r\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`mymoney-transactions-${todayISO()}.csv`;a.click();URL.revokeObjectURL(url);showToast('Your transaction file is ready.');
  }
  function clearAll() { if(!transactions.length){showToast('There is no data to clear.');return;}if(!window.confirm('Clear every saved transaction from this browser? This cannot be undone.'))return;transactions=[];persist();render();showToast('All transactions cleared.'); }
  $('#add-transaction').addEventListener('click',()=>openDialog());$('#mobile-add').addEventListener('click',()=>openDialog());$('#empty-add').addEventListener('click',()=>openDialog());
  $('#dialog-close').addEventListener('click',closeDialog);$('#dialog-cancel').addEventListener('click',closeDialog);$('#transaction-dialog').addEventListener('click',e=>{if(e.target===$('#transaction-dialog'))closeDialog();});$('#transaction-form').addEventListener('submit',onSubmit);
  $$('.type-option').forEach(button=>button.addEventListener('click',()=>{$('#entry-type').value=button.dataset.type;$$('.type-option').forEach(b=>b.classList.toggle('active',b===button));updateEntryCategories();}));
  $('#transaction-list').addEventListener('click',event=>{const button=event.target.closest('[data-action]');if(!button)return;const item=transactions.find(t=>t.id===button.dataset.id);if(!item)return;if(button.dataset.action==='edit')openDialog(item);else if(window.confirm(`Delete “${item.description}”?`)){transactions=transactions.filter(t=>t.id!==item.id);persist();render();showToast('Transaction deleted.');}});
  $$('.filter-tab').forEach(button=>button.addEventListener('click',()=>{$$('.filter-tab').forEach(b=>b.classList.toggle('active',b===button));activeFilter=button.dataset.filter;renderTable();}));
  $('#search-input').addEventListener('input',renderTable);$('#category-filter').addEventListener('change',e=>{activeCategory=e.target.value;renderTable();});$('#month-select').addEventListener('change',e=>{selectedMonth=e.target.value;renderSummary();renderDonut();});$('#range-select').addEventListener('change',renderBars);$('#export-csv').addEventListener('click',exportCsv);$('#clear-data').addEventListener('click',clearAll);$('#show-all').addEventListener('click',()=>{showAllTransactions=!showAllTransactions;renderTable();});
  $('#profile-button').addEventListener('click',()=>showToast('Your finance data is stored only in this browser.'));
  document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&!$('#transaction-dialog').open)openDialog();});
  initializeTheme();loadData();render();
})();
