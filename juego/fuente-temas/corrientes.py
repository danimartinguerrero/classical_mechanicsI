# Las palabras corrientes del español, una por línea y de la más usada a la menos: lo que lee palabras.js.
#   pip install wordfreq
#   npm pack an-array-of-spanish-words && tar xzf an-array-of-spanish-words-*.tgz
#   python3 corrientes.py package/index.json > corrientes.txt
import json, re, sys, unicodedata
from wordfreq import top_n_list

llano = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c))
existen = {llano(w) for w in json.load(open(sys.argv[1]))}
vistas = dict.fromkeys(llano(w) for w in top_n_list('es', 60000))
print('\n'.join(w for w in vistas if re.fullmatch('[a-z]{3,}', w) and w in existen))
