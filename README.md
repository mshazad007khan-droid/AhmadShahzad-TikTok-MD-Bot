# AhmadShahzad TikTok MD Bot v4

**Website se sirf PAIR hota hai. Commands website par nahi chalte — TikTok inbox me bot account ko DM karne se chalte hain.**

## v4 me kya badla
- **Pair website** (`/`): pyara pair page. Username likho, owner ko follow karke tick karo, pair ho gaya. Command console website se hata diya.
- **Inbox commands**: pair ke baad TikTok kholo, bot account (`TIKTOK_BOT_USERNAME`) ko inbox me `.menu` bhejo — 798 commands wahi chalengi. Koi bhi banda bot account ko DM karke commands use kar sakta hai; paired user pehchana jata hai.
- **Admin panel** (`/admin`): paired users, DM engine status, variables set hain ya nahi, LIVE events.
- **Follow campaign**: admin me ID lagao → sab paired users ko bot account se DM jata hai (follow link ke saath), clicks gin liye jate hain.
- **Video campaign**: admin me video link lagao → sab paired users ko view/like ka DM jata hai, clicks gin liye jate hain.
- Health: `/api/health` → build `tiktok-md-v4`, commands 798.

## Sach wali limits (fake nahi)
- TikTok ka WhatsApp jaisa pair system aur official DM bot API **nahi hai**. Inbox commands ke liye ek alag **bot account** chahiye jiska session ek unofficial **DM bridge** service par login ho (`TIKTOK_DM_BRIDGE_URL`). Bridge na lage to pair/admin/LIVE chalega, inbox me jawab nahi jayega — panel me status saaf dikhega.
- **Paired users ke account se automatic follow/like/view nahi ho sakta** — unka login/session hamare paas hota hi nahi aur password kabhi manga bhi nahi jata. Campaign unhe DM bhejta hai; follow/like woh khud karte hain, clicks gin liye jate hain. Bot account khud follow/like kare to woh sirf bot account se hota hai (bridge laga ho to).
- Commands user ke **apne inbox se apne naam se** nahi chalte (WhatsApp MD jaisa nahi) — bot account ko DM karna padta hai, jawab usi chat me aata hai.
- Bot account alag rakho, asal ID par session/ban risk mat lo. Session cookie password jaisi hai — chat/repo me kabhi na bhejo.

## Railway Variables (sab)
| Variable | Lazmi? | Value kahan se |
|---|---|---|
| `OWNER_TIKTOK_USERNAME` | ✅ Lazmi | Tumhara TikTok username, @ ke baghair |
| `TIKTOK_BOT_USERNAME` | ✅ Lazmi | Bot account ka username, @ ke baghair (alag ID banao) |
| `ADMIN_TOKEN` | ✅ Lazmi | Khud lamba secret banao, sirf Railway me |
| `TIKTOK_DM_BRIDGE_URL` | Inbox ke liye lazmi | DM bridge service ka URL (bot account session wali) |
| `TIKTOK_DM_BRIDGE_TOKEN` | Bridge ho to | Bridge par set kiya secret |
| `DM_WEBHOOK_SECRET` | Optional | Bridge incoming DM bheje to uska secret |
| `DM_POLL_SECONDS` | Optional | Default 10 |
| `BASE_URL` | Optional | Apna domain; khali ho to Railway domain |
| `AI_API_URL` / `DL_API_URL` | Optional | `{q}` / `{url}` placeholder wali API |
| `BOT_NAME` | Optional | Bot ka naam |
| `PORT` | Nahi | Railway khud deta hai |

Deploy (2 services, ek hi repo):
1. **Main bot**: Railway → New Project → Deploy from GitHub repo `AhmadShahzad-TikTok-MD-Bot` → Variables lagao → Generate Domain → `<domain>/api/health` par build `tiktok-md-v4` check karo.
2. **DM bridge**: usi project me + New → wahi repo dobara → Settings → Root Directory `bridge` → Variables `BRIDGE_TOKEN` + `TIKTOK_BOT_USERNAME` + `SESSION_DIR=/data` → Volume `/data` → Generate Domain → domain main bot me `TIKTOK_DM_BRIDGE_URL` aur token `TIKTOK_DM_BRIDGE_TOKEN` me lagao → bridge domain par `/login` khol kar bot ID se QR scan karo. Tafseel: `bridge/README.md`.
3. Pair site par username pair karo → bot account ko inbox me `.menu` bhejo.

