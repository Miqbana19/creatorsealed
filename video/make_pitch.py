from PIL import Image, ImageDraw, ImageFont
import os, subprocess
W,H=1280,720
def font(s):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf","/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(p): return ImageFont.truetype(p,s)
    return ImageFont.load_default()
slides=[
 ("CreatorSealed","Private creator payouts. Public proof.","BNB Privacy Hackathon - Hinkal track"),
 ("The problem","Every tip exposes creator income.","Who paid, how much, when - scraped forever."),
 ("The fix","Tip a Hinkal private address.","Sender and amount stay sealed on BNB Chain."),
 ("Accountant proof","Scoped viewing code, read-only.","Total verified. It can view, never spend."),
 ("Public sees","Tip count and commitments only.","No amounts. No senders. No income leak."),
 ("Verified 10/10","Sealed tips, one-time viewing code.","Demo model - no real funds moved."),
]
os.makedirs("video",exist_ok=True); os.makedirs("public",exist_ok=True)
for i,(t,a,b) in enumerate(slides):
    im=Image.new("RGB",(W,H),(11,18,32)); d=ImageDraw.Draw(im)
    d.rectangle([0,0,W,14],fill=(240,185,11))
    d.text((80,180),t,font=font(72),fill=(240,185,11))
    d.text((80,300),a,font=font(40),fill=(230,237,243))
    d.text((80,370),b,font=font(34),fill=(148,163,184))
    d.text((80,640),f"CreatorSealed  {i+1}/6",font=font(26),fill=(100,116,139))
    im.save(f"video/slide{i}.png")
# logo: sealed coin with play triangle
im=Image.new("RGB",(1024,1024),(11,18,32)); d=ImageDraw.Draw(im)
d.rounded_rectangle([212,150,812,730],60,fill=(17,26,46),outline=(240,185,11),width=14)
d.ellipse([362,260,662,560],fill=(240,185,11))
d.polygon([(472,340),(472,480),(592,410)],fill=(11,18,32))
d.rectangle([312,560,712,640],fill=(11,18,32))
d.text((512,600),"SEALED",font=font(52),fill=(240,185,11),anchor="mm")
d.text((512,810),"CreatorSealed",font=font(70),fill=(230,237,243),anchor="mm")
d.text((512,895),"PRIVATE CREATOR PAYOUTS",font=font(36),fill=(240,185,11),anchor="mm")
im.save("logo.png"); im.save("public/logo.png")
with open("video/list.txt","w") as f:
    for i in range(6): f.write(f"file 'slide{i}.png'\nduration 4.5\n")
    f.write("file 'slide5.png'\n")
subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i","video/list.txt","-vf","fps=30,format=yuv420p","-c:v","libx264","video/creatorsealed-pitch.mp4"],check=True,capture_output=True)
subprocess.run(["cp","video/creatorsealed-pitch.mp4","public/creatorsealed-pitch.mp4"],check=True)
print("video+logo ok")
