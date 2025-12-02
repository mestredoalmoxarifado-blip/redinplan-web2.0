
'use client'
export const dynamic = "force-dynamic";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const CURRENT_KEY = 'rp_current';

export default function Dashboard() {
  const router = useRouter();
  const user = typeof window !== 'undefined' ? localStorage.getItem(CURRENT_KEY) : null;

  const [rows, setRows] = useState([]);
  const [date, setDate] = useState('');
  const [gasto, setGasto] = useState('');
  const [valor, setValor] = useState('');
  const [salary, setSalary] = useState({ day20:'', day5:'', use20:false, use5:false });

  const storageKey = user ? `rp_data_${user}` : null;

  function formatCurrency(v){
    return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  }

  function fifthBusinessDay(year,month){
    const isBiz=d=>d.getDay()!=0 && d.getDay()!=6;
    let c=0;
    for(let d=1;d<=31;d++){
      const dt=new Date(year,month,d);
      if(dt.getMonth()!=month) break;
      if(isBiz(dt)) c++;
      if(c===5) return dt.toISOString().slice(0,10);
    }
    return "";
  }

  useEffect(()=>{
    if(!user){
      router.push('/login');
      return;
    }
    const raw = localStorage.getItem(storageKey);
    if(raw){
      const parsed = JSON.parse(raw);
      setRows(parsed.rows||[]);
      setSalary(parsed.salary||salary);
    }
  }, []);

  useEffect(()=>{
    if(!user) return;
    localStorage.setItem(storageKey, JSON.stringify({ rows, salary }));
  }, [rows,salary]);

  function addRow(e){
    e.preventDefault();
    if(!date||!gasto||!valor) return;
    const v=parseFloat(String(valor).replace(',','.'))||0;
    setRows([...rows,{id:Date.now(), date, gasto, valor:v}]);
    setDate(''); setGasto(''); setValor('');
  }

  function delRow(id){
    setRows(rows.filter(r=>r.id!==id));
  }

  function totalExpenses(){
    return rows.reduce((s,r)=>s+Number(r.valor||0),0);
  }

  function monthlyIncome(){
    let t=0;
    if(salary.use20) t+=Number(salary.day20||0);
    if(salary.use5) t+=Number(salary.day5||0);
    return t;
  }

  function remaining(){
    return monthlyIncome()-totalExpenses();
  }

  function exportCSV(){
    const header="data,gasto,valor";
    const lines=rows.map(r=>`${r.date},"${String(r.gasto).replace('"','""')}",${r.valor}`);
    const blob=new Blob([header+"\n"+lines.join("\n")],{type:'text/csv'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download='redinplan_gastos.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function summarizeByMonth(){
    const map={};
    rows.forEach(r=>{
      const key=r.date?.slice(0,7) || 'unknown';
      if(!map[key]) map[key]={gastos:0,receita:0};
      map[key].gastos+=Number(r.valor||0);
    });
    const months=Object.keys(map).sort();
    months.forEach(m=>{
      let r=0;
      if(salary.use20) r+=Number(salary.day20||0);
      if(salary.use5) r+=Number(salary.day5||0);
      map[m].receita=r;
    });
    return months.map(m=>({month:m, ...map[m]}));
  }

  function renderChart(){
    const summary=summarizeByMonth();
    if(summary.length===0) return "";
    const maxVal=Math.max(1,...summary.flatMap(s=>[s.gastos,s.receita]));
    const width=Math.min(900, Math.max(300, summary.length*90));
    const height=240;
    const pad=40;
    const barW=Math.floor((width-pad*2)/summary.length)-10;

    let svg=`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;
    summary.forEach((s,i)=>{
      const x=pad + i*(barW+12);
      const rh=Math.round((s.receita/maxVal)*(height-pad*2));
      const gh=Math.round((s.gastos/maxVal)*(height-pad*2));
      svg+=`<rect x="${x}" y="${height-pad-rh}" width="${barW}" height="${rh}" fill="#ffffff22"/>`;
      svg+=`<rect x="${x+Math.floor(barW/4)}" y="${height-pad-gh}" width="${Math.floor(barW/1.5)}" height="${gh}" fill="#ff2b2b"/>`;
      svg+=`<text x="${x+barW/2}" y="${height-pad+14}" font-size="11" fill="#ccc" text-anchor="middle">${s.month}</text>`;
    });
    svg+=`</svg>`;
    return svg;
  }

  const auto5 = fifthBusinessDay(new Date().getFullYear(), new Date().getMonth());
  const chartSVG = renderChart();

  function logout(){
    localStorage.removeItem(CURRENT_KEY);
    router.push('/login');
  }

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <img src="/img/logo.png" alt="logo" style={{width:64}} />
          <div>
            <h1>Redinplan</h1>
            <div className="muted">
              Tenho: {formatCurrency(monthlyIncome())} · Restante: {formatCurrency(remaining())}
            </div>
          </div>
        </div>
        <button className="btn outline small" onClick={logout}>Sair</button>
      </header>

      <main className="dash-main">
        <section className="salary">
          <h3>Salário</h3>
          <div className="salary-grid">
            <label>
              <input type="checkbox" checked={salary.use20}
                onChange={(e)=>setSalary({...salary, use20:e.target.checked})}/>
              Dia 20
            </label>
            <input value={salary.day20} placeholder="Valor dia 20"
              onChange={(e)=>setSalary({...salary, day20:e.target.value})}/>

            <label>
              <input type="checkbox" checked={salary.use5}
                onChange={(e)=>setSalary({...salary, use5:e.target.checked})}/>
              5º dia útil <span style={{fontSize:12,color:"#9aa3ad"}}>{auto5}</span>
            </label>
            <input value={salary.day5} placeholder="Valor 5º útil"
              onChange={(e)=>setSalary({...salary, day5:e.target.value})}/>
          </div>
        </section>

        <section className="expenses">
          <h3>Planilha</h3>

          <div className="tools-row">
            <div className="filters">
              <label>De <input type="date" id="f-from"/></label>
              <label>Até <input type="date" id="f-to"/></label>
              <button className="btn small outline" onClick={()=>{
                const f=document.getElementById('f-from').value;
                const t=document.getElementById('f-to').value;
                document.querySelectorAll('.expenses-table tbody tr').forEach(tr=>{
                  const d=tr.children[0].textContent.trim();
                  let show=true;
                  if(f && d<f) show=false;
                  if(t && d>t) show=false;
                  tr.style.display=show?'':'none';
                });
              }}>Aplicar</button>
              <button className="btn small outline" onClick={()=>{
                document.getElementById('f-from').value='';
                document.getElementById('f-to').value='';
                document.querySelectorAll('.expenses-table tbody tr').forEach(tr=>tr.style.display='');
              }}>Limpar</button>
            </div>

            <button className="btn small" onClick={exportCSV}>Exportar CSV</button>
          </div>

          <form className="add-row" onSubmit={addRow}>
            <input type="date" value={date} onChange={e=>setDate(e.target.value)}/>
            <input placeholder="Gasto" value={gasto} onChange={e=>setGasto(e.target.value)}/>
            <input placeholder="Valor" value={valor} onChange={e=>setValor(e.target.value)}/>
            <button className="btn small">Adicionar</button>
          </form>

          <table className="expenses-table">
            <thead><tr><th>Data</th><th>Gasto</th><th>Valor</th><th></th></tr></thead>
            <tbody>
              {rows.map(r=>(
                <tr key={r.id}>
                  <td>{r.date}</td>
                  <td>{r.gasto}</td>
                  <td>{formatCurrency(r.valor)}</td>
                  <td><button className="btn tiny outline" onClick={()=>delRow(r.id)}>X</button></td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td></td><td>Total</td><td>{formatCurrency(totalExpenses())}</td><td></td></tr></tfoot>
          </table>

          <div className="chart-wrap">
            <h4>Balanceamento mensal</h4>
            <div dangerouslySetInnerHTML={{__html: chartSVG}}/>
          </div>
        </section>
      </main>
    </div>
  );
}
