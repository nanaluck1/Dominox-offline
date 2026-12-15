import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read();mod=open(os.path.join(here,'ocr2.js'),encoding='utf-8').read()
def cut(start,end):
    global s
    i=s.index(start);j=s.index(end,i);assert s.count(start)==1;s=s[:i]+s[j:]
cut("async function hgiRead(im,w){","\nfunction nrm(")
cut("/* kembalikan daftar angka {n,x,y,h,conf} */\nasync function ocrNumbers(file){","\n/* tebakan:")
cut("function ocrPick(card){","\nasync function ocrRun(")
assert s.count("DX.__ocrTest=")==1
s=s.replace("DX.__ocrTest=",mod+"\nDX.__ocrTest=",1)
open(dst,'w',encoding='utf-8').write(s);print('ok',len(s))
