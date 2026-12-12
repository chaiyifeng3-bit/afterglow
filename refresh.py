"""Rebuild the dated report from public endpoints. No credentials required."""
import json,subprocess,time,datetime,pathlib
def get(url):
    return json.loads(subprocess.check_output(['curl','-fsSL','--retry','2','--max-time','20',url]))
rows={}
start=int(time.time())
for page in range(1,6):
    batch=get('https://api.geckoterminal.com/api/v2/networks/solana/pools?page='+str(page))['data']
    for item in batch:
        a=item['attributes']
        v=a['volume_usd']
        d=a['price_change_percentage']['h24']
        if d is None or not a['reserve_in_usd'] or float(v['h24'])<=float(v['h1']):continue
        rows.setdefault(a['address'],[a['name'],item['relationships']['dex']['data']['id'],float(v['h24']),float(v['h1']),float(a['reserve_in_usd']),float(d),a['address'],a['pool_created_at'],a['transactions']['h1']['unique_traders']])
    time.sleep(2)
sol=get('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true')['solana']
assert sol['usd_24h_change'] is not None and len(rows)>20
report=dict(start=start,end=int(time.time()),sol=sol,rows=list(rows.values()))
pathlib.Path('data/report.js').write_text('const report='+json.dumps(report,ensure_ascii=True)+';')
print(len(rows),sol)
