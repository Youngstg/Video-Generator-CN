import json

for ep in [66, 67, 68, 69]:
    fn = f'c:/Generate Video/recovered_ep{ep}_series.json'
    try:
        raw = open(fn, 'r', encoding='utf-8').read().strip()
        data = json.loads(raw)
        if isinstance(data, str):
            data = json.loads(data)
        key = list(data.keys())[0]
        ep_data = data[key]
        print(f"Ep {ep} OK: Title='{ep_data.get('title')}', Key='{key}', Scenes={len(ep_data.get('scripts', []))}")
        with open(fn, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
    except Exception as e:
        print(f"Ep {ep} ERROR: {e}")
