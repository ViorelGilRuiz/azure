import {Activity, Check, ChevronRight, ListChecks, RotateCcw, ShieldCheck, Timer} from 'lucide-react';
import type {FormEvent} from 'react';
import type {dashboard} from '../lib/store';
import {objectives, type ExamKind} from '../lib/catalog';

type Dashboard=ReturnType<typeof dashboard>;
const formats=[
 {id:'mixed',label:'Mixto',description:'Practica los tres dominios con preguntas del banco de entrenamiento.',icon:ListChecks},
 {id:'independent',label:'Independiente',description:'Mide tu preparación con preguntas reservadas, revisadas y de familias nuevas.',icon:ShieldCheck},
 {id:'repeat',label:'Repetición',description:'Vuelve a resolver tu último simulacro de la misma longitud.',icon:RotateCcw},
] as const;

export function MockPanel({data,kind,count,minutes,busy,onKind,onCount,onMinutes,onStart,onResume,onReadiness}:{
 data:Dashboard; kind:ExamKind; count:number; minutes:number; busy:boolean;
 onKind:(kind:ExamKind)=>void; onCount:(count:number)=>void; onMinutes:(minutes:number)=>void;
 onStart:()=>void; onResume:(id:string)=>void; onReadiness:()=>void;
}){
 const blocking=kind==='independent'&&!data.independentAvailable.includes(count)
  ? data.reserved<count
    ? 'El banco reservado tiene '+data.reserved+' preguntas. Este formato requiere '+count+'.'
    : 'No hay suficientes preguntas reservadas, revisadas y de familias nuevas para esta longitud.'
  : kind==='repeat'&&!data.repeatAvailable.includes(count)
    ? 'Entrega primero un simulacro de '+count+' preguntas para poder repetirlo.'
    : '';
 const active=data.active.filter(attempt=>attempt.mode==='mock');
 function submit(event:FormEvent){event.preventDefault();if(!blocking&&!busy)onStart();}
 return <div className="exam-page">
  <header className="panel exam-hero">
   <div><h1>Simulacros</h1><p>Entrena con tiempo límite y revisa las respuestas después de entregar.</p></div>
   <button className="secondary" onClick={onReadiness}>Ver mi preparación <ChevronRight size={16}/></button>
  </header>
  {active.length>0&&<section className="panel exam-section"><h2>Simulacros en curso</h2><div className="actions">{active.map(attempt=><button key={attempt.id} className="secondary" disabled={busy} onClick={()=>onResume(attempt.id)}>Reanudar · {attempt.count}/{attempt.total} respondidas</button>)}</div></section>}
  <form className="panel exam-section" onSubmit={submit}>
   <fieldset className="exam-format"><legend>Tipo de simulacro</legend><div className="exam-choices">{formats.map(format=><label key={format.id} className="exam-choice">
    <input type="radio" name="mock-format" checked={kind===format.id} onChange={()=>onKind(format.id)} aria-label={format.label}/>
    <format.icon size={21} aria-hidden="true"/><strong>{format.label}</strong><span>{format.description}</span>
   </label>)}</div></fieldset>
   <div className="exam-config">
    <label>Preguntas <select value={count} onChange={event=>onCount(+event.target.value)}><option value={40}>40</option><option value={50}>50</option></select></label>
    <label>Duración (minutos) <input type="number" min="1" max="120" value={minutes||''} onChange={event=>onMinutes(+event.target.value)} required/></label>
   </div>
   {blocking&&<p className="exam-note" role="status">{blocking}</p>}
   <button className="primary" disabled={busy||!!blocking}><Timer size={17}/> Comenzar simulacro</button>
  </form>
  <p className="muted exam-footnote">La puntuación de práctica se expresa como porcentaje de aciertos. <a href="https://learn.microsoft.com/en-us/credentials/support/exam-duration-exam-experience/" target="_blank" rel="noreferrer">Duración y formato del examen oficial</a></p>
 </div>;
}

export function ReadinessPanel({stats,canMeasure,onMock,onInitial,onReview}:{
 stats:Dashboard['stats']; canMeasure:boolean; onMock:()=>void; onInitial:()=>void; onReview:()=>void;
}){
 const completed=stats.requirements.filter(requirement=>requirement.met).length;
 const ready=completed===stats.requirements.length;
 return <div className="exam-page">
  <header className="panel exam-hero">
   <div><h1>Preparación para el examen</h1><p className="exam-verdict" data-ready={ready}>{stats.verdict}</p><p>La recomendación se basa en los criterios de práctica que aparecen abajo.</p></div>
   <div className="exam-score"><Activity size={21} aria-hidden="true"/><strong>{stats.readiness}<small> / 100</small></strong><span>Indicador de práctica</span><progress aria-label="Indicador de práctica" value={stats.readiness} max={100}/></div>
  </header>
  <div className="exam-readiness-grid">
   <section className="panel exam-section"><h2>Criterios de preparación</h2><p>{completed} de {stats.requirements.length} cumplidos</p>
    <ul className="exam-checklist">{stats.requirements.map(requirement=><li key={requirement.text} data-met={requirement.met}><span>{requirement.met?<><Check size={14} aria-hidden="true"/> Cumplido</>:'Pendiente'}</span><div>{requirement.text}</div></li>)}</ul>
   </section>
   <section className="panel exam-section exam-next"><h2>Siguiente paso</h2>
    {ready?<p>Has cumplido todos los criterios de práctica. Puedes mantener el ritmo con un simulacro.</p>:!stats.total?<p>Empieza con la evaluación inicial para identificar qué temas necesitas practicar.</p>:canMeasure?<p>Haz un simulacro independiente para medir tu rendimiento con preguntas nuevas.</p>:<p>Tu prioridad de estudio es <strong>{objectives[stats.recommendation]}</strong>.</p>}
    <button className="primary" onClick={ready||canMeasure&&!!stats.total?onMock:stats.total?onReview:onInitial}>{ready?'Preparar un simulacro':!stats.total?'Ir al inicio':canMeasure?'Configurar simulacro independiente':'Ver qué reforzar'} <ChevronRight size={16}/></button>
    {!canMeasure&&<p className="exam-note">Ahora mismo no hay un simulacro independiente disponible. Puedes seguir practicando mientras se amplía el banco reservado.</p>}
    <details><summary>Cómo se calcula el indicador</summary><ul>{stats.components.map(component=><li key={component.name}>{component.name} · {component.value}/100 · peso {component.weight} %</li>)}</ul></details>
   </section>
  </div>
 </div>;
}
