import numpy as np, cv2, base64, json, sys
N=1000; yy,xx=np.mgrid[0:N,0:N].astype(np.float32); X=(xx-N/2)/(N/2); Y=(yy-N/2)/(N/2); Rr=np.hypot(X,Y); TH=np.arctan2(Y,X)
L=lambda k,l: cv2.imread(f'{k}-{l}.png',0).astype(np.float32)/255
def dome(m,r,p=.5):
    d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5); return np.clip(d/r,0,1)**p
B=lambda a,s: cv2.GaussianBlur(a,(0,0),s)
out={}; S=300; sheet=np.full((2*S,4*S,3),(198,227,243),np.uint8)
for k,(i,j) in dict(p1=(0,0),p2=(0,1),n1=(1,0),n2=(1,1),d1=(2,0),d2=(2,1),q1=(3,0),q2=(3,1)).items():
    face=k[1]=='1'; body,soft,sock,up,cut,hr,txt=[L(k,l) for l in('body','soft','sock','up','cut','hr','txt')]
    h=np.zeros((N,N),np.float32)
    h+=(25*B(dome(body,110,.5),4)+7*B(dome(up,22,.55),2)+9*B(soft,13)-9*B(sock,9)-6.5*B(hr,2.4)*B(body,2)-3*B(hr,7)) if face else (13*B(dome(body,14,.5),1.6)+11*B(dome(up,16,.55),1.6))
    h-=(7 if face else 6)*B(cut,2.2)*(B(np.maximum(body,up),2)); h+=9*B(dome(txt,9,.6),1.4)
    rim=np.clip((Rr-.915)/.03,0,1)*np.clip((.985-Rr)/.02,0,1); h+=16*rim; h-=5*np.clip((Rr-.55),0,1)
    if k[0] in 'dq': h+=5*np.clip((Rr-.955)/.02,0,1)*np.sign(np.sin(TH*118))*(Rr<.99)
    h=B(h,1.1); gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8
    nz=1/np.sqrt(1+(gx*1.5)**2+(gy*1.5)**2); nx=-gx*1.5*nz; ny=-gy*1.5*nz
    l=np.array([-.55,-.62,.56]); l/=np.linalg.norm(l); dif=np.clip(nx*l[0]+ny*l[1]+nz*l[2],0,1); hv=l+np.array([0,0,1]); hv/=np.linalg.norm(hv); spec=np.clip(nx*hv[0]+ny*hv[1]+nz*hv[2],0,1)**26
    occ=B(h,14)-h; shade=.30+.78*dif+.42*spec-.018*np.clip(occ,0,14)+.05*(-X-Y)
    shade+=.06*np.clip(np.maximum(body,up)[:, :],0,1)
    c={'p':((40,18,10),(196,112,66),(255,214,176)),'n':((44,46,56),(158,162,172),(250,249,244)),'d':((46,50,62),(176,184,197),(255,255,255)),'q':((44,48,60),(168,176,190),(255,255,255))}[k[0]]
    t=np.clip(shade,0,1.25)/1.25; lo,mi,hi=[np.array(q,np.float32) for q in c]; m=.62; a=np.clip(t/m,0,1)[...,None]; b=np.clip((t-m)/(1-m),0,1)[...,None]; rgb=np.where(t[...,None]<m,lo+(mi-lo)*a,mi+(hi-mi)*b)
    al=np.clip((.992-Rr)*N/2/1.5,0,1)[...,None]*255; im=np.concatenate([rgb[...,::-1],al],2); im=cv2.resize(im,(S,S),interpolation=cv2.INTER_AREA).clip(0,255).astype(np.uint8)
    ok,buf=cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,72]); out[k]='data:image/webp;base64,'+base64.b64encode(buf.tobytes()).decode(); print(k,len(buf),end='  ')
    a=im[...,3:]/255.; sheet[j*S:j*S+S,i*S:i*S+S]=(im[...,:3]*a+sheet[j*S:j*S+S,i*S:i*S+S]*(1-a)).astype(np.uint8)
cv2.imwrite('/tmp/coins.png',sheet); json.dump(out,open('/home/claude/coins/pic.json','w')); print()
