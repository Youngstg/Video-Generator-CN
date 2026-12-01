import json

fn = 'c:/Generate Video/recovered_ep66_series.json'
data = json.load(open(fn, 'r', encoding='utf-8'))

raw_scripts = open('c:/Generate Video/step_8605_rep.txt', 'r', encoding='utf-8').read()
# extract strings inside scripts array
scripts = [
    "Pernah gak pas kamu usap bodi laptop aluminium seperti MacBook yang lagi dicas, permukaannya terasa kasar bergetar atau kesemutan di ujung jari? Pas kabel casan dicabut, bodinya mendadak mulus lagi!",
    "Banyak yang mengira kipas pendingin laptopnya bergetar kencang atau laptopnya rusak. Padahal, ini bukan getaran mesin mekanik, melainkan sensasi arus listrik bolak-balik yang merambat ke kulitmu!",
    "Bayangkan kabel listrik seperti jalan tol, tapi jalur pembuangan ke tanahnya ditutup. Aliran arus mikro yang tertahan mencari jalan keluar dan menempel di seluruh pelat logam bodi laptop.",
    "Di dalam charger laptop, ada kapasitor filter yang membuang kelebihan frekuensi ke bodi. Karena colokan rumah tidak punya kabel arde ke tanah, bodi aluminium laptop mengambang di tegangan liar puluhan volt!",
    "Listrik PLN berosilasi di frekuensi 50 Hertz, bolak-balik 50 kali per detik. Saat jarimu menggesek permukaan aluminium, arus ini menarik kulitmu secara mikroskopis, memicu sensasi getaran semu!",
    "Tenang, arus bocor ini sangat kecil dan tidak berbahaya bagi manusia. Untuk menghilangkannya, gunakan colokan tiga kaki dengan pin arde, atau pakai alas saat bertelanjang kaki di lantai.",
    "Jadi, getaran itu bukan laptop rusak, tapi sensasi nyata dari frekuensi listrik 50 Hertz di jarimu. Sekarang kamu paham!"
]

data['episode']['scripts'] = scripts

purposes = [
    'Hook pengenalan masalah getaran laptop',
    'Latar belakang fenomena getaran listrik',
    'Analogi arus terjebak tanpa jalur arde',
    'Mekanisme filter EMI kapasitor Y charger',
    'Aha moment elektro-adhesi frekuensi 50Hz',
    'Konsekuensi solusi colokan 3 pin arde',
    'Penutup kesimpulan bodi laptop aluminium'
]

for i, vis in enumerate(data['episode']['visuals']):
    vis['purpose'] = purposes[i]

with open(fn, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

# copy to project as well
with open('c:/Generate Video/projects/ep66-laptop-aluminium-getar-dicas/series.json', 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print('Updated ep66 series with trimmed scripts. Word count:', sum(len(s.split()) for s in scripts))
