'use strict';
/* Benchmark demo: the Moyo family (fictional). Rudo runs Moyo Events & Catering in Harare; Tendai is a salaried engineer.
   Every section is filled: 4 months of records, papers, budgets, goals, joint book, loyalty points and a 0-100 list.
   Nothing in the demo is saved. Open it from the welcome screen or with /#demo. */

function demoState(){
  let seed=20261230;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;const pick=a=>a[Math.floor(rnd()*a.length)];const amt=(a,b)=>Math.round((a+rnd()*(b-a))*2)/2;
  const T=td(),days=185,start=add(T,-days);let n=0;const id=()=>'x'+(++n);
  const acc=[
   {id:'biz',name:'Moyo Events Business Account',owner:'biz',kind:'bank',open:5200},
   {id:'bizcard',name:'Business Visa',owner:'biz',kind:'card',open:1800,bank:'CBZ Bank',net:'Visa',ctype:'debit'},
   {id:'cash',name:'Event Cash Box',owner:'biz',kind:'cash',open:350,ccy:'USD'},
   {id:'zig',name:'Rudo purse',owner:'me',kind:'cash',open:92.5,ccy:'ZWG',rate:0.037},
   {id:'rand',name:'Rand for the Joburg trip',owner:'joint',kind:'cash',open:99,ccy:'ZAR',rate:0.055},
   {id:'rudo',name:'Rudo Personal Account',owner:'me',kind:'bank',open:1400},
   {id:'eco',name:'Rudo EcoCash Wallet',owner:'me',kind:'mobile',open:120},
   {id:'tendai',name:'Tendai Salary Account',owner:'partner',kind:'bank',open:2300},
   {id:'tcard',name:'Tendai Mastercard',owner:'partner',kind:'card',open:600,bank:'Stanbic Bank',net:'Mastercard',ctype:'debit'},
   {id:'rcard',name:'Rudo ZimSwitch',owner:'me',kind:'card',open:60,bank:'FBC Bank',net:'ZimSwitch',ctype:'prepaid'},
   {id:'ccard',name:'Travel credit card',owner:'joint',kind:'card',open:-420,bank:'CBZ Bank',net:'Mastercard',ctype:'credit',limit:2500},
   {id:'joint',name:'Moyo Joint Household Account',owner:'joint',kind:'bank',open:1900},
   {id:'jsav',name:'Moyo Family Savings',owner:'joint',kind:'savings',open:2400},
   {id:'unit',name:'Moyo Unit Trust',owner:'joint',kind:'invest',open:3000}];
  const tx=[];const T_=(date,type,amount,a,cat,note,to)=>tx.push({id:id(),date,type,amount,acc:a,cat,note,...(to?{to}:{})});
  const clients=['Harare Book Fair','St John\'s College PTA','Chiremba Church','Avondale Wedding (Chikore)','Pomona Office Year-end','Borrowdale Baby Shower','Ruwa Funeral Committee','Mt Pleasant Birthday (Dube)','Eastlea Graduation Lunch','Belgravia Corporate Breakfast'];
  for(let k=0;k<=days;k++){const d=add(start,k),dt=pd(d),wd=dt.getDay(),dom=dt.getDate();
    if((wd===6||wd===5)&&rnd()<.75)T_(d,'in',amt(380,1900),'biz','Client payment',pick(clients)+' catering');
    if(wd===3&&rnd()<.35)T_(d,'in',amt(120,420),'cash','Sales','Market stall: pies and drinks');
    if((wd===4||wd===5)&&rnd()<.7)T_(d,'out',amt(140,620),rnd()<.6?'biz':'bizcard','Stock & supplies',pick(['Meat and chicken from Bon Marche','Vegetables at Mbare Musika','Gas refill and charcoal','Disposable plates and cups','Rice, flour and oil (bulk)']));
    if(wd===6&&rnd()<.6)T_(d,'out',amt(40,95),'bizcard','Fuel & transport','Delivery van fuel');
    if(dom===28)T_(d,'out',1350,'biz','Salaries & wages','Kitchen staff wages (3)');
    if(dom===1)T_(d,'tr',800,'biz','Transfer',"Rudo's monthly salary from the business",'rudo');
    if(dom===25)T_(d,'in',1650,'tendai','Salary','Monthly salary');
    if(dom===26)T_(d,'tr',900,'tendai','Transfer','Household share into joint account','joint');
    if(dom===2)T_(d,'tr',450,'rudo','Transfer','Household share into joint account','joint');
    if(dom===3)T_(d,'out',650,'joint','Rent','House rent, Greendale');
    if(dom===5)T_(d,'out',amt(70,105),'joint','Utilities','ZESA tokens and water bill');
    if(dom===7)T_(d,'out',45,'joint','Airtime & data','Home fibre internet');
    if(wd===0)T_(d,'out',amt(85,160),'joint','Groceries','Weekly shop at OK Mart');
    if(wd===2&&rnd()<.5)T_(d,'out',amt(12,35),'eco','Airtime & data','Airtime and data bundle');
    if(wd===1&&rnd()<.7)T_(d,'out',amt(25,55),'tcard','Fuel & transport','Fuel for the Corolla');
    if(wd===5&&rnd()<.4)T_(d,'out',amt(28,70),pick(['tcard','rudo']),'Dining out',pick(['Date night at Amanzi','Pizza Friday with the kids','Coffee and cake at Café Nush']));
    if(rnd()<.06)T_(d,'out',amt(15,60),'rudo','Household',pick(['Cleaning supplies','Kitchen towels and soap','Garden seedlings']));
    if(rnd()<.03)T_(d,'out',amt(30,90),'rudo','Medical',pick(['Pharmacy: cold and flu','Clinic visit for Tanaka']));
    if(dom===15)T_(d,'out',4.5,'biz','Bank charges','Monthly account fees');
    if(dom===20||dom===6)T_(d,'tr',900,'biz','Transfer','Business Visa card repayment','bizcard');
    if(dom===4||dom===18)T_(d,'tr',45,'rudo','Transfer','EcoCash top-up','eco');
    if(dom===27)T_(d,'tr',260,'tendai','Transfer','Mastercard repayment','tcard');
    if(dom===27)T_(d,'tr',250,'tendai','Transfer','Monthly savings','jsav');
    if(dom===9||dom===23)T_(d,'tr',60,'rudo','Transfer','Card load: FBC Bank Rudo ZimSwitch','rcard');
    if(wd===4&&rnd()<.5)T_(d,'out',amt(12,40),'rcard',pick(['Groceries','Dining out','Household']),pick(['Spar top-up shop','Chicken Inn lunch','Pick n Pay basics']));
    if(dom===12)T_(d,'out',amt(60,180),'ccard','Fuel & transport','Fuel and tolls on the Bulawayo road');
    if(dom===20)T_(d,'tr',120,'joint','Transfer','Credit card repayment','ccard');
    if(dom===2)T_(d,'tr',120,'rudo','Transfer','Monthly savings','jsav');
    if(dom===26)T_(d,'tr',150,'tendai','Transfer','Unit trust debit order','unit');
    if(dom===16)T_(d,'out',amt(150,350),'biz','Investments','Business unit trust top-up');
    if(dom===10&&dt.getMonth()===0)T_(d,'out',1200,'joint','School fees','Term 1 school fees (2 children)');
    if(dom===12&&k>60&&k<70)T_(d,'out',210,'tendai','School fees','Uniforms and stationery');
  }
  if(!tx.some(t=>t.date===T)){T_(T,'out',46.5,'joint','Groceries','Bread, milk and eggs');T_(T,'in',950,'biz','Client payment','Belgravia Corporate Breakfast catering')}
  const L=(d,q,p)=>({d,q,p});
  const docs=[
   {id:id(),kind:'quote',logo:'yumi',from:'Yumi Chikafu Food Preps',no:'Q-0011',client:'Harare Book Fair',contact:'events@hbf.example',date:add(T,-3),due:add(T,11),tax:0,status:'Sent',notes:'50% deposit confirms the booking. Prices valid for 14 days.',items:[L('Lunch buffet, 120 guests',120,14.5),L('Tea and scones, two sessions',240,2.5),L('Serving staff',6,35)]},
   {id:id(),kind:'quote',logo:'garnish',from:'Garnish Hospitality Consultants',no:'Q-0010',client:'Avondale Wedding (Chikore)',contact:'+263 77 000 1111',date:add(T,-9),due:add(T,5),tax:0,status:'Accepted',notes:'Includes tasting for two.',items:[L('Wedding dinner, 3 courses',180,22),L('Cake table styling',1,150),L('Waiters and barmen',10,40)]},
   {id:id(),kind:'quote',logo:'chikafu',from:'Chikafu',no:'Q-0009',client:'Pomona Office Year-end',contact:'hr@pomona.example',date:add(T,-20),due:add(T,-6),tax:0,status:'Declined',notes:'',items:[L('Braai platters',60,12),L('Drinks package',60,6)]},
   {id:id(),kind:'quote',logo:'none',from:'Moyo Events & Catering',no:'Q-0012',client:'Eastlea Graduation Lunch',contact:'',date:T,due:add(T,14),tax:0,status:'Draft',notes:'',items:[L('Graduation lunch boxes',85,9),L('Juice and water',85,1.5)]},
   {id:id(),kind:'invoice',logo:'garnish',from:'Garnish Hospitality Consultants',no:'INV-0021',client:'Avondale Wedding (Chikore)',contact:'+263 77 000 1111',date:add(T,-4),due:add(T,10),tax:0,status:'Part paid',paid:2500,notes:'Balance due 7 days before the wedding.',items:[L('Wedding dinner, 3 courses',180,22),L('Cake table styling',1,150),L('Waiters and barmen',10,40)]},
   {id:id(),kind:'invoice',logo:'yumi',from:'Yumi Chikafu Food Preps',no:'INV-0020',client:"St John's College PTA",contact:'pta@stjohns.example',date:add(T,-15),due:add(T,-1),tax:0,status:'Overdue',paid:0,notes:'Bank transfer to Moyo Events Business Account.',items:[L('Sports day lunch packs',300,4.5),L('Bottled water',300,0.8)]},
   {id:id(),kind:'invoice',logo:'chikafu',from:'Chikafu',no:'INV-0019',client:'Chiremba Church',contact:'',date:add(T,-22),due:add(T,-8),tax:0,status:'Paid',paid:1180,notes:'',items:[L('Harvest Sunday meal',200,5.5),L('Hire of urns and chafing dishes',1,80)]},
   {id:id(),kind:'invoice',logo:'none',from:'Moyo Events & Catering',no:'INV-0018',client:'Borrowdale Baby Shower',contact:'',date:add(T,-30),due:add(T,-16),tax:0,status:'Paid',paid:640,notes:'',items:[L('High tea for 40',40,16)]},
   {id:id(),kind:'invoice',logo:'none',from:'Moyo Events & Catering',no:'INV-0022',client:'Belgravia Corporate Breakfast',contact:'admin@belgravia.example',date:add(T,-1),due:add(T,13),tax:15,status:'Unpaid',paid:0,notes:'VAT included at 15%.',items:[L('Full breakfast buffet',55,12),L('Coffee station',1,90)]}];
  const recv=[
   {id:id(),supplier:'Bon Marche Wholesale',desc:'Chicken and beef for the wedding (180 guests)',amount:1260,date:add(T,-2),valid:add(T,5),status:'Accepted',owner:'biz'},
   {id:id(),supplier:'Party Hire Zimbabwe',desc:'Marquee, 20 tables, 180 chairs',amount:890,date:add(T,-3),valid:add(T,10),status:'Pending',owner:'biz'},
   {id:id(),supplier:'Sunny Solar',desc:'5kVA inverter and batteries for the house',amount:3450,date:add(T,-12),valid:add(T,18),status:'Pending',owner:'joint'},
   {id:id(),supplier:'Greendale Motors',desc:'Corolla service and two tyres',amount:285,date:add(T,-25),valid:add(T,-5),status:'Paid',owner:'partner'},
   {id:id(),supplier:'Print Hub Avondale',desc:'500 menus and table cards',amount:160,date:add(T,-6),valid:add(T,8),status:'Declined',owner:'biz'}];
  const budgets=[['Groceries',560,'joint'],['Rent',650,'joint'],['Utilities',110,'joint'],['Fuel & transport',320,'All'],['Airtime & data',110,'All'],['Dining out',140,'All'],['Stock & supplies',2400,'biz'],['Salaries & wages',1400,'biz'],['Household',90,'me']].map(([cat,limit,owner])=>({id:id(),cat,limit,owner}));
  const goals=[{id:id(),name:'Emergency fund (3 months)',target:9000,saved:5400,due:add(T,240),owner:'joint'},{id:id(),name:'Second-hand delivery truck',target:14000,saved:3900,due:add(T,420),owner:'biz'},{id:id(),name:'Term 2 school fees',target:1200,saved:780,due:add(T,95),owner:'joint'},{id:id(),name:'Family holiday in Kariba',target:1600,saved:1600,due:add(T,30),owner:'joint'},{id:id(),name:'Commercial kitchen equipment',target:6500,saved:1250,due:add(T,300),owner:'biz'}];
  const set={theme:'auto',accent:'lime',cur:'USD',company:'Moyo Events & Catering',phone:'+263 77 000 0000',logo:'none',email:'hello@moyoevents.example',address:'14 Greendale Avenue, Harare',pay:'Account name: Moyo Events & Catering\nBank: Demo Bank\nAccount no: 0000 0000 0000',signer:'Rudo Moyo',wa:'',names:{biz:'Moyo Events',me:'Rudo Moyo',partner:'Tendai Moyo',joint:'Joint'}};
  /* accounts payable: supplier invoices received and expenses still to pay */
  const pb=(o)=>({id:id(),ref:'',notes:'',paid:0,pays:[],kind:'bill',...o});
  const bm=recv.find(r=>r.supplier==='Bon Marche Wholesale');
  const payables=[
   pb({supplier:'Bon Marche Wholesale',ref:'BM-20931',desc:'Chicken and beef for the Chikore wedding (180 guests)',cat:'Stock & supplies',amount:1260,date:add(T,-1),due:add(T,13),owner:'biz',from:bm.id}),
   pb({supplier:'Avondale Print Shop',ref:'AP-118',desc:'Menus and table cards, Eastlea graduation lunch',cat:'Stock & supplies',amount:320,date:add(T,-20),due:add(T,-6),owner:'biz',paid:100,pays:[{date:add(T,-14),amount:100,acc:'biz'}]}),
   pb({supplier:'Harare Linen Hire',ref:'HLH-0457',desc:'Table linen for the St John\'s College PTA dinner',cat:'Stock & supplies',amount:210,date:add(T,-55),due:add(T,-41),owner:'biz'}),
   pb({supplier:'Sunrise Gas Supplies',ref:'SG-3302',desc:'Two 48 kg gas refills for the kitchen',cat:'Stock & supplies',amount:168,date:add(T,-9),due:add(T,5),owner:'biz'}),
   pb({supplier:'St Mary\'s Junior School',ref:'FEES-T1-27',desc:'Term 1 2027 school fees for Tanaka',cat:'School fees',amount:1150,date:add(T,-15),due:add(T,18),owner:'joint'}),
   pb({kind:'expense',supplier:'Dr Chirwa\'s rooms',desc:'Balance on Tanaka\'s clinic visit',cat:'Medical',amount:45,date:add(T,-1),due:add(T,6),owner:'me'}),
   pb({kind:'expense',supplier:'Mr Phiri (mechanic)',desc:'Brake pads fitted, pay on Friday',cat:'Fuel & transport',amount:95,date:add(T,-3),due:add(T,2),owner:'partner'}),
   pb({kind:'expense',supplier:'Glen View Methodist Church',desc:'Building fund pledge, December',cat:'Church pledge',amount:100,date:add(T,-10),due:add(T,1),owner:'joint'}),
   pb({supplier:'Greenfield Butchery',ref:'GB-552',desc:'Goat meat for the Avondale wedding',cat:'Stock & supplies',amount:640,date:add(T,-40),due:add(T,-10),owner:'biz',paid:640,pays:[{date:add(T,-12),amount:640,acc:'biz'}]})];
  bm.bill=payables[0].id;
  set.xcats={out:['Church pledge'],in:[]};
  set.bankColors={'CBZ Bank':'#13284f','Stanbic Bank':'#0f5fb3','FBC Bank':'#c0174d'};
  set.targets={rev:11500,exp:6400,inv:450,sav:500};
  for(let k=0;k<6;k++){const d=new Date();d.setDate(20);d.setMonth(d.getMonth()-k);const ds_=ds(d);if(ds_<=T)(goals[0].log=goals[0].log||[]).push({date:ds_,amount:k%2?100:150})}
  return {sample:false,set,accounts:acc,tx,docs,recv,budgets,goals,payables};
}
function demoHundred(){const T=td(),c=(k,o)=>({id:'h'+uid(),cat:k,done:false,created:new Date(Date.now()-(60-o.n)*36e5*30).toISOString(),...o});let i=0;const N=()=>++i;
  return [
   c('you',{n:N(),title:'Anniversary dinner with Tendai',date:add(T,6),time:'19:00',remind:'1440',place:'Amanzi Restaurant, Highlands',notes:'Book the garden table.'}),
   c('you',{n:N(),title:"Tanaka's school prize-giving",date:add(T,9),time:'10:00',remind:'60',place:"St John's College hall"}),
   c('you',{n:N(),title:'Run the Harare half marathon',date:add(T,74),time:'06:00',remind:'10080',notes:'Train 3 times a week.'}),
   c('you',{n:N(),title:'Weekend away in Nyanga',date:add(T,45),time:'08:00',remind:'1440',place:'Troutbeck Resort'}),
   c('you',{n:N(),title:'Visit Gogo in Masvingo',date:add(T,18),time:'07:30',remind:'1440'}),
   c('you',{n:N(),title:'Finish food safety course',date:add(T,30),time:'17:00',remind:'1440',notes:'Two modules left.'}),
   c('you',{n:N(),title:'Learn to bake wedding cakes',date:add(T,60),time:'14:00',remind:'10080'}),
   c('you',{n:N(),title:'Dental check-up for the family',date:add(T,-3),time:'09:00',remind:'1440',done:true,doneAt:new Date(Date.now()-3*864e5).toISOString()}),
   c('you',{n:N(),title:'Read 12 books this year',date:add(T,360),time:'20:00',remind:''}),
   c('you',{n:N(),title:'Host Christmas lunch for the extended family',date:add(T,-5),time:'12:00',remind:'1440',done:true,doneAt:new Date(Date.now()-5*864e5).toISOString()}),
   c('you',{n:N(),title:'Driving lessons for Rudo',date:add(T,12),time:'15:00',remind:'60',place:'Avondale Driving School'}),
   c('money',{n:N(),title:'Solar backup for the house (5kVA)',price:3450,qty:1,fees:180,saved:1900,by:add(T,120),checked:add(T,-12),link:'Quote from Sunny Solar'}),
   c('money',{n:N(),title:'Commercial gas stove, 6 burners',price:1180,qty:1,fees:60,saved:600,by:add(T,90),checked:add(T,-20),link:'Catering Equipment Zimbabwe'}),
   c('money',{n:N(),title:'Chafing dishes for events',price:65,qty:12,fees:25,saved:400,by:add(T,60),checked:add(T,-8)}),
   c('money',{n:N(),title:'Laptop for the business',price:890,qty:1,fees:0,saved:890,by:add(T,-2),checked:add(T,-30),done:true,doneAt:new Date(Date.now()-2*864e5).toISOString()}),
   c('money',{n:N(),title:'School shoes and uniforms (Term 2)',price:95,qty:2,fees:0,saved:60,by:add(T,85),checked:add(T,-5)}),
   c('money',{n:N(),title:'Delivery truck deposit',price:4200,qty:1,fees:350,saved:3900,by:add(T,200),checked:add(T,-140),link:'Greendale Motors'}),
   c('money',{n:N(),title:'Kariba houseboat weekend',price:320,qty:4,fees:120,saved:1400,by:add(T,30),checked:add(T,-10)}),
   c('money',{n:N(),title:'Borehole for the house',price:2800,qty:1,fees:250,saved:500,by:add(T,330),checked:add(T,-45),link:'Three drilling quotes'}),
   c('money',{n:N(),title:'Life cover for both of us',price:38,qty:12,fees:0,saved:114,by:add(T,90),checked:add(T,-3),notes:'Monthly premium for a year.'}),
   c('money',{n:N(),title:'Branded aprons for staff',price:14,qty:10,fees:15,saved:155,by:add(T,-10),checked:add(T,-40),done:true,doneAt:new Date(Date.now()-10*864e5).toISOString()}),
   c('god',{n:N(),title:'Healing for Gogo',prayer:'Lord, restore Gogo\'s strength and give the doctors wisdom.',scripture:'Jeremiah 30:17',started:add(T,-40)}),
   c('god',{n:N(),title:'Wisdom to grow the business',prayer:'Guide every decision we make for Moyo Events, and send the right clients and staff.',scripture:'James 1:5',started:add(T,-90)}),
   c('god',{n:N(),title:"Tanaka's exams",prayer:'Give Tanaka calm, focus and a good memory.',scripture:'Philippians 4:6-7',started:add(T,-25)}),
   c('god',{n:N(),title:'Peace and unity in our marriage',prayer:'Keep us patient and kind with each other.',scripture:'Colossians 3:14',started:add(T,-120)}),
   c('god',{n:N(),title:'A new job for my cousin Farai',prayer:'Open a door for Farai.',scripture:'Proverbs 16:3',started:add(T,-60),done:true,doneAt:new Date(Date.now()-7*864e5).toISOString(),testimony:'Farai started at a logistics firm in Msasa.'}),
   c('god',{n:N(),title:'Safe travel to Nyanga',prayer:'Protect us on the road.',scripture:'Psalm 121:8',started:add(T,-2)}),
   c('god',{n:N(),title:'Thank you for a full year of bookings',prayer:'Thank you for every client this year.',scripture:'1 Thessalonians 5:18',started:add(T,-14),done:true,doneAt:new Date(Date.now()-1*864e5).toISOString()})]}

