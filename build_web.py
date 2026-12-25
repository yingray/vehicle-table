"""Build web/data.json, the small file that the page reads.

Run this after each change to data/vehicles.json or data/used-listings.md.
"""
import json, re
from pathlib import Path
W=Path(__file__).resolve().parent
src=json.load(open(W/'data/vehicles.json'))
# Used-car asking prices: family -> {date, rows: [[year, low, high, km text]]}
# A date in the heading wins over the date of the first part of the file.
used={};fam=None
for line in open(W/'data/used-listings.md'):
    if line.startswith('## '): fam=re.sub(r'（.*','',line[3:]).strip(); d=re.search(r'20\d\d-\d\d-\d\d',line); used[fam]=dict(date=d[0] if d else '2026-08-11',rows=[]); continue
    c=[x.strip().replace('**','') for x in line.strip().strip('|').split('|')]
    if fam and len(c)>=3 and re.match(r'20\d\d',c[0]):
        price=re.sub(r'（[^）]*）','',c[-2]); n=[float(x) for x in re.findall(r'\d+\.\d+|\b\d{2,3}\b',price)]
        if n: used[fam]['rows'].append([c[0],min(n),max(n),c[-1]])
used={k:v for k,v in used.items() if v['rows']}
def body(b,m):
    if m in('Alphard','Sienna','LM350h','Custin','Multivan','V250d','2 Series Active Tourer','B-Class'):return 'mpv' if m not in('2 Series Active Tourer','B-Class') else 'hatch'
    if m in('Land Cruiser','Jimny'):return 'offroad'
    if m=='V60' or m.endswith((' Touring',' Estate',' Avant',' Shooting Brake','Avant e-tron')):return 'wagon'
    if m in('GR86','GR Supra','Z4','2 Series Coupé','4 Series','CLE'):return 'coupe'
    if m in('GR Yaris','A3 Sportback','1 Series','A-Class','Q2','EX30','Fit','Civic','Swift','Bria'):return 'hatch'
    if m in('Camry','Corolla Altis','Sentra','Crown','Prius PHEV','ES300h','ES500e','Model 3','Model S','A5','A6','A6 e-tron','A7 Sportback','A8','2 Series Gran Coupé','3 Series','5 Series','7 Series','i4','i5','C-Class','E-Class','S-Class','CLA','EQE','EQS','IS300h','LS500h'):return 'sedan'
    return 'suv'
def family(b,m):
    key={'NX':'Lexus NX','RX':'Lexus RX','ES3':'Lexus ES','UX':'Lexus UX'}
    # These cars have no used stock of their own, so show the nearest relative.
    near={'Crown Sport':'Toyota Crown','Tucson L':'Hyundai Tucson','Cavira':'Luxgen n7'}
    if m in near:return near[m]
    if b=='Lexus':
        for k,v in key.items():
            if m.startswith(k):return v
    n={'Volkswagen':'VW'}.get(b,b)+' '+m
    return n if n in used else None
out=[]
for v in src:
    c=v['value_checkpoints'];mc=v['maintenance']['checkpoints'];p=v['purchase']
    assert [x['years'] for x in c]==[1,3,5,7,10]==[x['years'] for x in mc]
    r=dict(id=v['id'],b=v['brand'],m=v['model'],t=v['trim'],p=v['powertrain'],y=v['model_year'],body=body(v['brand'],v['model']),
      list=p['list_price'],real=p['real_cost'],sell=v['selling_costs']['total'],val=[x['private_sale_price'] for x in c],
      trade=[x.get('dealer_tradein_price') for x in c],maint=[x['cumulative_cost'] for x in mc],conf=[x['confidence'] for x in c],asof=[x['as_of'][:7] for x in c],off=v.get('on_sale') is False,used=family(v['brand'],v['model']))
    for i,s in enumerate(v['cost_summary']): assert r['real']-r['val'][i]+r['maint'][i]+r['sell']==s['total_cost'],(v['id'],i)
    out.append(r)
dates=[x['as_of'] for v in src for x in v['value_checkpoints']];as_of=[min(dates),max(dates)]
json.dump(dict(as_of=as_of,cars=out,used=used),open(W/'web/data.json','w'),ensure_ascii=False,separators=(',',':'))
print(f'{len(out)} cars, prices from {as_of[0]} to {as_of[1]}')
