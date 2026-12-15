import cv2, numpy as np, random, json, sys
random.seed(3); np.random.seed(3)
F=[cv2.FONT_HERSHEY_SIMPLEX,cv2.FONT_HERSHEY_DUPLEX,cv2.FONT_HERSHEY_TRIPLEX]
def persp(img,amt=0.06):
    h,w=img.shape[:2];d=lambda:random.uniform(-amt,amt)
    src=np.float32([[0,0],[w,0],[w,h],[0,h]]);dst=np.float32([[w*d(),h*d()],[w*(1+d()),h*d()],[w*(1+d()),h*(1+d())],[w*d(),h*(1+d())]])
    M=cv2.getPerspectiveTransform(src,dst);return cv2.warpPerspective(img,M,(w,h),borderValue=(90,90,90))
def light(img,strength=0.55):
    h,w=img.shape[:2];gx=np.linspace(1-strength*random.random(),1,w)[None,:];gy=np.linspace(1,1-strength*random.random(),h)[:,None];g=(gx*gy)[...,None]
    return np.clip(img*g,0,255).astype(np.uint8)
def noise(img,s=10):return np.clip(img+np.random.normal(0,s,img.shape),0,255).astype(np.uint8)
def blur(img,k=3):return cv2.GaussianBlur(img,(k,k),0)
cases=[]
def paper(i,a,b):
    W,H=1200,1600;img=np.full((H,W,3),(235,238,240),np.uint8)
    cv2.line(img,(W//2,150),(W//2,H-150),(60,60,60),3);cv2.putText(img,'TIM A',(200,120),F[0],2,(30,30,30),4);cv2.putText(img,'TIM B',(760,120),F[0],2,(30,30,30),4)
    ra=sorted(random.sample(range(5,a),5));rb=sorted(random.sample(range(5,b),5))
    for k in range(5):
        cv2.putText(img,str(ra[k]),(220,260+k*170),F[k%3],2.2,(40,40,90),5);cv2.putText(img,str(rb[k]),(780,260+k*170),F[k%3],2.2,(40,40,90),5)
    cv2.line(img,(120,1160),(W-120,1160),(40,40,40),4)
    cv2.putText(img,str(a),(170,1400),F[1],5,(20,20,20),12);cv2.putText(img,str(b),(730,1400),F[1],5,(20,20,20),12)
    img=noise(blur(light(persp(img)),5),8);return img
def board(i,a,b):
    W,H=1280,720;img=np.full((H,W,3),(25,25,30),np.uint8)
    cv2.rectangle(img,(60,180),(600,560),(40,40,60),-1);cv2.rectangle(img,(680,180),(1220,560),(40,40,60),-1)
    cv2.putText(img,'HOME',(250,150),F[0],1.5,(200,200,200),3);cv2.putText(img,'AWAY',(870,150),F[0],1.5,(200,200,200),3)
    cv2.putText(img,str(a),(150 if a>=100 else 220,470),F[1],7,(80,220,255),16);cv2.putText(img,str(b),(770 if b>=100 else 840,470),F[1],7,(80,220,255),16)
    img=noise(blur(light(persp(img,0.04),0.4),3),10);return img
def screen(i,a,b):
    W,H=1600,900;img=np.full((H,W,3),(70,40,30),np.uint8)
    img[:]=np.linspace(40,110,W)[None,:,None].astype(np.uint8)
    cv2.putText(img,'Ronde 3',(650,120),F[0],2,(255,255,255),3)
    cv2.putText(img,'Tim Merah',(150,300),F[0],1.6,(255,255,255),3);cv2.putText(img,'Tim Biru',(1050,300),F[0],1.6,(255,255,255),3)
    cv2.putText(img,str(a),(180,600),F[2],6,(255,255,255),14);cv2.putText(img,str(b),(1080,600),F[2],6,(255,255,255),14)
    cv2.putText(img,'Babak 2   12:45',(600,820),F[0],1.4,(220,220,220),2)
    img=noise(blur(light(persp(img,0.05),0.6),5),12);return img
gens=[('kertas',paper),('papan',board),('layar',screen)]
n=0
for name,g in gens:
    for k in range(6):
        a=random.randint(30,160);b=random.randint(30,160)
        while b==a:b=random.randint(30,160)
        img=g(k,a,b);fn=f'img/{name}{k}.jpg';cv2.imwrite(fn,img,[cv2.IMWRITE_JPEG_QUALITY,85]);cases.append({'f':fn,'a':a,'b':b,'jenis':name})
json.dump(cases,open('cases.json','w'),indent=0);print(len(cases))
# video kamera: skor di kotak kiri & kanan, sedikit goyang
a,b=101,87;frames=[]
for t in range(60):
    W,H=640,480;img=np.full((H,W,3),(30,30,35),np.uint8);dx=int(3*np.sin(t/5));dy=int(2*np.cos(t/7))
    cv2.putText(img,str(a),(40+dx,300+dy),F[1],3.2,(240,240,240),8);cv2.putText(img,str(b),(395+dx,300+dy),F[1],3.2,(240,240,240),8)
    img=noise(light(img,0.3),6);frames.append(img)
out=cv2.VideoWriter('cam.y4m',cv2.VideoWriter_fourcc(*'I420'),10,(640,480))
for f in frames: out.write(f)
out.release()
cv2.imwrite('img/camframe.jpg',frames[0])