startDemo=function(){MODE='demo';S=demoState();S.set={...S.set,...look()};PROFILE={name:'Rudo Moyo',photo:'',email:'rudo@moyoevents.example'};
  H100=demoHundred();POINTS=1280;BOOKS=[{id:'demo-joint',mine:true,name:'My money book'}];BOOK={id:'demo-joint'};
  PEOPLE=[{name:'Rudo Moyo',email:'rudo@moyoevents.example',role:'owner'},{name:'Tendai Moyo',email:'tendai@moyo.example',role:'partner'}];
  REQS=[{id:'r1',direction:'out',kind:'invite',status:'accepted',message:"Let's run our money together",name:'Tendai Moyo',email:'tendai@moyo.example'}];
  const acts=[['register',100],['tour',25],['photo',20],['share',10],['doc',5],['wishdone',10],['tx',2],['report',3],['tip',2],['budget',5],['goal',5],['daily',5],['wish',2],['calc',1]];
  PHIST=Array.from({length:30},(_,i)=>{const [a,p]=acts[i%acts.length];return {action:a,pts:p,at:new Date(Date.now()-i*36e5*19).toISOString()}});
  enterApp();
  if(!sessionStorage.getItem('mb-demo-tour')){sessionStorage.setItem('mb-demo-tour','1');setTimeout(()=>startTour(),900)}};

if(/^#demo$/.test(location.hash)||/[?&]demo\b/.test(location.search))setTimeout(()=>{if(!MODE){history.replaceState(null,'',location.pathname);startDemo()}},50);
