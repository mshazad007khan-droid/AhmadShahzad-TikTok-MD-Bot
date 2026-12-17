# AhmadShahzad TikTok MD Bot v1

TikTok ka WhatsApp jaisa pair-code system nahi hota. Ye bot username se connect hota hai, password kabhi nahi manga jata.

## Kya hai
- **Connect site**: user username likhe, owner ko follow karke tick kare, bot connect save ho jaye
- **Admin panel** `/admin`: users, LIVE status, follow, anticall, bgmusic, RS count, commands, live events
- **LIVE bot**: `tiktok-live-connector` se live comments/gifts/follows parhe jate hain, `.` commands ka jawab overlay/log/panel me aata hai
- **Commands**: `.menu .ping .chat .img .song .video .profile .ufpp .rs .bgmusic .anticall .owner`
- **BGMusic**: connect site par music button

## Sach wali limits (fake nahi)
- `.ufpp`: TikTok par WhatsApp jaisa full DP set nahi hota. Ye command full DP photo nikaal kar deti hai.
- `.rs`: WhatsApp sticker-reaction TikTok par nahi. Ye live reaction burst counter/overlay hai.
- `.anticall`: TikTok call-block API nahi. Ye anti-spam/anti-call DM guard setting hai.
- Force follow: TikTok public follow list reliably nahi deta, is liye owner follow link + user tick lazmi hai, admin panel me status dikhta hai. Pakka check mumkin nahi.
- DM reply: TikTok official DM bot API nahi. `TIKTOK_BOT_SESSION_ID` set ho to DM module session-ready hai, warna jawab site/panel/overlay me aata hai. Bot account alag rakho, asal ID par risk mat lo.
- LIVE connector unofficial hai, TikTok change kare to ruk sakta hai.

## Railway setup
1. Zip extract karke GitHub repo me saari files root par upload karo (`package.json` root par ho).
2. Railway me naya project/service banao, repo connect karo.
3. Variables set karo:
   - `OWNER_TIKTOK_USERNAME` = tumhara TikTok username, @ ke baghair
   - `ADMIN_TOKEN` = mazboot secret, chat me kabhi na bhejo
   - Optional: `TIKTOK_BOT_SESSION_ID`, `AI_API_URL`
4. Deploy karo. Site khulegi, `/admin` par token daal kar panel dekho.
5. Test: site par username connect, phir `.menu`, `.ping`, `.chat salam`, LIVE aa kar comment me `.menu`.

## Local test
```bash
npm install
ADMIN_TOKEN=test OWNER_TIKTOK_USERNAME=owner npm start
# http://localhost:3000
# http://localhost:3000/api/health
```
