"""Move contiguous app-object methods into src/app/<dest>.js as Object.assign(app, {...}).
Usage: python3 tools/move_group.py <firstMethod> <lastMethod> <dest> "<comment>" """
import re, sys, os
first, last, dest, comment = sys.argv[1:5]
L = open('src/main.js', encoding='utf-8').read().split('\n')
if L[-1]=='': L=L[:-1]
st = next(i for i,s in enumerate(L) if s.startswith('    const app = {'))
en = next(i for i in range(st+1,len(L)) if L[i]=='    };')
mem = [(i, re.match(r'^      (?:async )?([A-Za-z_$][\w$]*)\s*\(', L[i]).group(1)) for i in range(st+1,en)
       if re.match(r'^      (?:async )?[A-Za-z_$][\w$]*\s*\(', L[i])]
idx = {n:i for i,n in mem}; order = [n for _,n in mem]
a = idx[first]; li = order.index(last)
b = idx[order[li+1]] if li+1 < len(order) else en
while L[b-1].strip()=='': b -= 1
block = L[a:b]
# the line before the block must not be an unterminated member; block must end a member
assert block[-1] in ('      },','      }'), repr(block[-1])
names = [n for _,n in mem if a <= idx[n] < b]
body = [f'    // {comment}', '    // Attached to `app` so it lives in its own file; methods still run with `this` = app.',
        '    Object.assign(app, {'] + block + ['    });']
os.makedirs('src/app', exist_ok=True)
open(f'src/app/{dest}.js','w',encoding='utf-8').write('\n'.join(body)+'\n')
new = L[:a] + L[b:]
en2 = en - (b-a)
assert new[en2]=='    };'
# keep a valid literal: previous line must end with ',' or '{' (trailing comma ok)
last_inc = max(i for i,s in enumerate(new) if i>en2 and s.strip().startswith('//@include'))
new[last_inc+1:last_inc+1] = ['', f'    //@include app/{dest}.js']
open('src/main.js','w',encoding='utf-8').write('\n'.join(new)+'\n')
print(f'moved {len(names)} -> app/{dest}.js: {", ".join(names)}')
