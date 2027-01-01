# 使い方: diffsum.py full96.txt k95old  前の出力との違いのうち、終わりの文以外が違う物だけを出す
import re,sys
N=lambda s:re.sub(r"(Home|Chorus \d+: home) in \d+ of 32 bars[^」|\n]*","<END>",s);n=0
for f in [l[3:].strip() for l in open(sys.argv[1]) if l.startswith('## ')]:
    try:x,y=[[q for q in open(p).read().split('\n') if not q.startswith('undef')] for p in('../'+sys.argv[2]+'/'+f,f)]
    except OSError:print('片方だけ',f);continue
    e=[(p,q) for p,q in zip(x,y) if N(p)!=N(q)]
    if e or len(x)!=len(y):n+=1;p,q=(e or [('','')])[0];i=next((i for i in range(min(len(p),len(q))) if p[i]!=q[i]),0);i=max(0,i-60);print('##',f,len(x),len(y));print(' <',p[i:i+200]);print(' >',q[i:i+200])
print('終わりの文以外も違う',n)
