# independent Python port of delphitools-cli shades.rs + colour/mod.rs, for checking the JS port
import math,sys,json
def s2l(v): return v/12.92 if v<=0.04045 else ((v+0.055)/1.055)**2.4
def l2s(v): return 12.92*v if v<=0.0031308 else 1.055*v**(1/2.4)-0.055
def to_oklab(r,g,b):
    r,g,b=s2l(r),s2l(g),s2l(b)
    l=0.4122214708*r+0.5363325363*g+0.0514459929*b;m=0.2119034982*r+0.6806995451*g+0.1073969566*b;s=0.0883024619*r+0.2817188376*g+0.6299787005*b
    l,m,s=[math.copysign(abs(x)**(1/3),x) for x in (l,m,s)]
    return (0.2104542553*l+0.7936177850*m-0.0040720468*s,1.9779984951*l-2.4285922050*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.8086757660*s)
def from_oklab(L,a,b):
    l=(L+0.3963377774*a+0.2158037573*b)**3;m=(L-0.1055613458*a-0.0638541728*b)**3;s=(L-0.0894841775*a-1.2914855480*b)**3
    return [l2s(x) for x in (4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.7076147010*s)]
def shades(hexs,mode):
    r,g,b=[int(hexs[i:i+2],16)/255 for i in (1,3,5)]
    L,a,bb=to_oklab(r,g,b);C=math.hypot(a,bb);H=math.degrees(math.atan2(bb,a));H=H+360 if H<0 else H
    peak={'vivid':1.2,'muted':0.7}.get(mode,1.0);out=[]
    for stop in [50,100,200,300,400,500,600,700,800,900,950]:
        t=stop/1000;tl=0.97+(0.15-0.97)*t;tc=C*max(0,peak-peak*4*(t-0.5)**2);th=H+((t-0.5)*30 if mode=='hueshift' else 0)
        rgb=from_oklab(tl,tc*math.cos(math.radians(th)),tc*math.sin(math.radians(th)))
        out.append('#'+''.join('%02x'%round(min(1,max(0,v))*255) for v in rgb))
    return out
cols=sys.argv[1:];print(json.dumps({c+'|'+m:shades(c,m) for c in cols for m in ['classic','vivid','muted','hueshift']}))
