import struct
def vu(b,p):
    r=0;s=0
    while True:
        c=b[p];p+=1;r|=(c&127)<<s;s+=7
        if not c&128: return r,p
K={}
for k in(4,55,138,212,223): K[k]=1
for k in(5,23,129,206,95,102,103,51,53,56,57,59,60,61,62,67,68,69,181,122,196,236,204,3,92,93,94,40,41,47,48,49,50,119,120,121,125,128,164,171,172,173,174): K[k]=0
for k in(7,8,9,10,11,12,13,14,15,16,17,18,20,21,24,25,33,34,35,42,46,89,90,91,104,105,106,107,108,109,96,97,98,99,100,101,215,216,207,208,380,381,58,70,63,64,65,66,79,80,81,82,83,84,85,86,87,140): K[k]=2
for k in(37,38,88): K[k]=3
def parse(b):
    assert b[:4]==b'RIVE'; p=4; _,p=vu(b,p);_,p=vu(b,p);_,p=vu(b,p); keys=[]
    while True:
        k,p=vu(b,p)
        if k==0: break
        keys.append(k)
    T={};bit=8;cur=0
    for k in keys:
        if bit==8: cur=struct.unpack_from('<I',b,p)[0];p+=4;bit=0
        T[k]=(cur>>bit)&3;bit+=2
    O=[]
    while p<len(b):
        st=p;t,p=vu(b,p);pr=[]
        while True:
            q=p;k,p=vu(b,p)
            if k==0: break
            ty=T.get(k,K.get(k));v0=p
            if ty is None: print('stop: key',k,'type',t,'at',q,'of',len(b)); return O
            if ty==0: v,p=vu(b,p)
            elif ty==1: n,p=vu(b,p);v=b[p:p+n];p+=n
            elif ty==2: v=struct.unpack_from('<f',b,p)[0];p+=4
            else: v=struct.unpack_from('<I',b,p)[0];p+=4
            pr.append((k,ty,v,q,v0,p))
        O.append((t,pr,st,p))
    return O
