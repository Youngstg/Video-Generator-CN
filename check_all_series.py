import json, subprocess

for ep in [67, 68, 69]:
    fn = f'c:/Generate Video/recovered_ep{ep}_series.json'
    data = json.load(open(fn, 'r', encoding='utf-8'))
    key = list(data.keys())[0]
    scripts = data[key].get('scripts', [])
    wc = sum(len(s.split()) for s in scripts)
    print(f"Ep {ep}: {wc} words ({len(scripts)} scenes)")