---

## Purani tafseel (v3 commands/families)

TikTok ka WhatsApp jaisa pair-code system nahi hota. Ye bot username se connect hota hai, password kabhi nahi manga jata.

## v3 me kya hai
- **798 commands** — AhmadShahzad WhatsApp MD bot ke 954 commands me se jo TikTok par mumkin thay, woh saare (aliases: 1272). Registry `lib/registry.js` me hai, `tools/generate-registry.js` se extraction JSON se banti hai.
- **Menu**: `.menu` category index + counts, `.cmdlist <category|page>`, `.help <command>`, `.searchcmd <lafz>`
- **Connect site**: username likho, owner ko follow karke tick karo, bot connect save ho jaye. Site par saari commands category-wise search bhi hoti hain.
- **Admin panel** `/admin`: users, LIVE status, follow, anticall, bgmusic, RS, commands, families/skipped stats, live events
- **LIVE bot**: `tiktok-live-connector` se live comments/gifts/follows parhe jate hain, `.` commands ka jawab overlay/log/panel me aata hai
- **v2 ke 27 commands preserve**: `.menu .ping .chat .img .song .video .movie .drama .dl .tiktok .yt .fb .ig .vcgirl .vcmen .voicechange .profile .followers .live .gift .welcome .antispam .ufpp .rs .bgmusic .anticall .owner` (in me se `.vcmen .voicechange .followers .gift .welcome .antispam .ufpp .rs .anticall .searchcmd` TikTok-extra hain, 798 count se alag)
- **Fun/Games**: 8ball, dice, slot, rps, guess, ttt, quiz, riddle, meters, jokes, shayari, emotions, pranks (sab mazak label ke saath)
- **Text tools asal transforms**: calc, base64/binary/hex/morse, hash, password, QR, fancy name, BMI/EMI/discount, translate, encrypt/decrypt waghera
- **AI**: `.ai .chat .aicode .explain .research .aiurdu` waghera (free AI API, optional `AI_API_URL`), `.aiimg` generated photo link
- **Downloaders/Media**: `.song .video .movie .drama` search links, `.dl/.tiktok/.yt/.fb/.ig` public link info, direct file ke liye optional `DL_API_URL` (`{url}` placeholder), category videos (cartoon/couple/romance/sad + tt/fb/ig) fresh search har baar
- **Logo/Photo effects**: photo ka direct link do to effect preview link milta hai (blur, grayscale, sepia, hd...), video/audio edit ke liye ffmpeg command + instruction — fake "ho gaya" nahi
- **Islamic**: dua, hadith, ayat, namaz auqaat (Aladhan API), Hijri date, zakat hisab, quiz, zikr counter, guides
- **Info**: weather, crypto, currency, wiki, define, country, github, npm, pokemon, anime (Jikan), IP info — public APIs, fail ho to search link
- **Voice/BGMusic**: `.vcgirl .vcmen .voicechange`, TTS link, site par voice/music button, tracks: vip, romantic, sad, naat, cartoon, lofi
- **Settings/Owner**: VIP/ban list, bot pause/maintenance, notice, language, stats — sab save hota hai (`data/settings.json`)

## Command families (798)
| Family | Count |
|---|---:|
| fun-games | 188 |
| text-tools | 138 |
| logo-photo | 120 |
| islamic | 63 |
| info | 62 |
| voice | 56 |
| settings | 42 |
| media-search | 33 |
| downloaders | 32 |
| category-videos | 23 |
| ai | 18 |
| profile-live | 12 |
| bgmusic | 11 |

## WhatsApp-only commands jo TikTok par nahi aaye (156)
Ye WhatsApp ki khaas cheezon par chalte thay (group/channel/status/view-once/sticker/pairing) jo TikTok LIVE chat me hoti hi nahi, is liye skip kiye. Note: `.welcome .rs .anticall .ufpp` ke TikTok version v2 se extra commands ke tor par chalte hain (welcome message, reaction burst, anti-spam guard, full DP photo), asal WhatsApp wala kaam nahi.

