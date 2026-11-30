'use strict';
function calculateGoal(price,start,years,growth,annual){
 if(![price,start,years,growth,annual].every(Number.isFinite)||price<0||start<0||price>1e12||start>1e12||!Number.isInteger(years)||years<1||years>30||growth< -99||growth>100||annual< -99||annual>100)throw new Error('Проверьте данные: суммы — от 0 до 1 трлн ₽, срок — от 1 до 30 лет, ставки — от −99 до 100%.');
 const months=years*12, monthly=Math.expm1(Math.log1p(annual/100)/12), factor=Math.exp(months*Math.log1p(monthly));
 const future=price*Math.pow(1+growth/100,years),capital=start*factor,gap=Math.max(0,future-capital),annuity=monthly===0?months:Math.expm1(months*Math.log1p(monthly))/monthly;
 const raw=gap/annuity,payment=Math.ceil(raw);
 return {future,capital,gap,payment,raw,monthly,months};
}
const $=id=>document.getElementById(id),money=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n)+' ₽';
const numberValue=id=>Number($(id).value.replace(/[\s\u00a0\u202f]/g,'').replace(',','.'));
let current=null;
function yearText(n){return n+' '+(n%10===1&&n%100!==11?'год':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'года':'лет')}
function render(){
 $('years-value').textContent=yearText(Number($('years').value));$('save-status').textContent='';$('copy-fallback').hidden=true;
 try{
 const values=['price','start','years','growth','annual'].map(id=>{if($(id).value.trim()==='')throw new Error('Заполните все числовые поля, чтобы увидеть расчёт.');return numberValue(id)});
 current=calculateGoal(...values);$('results').hidden=false;$('error').hidden=true;
 $('payment').textContent=money(current.payment);$('future').textContent=money(current.future);$('capital').textContent=money(current.capital);$('gap').textContent=money(current.gap);$('enough').hidden=current.gap>0;
 }catch(e){current=null;$('results').hidden=true;$('error').hidden=false;$('error').textContent=e.message;}
}
function planText(){return `Мой финансовый план: ${$('dream').value.trim()||'Моя мечта'}\nСтоимость сегодня: ${money(numberValue('price'))}\nУже накоплено: ${money(numberValue('start'))}\nСрок: ${yearText(Number($('years').value))}\nРост цены: ${$('growth').value}% в год\nЭффективная годовая доходность: ${$('annual').value}%\nБудущая стоимость цели: ${money(current.future)}\nНакопления вырастут до: ${money(current.capital)}\nОсталось накопить: ${money(current.gap)}\nЕжемесячный взнос: ${money(current.payment)} в конце месяца\n\nРасчёт ориентировочный. Доходность не гарантирована. Без отдельного учёта налогов и комиссий.\nТвоё. Моё. Наше. — От мечты к цели\n${location.href.split(/[?#]/)[0]}`}
['price','start'].forEach(id=>$(id).addEventListener('blur',()=>{const n=numberValue(id);if($(id).value.trim()!==''&&Number.isFinite(n)&&n>=0)$(id).value=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n);}));
$('plan').addEventListener('input',render);$('plan').addEventListener('submit',e=>e.preventDefault());
$('save').addEventListener('click',async()=>{if(!current)return;const text=planText();try{await navigator.clipboard.writeText(text);$('save-status').textContent='План скопирован. Сохрани его в заметках или отправь партнёру.';}catch{const box=$('copy-fallback');box.hidden=false;box.value=text;box.focus();box.select();$('save-status').textContent='Скопируй план из поля ниже и сохрани в заметках.';}});
render();
