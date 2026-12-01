import json

standard_purposes = [
    'hook_pertanyaan_relate',
    'konteks_masalah_harian',
    'analogi_pemahaman_visual',
    'mekanisme_inti_sains',
    'konsekuensi_penjelasan_aha',
    'solusi_rekomendasi_praktis',
    'penutup_kesimpulan_paham'
]

for ep in [66, 67, 68, 69]:
    fn = f'c:/Generate Video/recovered_ep{ep}_series.json'
    data = json.load(open(fn, 'r', encoding='utf-8'))
    key = list(data.keys())[0]
    ep_data = data[key]
    
    # Fix purposes
    for i, vis in enumerate(ep_data.get('visuals', [])):
        p = vis.get('purpose', '')
        if len(p) < 8:
            vis['purpose'] = standard_purposes[i]
            
    # Ensure minimums
    if 'minimums' not in ep_data or not ep_data['minimums']:
        ep_data['minimums'] = [7, 10, 11, 11, 12, 11, 9]
        
    with open(fn, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        
    print(f"Normalized Ep {ep}: Title='{ep_data['title']}'")