- **group-admin** (Group admin (WhatsApp group nahi hota TikTok par)) — 62: .acceptall .add .addmember .addmember2 .addmember3 .addmeta .admincheck .admins .adminsall .amiadmin .botadmin .demote .end .ginvite .goodbye .grevoke .groupinfo .groupstats .hidetag .kick .kickall .leave .lock .lockgroup .membercount .metagroup .mute .poll .promote .promoteall .randommember .rejectall .removeadmins .removemeta .requestlist .resetwarn .setdesc .setgdesc .setgname .setgoodbye .setname .setshayari .setwelcome .shayari .silenttag .tagall .testgoodbye .testwelcome .topactive .totag .unlock .unlockgroup .unmute .vipgroupstats .viptagadmins .wallpapergc .warn .warns .welcome .welcomefont .welcomeinfo .welcomepic
- **wa-chat-admin** (WhatsApp chat admin) — 27: .ahmadkijan .anti-call .antibot .anticall .antidelete .antilink .antilinkreset .autoreact .autoreact-off .autoreact-on .autoread .autorecording .autotyping .block .checknum .count .delete .gcjid .jid .myid .note .online .tagme .unblock .userinfo .vcf .whois
- **channel** (WhatsApp channel) — 20: .arcadd .channelinfo .channelstatus .chforwardall .chreact .chstatauto .chstatbulk .chstatforward .chstatimg .chstatlist .chstatreact .chstatremind .chstatvid .chvote .chvoteme .followstats .pollstats .reportcarding .reportguide .reportscamchannel
- **sticker** (WhatsApp sticker) — 15: .attp .audiosticker .chstatsticker .emojimix .imgtosticker .premiumsticker .rs .srcapture .sticker .stickerinfo .stickerpack .stickertoimg .sts .take .was
- **wa-profile** (WhatsApp profile/DP set) — 8: .autobio .getpp .removepp .setall .setbotname .setpp .setstatus .ufpp
- **viewonce** (View-once) — 7: .addkeyword .antivv .removekeyword .vv .vv2 .vvkeywords .vvreact
- **forward-broadcast** (Forward/broadcast) — 7: .broadcast2 .forwardall .gcforward .gcforwardall .say .sendto .taggroups
- **status** (WhatsApp status) — 6: .autolikestatus .autoviewsview .gcstatus .groupstatus .save .statussave
- **pairing-session** (Pairing/session) — 4: .killall .pair .pair2 .sessions

## Sach wali limits (fake nahi)
- TikTok LIVE chat me bot apna message khud nahi bhej sakta (session ke baghair) — jawab site/overlay/log/panel me aata hai.
- Media file (photo/video/audio) chat me wapas nahi bheji ja sakti — is liye preview/download/search link milta hai. Direct download file ke liye `DL_API_URL` set karo.
- `.ufpp`: full DP set nahi hota, full DP photo nikaal kar deta hai. `.rs`: reaction burst counter hai. `.anticall`: anti-spam guard setting hai.
- Force follow: TikTok public follow list reliably nahi deta, is liye owner follow link + user tick lazmi hai.
- DM reply: TikTok official DM bot API nahi. `TIKTOK_BOT_SESSION_ID` set ho to DM module session-ready hai, warna jawab site/panel/overlay me aata hai. Bot account alag rakho, asal ID par risk mat lo.
- LIVE connector unofficial hai, TikTok change kare to ruk sakta hai.
- Netflix/DRM/paid/private content download nahi hota.

## Railway setup (Roman Urdu)
1. Zip extract karke GitHub repo me saari files root par upload karo (`package.json` root par ho).
2. Railway me naya project/service banao, repo connect karo.
3. Variables set karo:
   - `OWNER_TIKTOK_USERNAME` = tumhara TikTok username, @ ke baghair
   - `ADMIN_TOKEN` = mazboot secret, chat me kabhi na bhejo
   - Optional: `TIKTOK_BOT_SESSION_ID`, `AI_API_URL`, `DL_API_URL`
4. Deploy karo. Site khulegi, `/admin` par token daal kar panel dekho.
5. Test: site par username connect, phir `.menu`, `.ping`, `.chat salam`, `.cmdlist fun-games`, LIVE aa kar comment me `.menu`.
6. Health check: `/api/health` par build `tiktok-md-v3` aur commands `798` dikhna chahiye.

## Local test
```bash
npm install
npm run check
ADMIN_TOKEN=apna-secret node index.js
# http://localhost:3000
# http://localhost:3000/api/health
```

— AhmadShahzad
