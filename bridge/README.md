# AhmadShahzad TikTok DM Bridge

Ye **dusri Railway service** hai. Is par **bot wali TikTok ID** QR se login hoti hai,
ye inbox parhti hai aur main bot ko commands deti hai, jawab wapas inbox me bhejti hai.
Main bot (pair site + admin + 798 commands) alag service hai.

## Railway par lagana (ek ek step)
1. Railway project me **+ New → GitHub Repo** → wahi repo `AhmadShahzad-TikTok-MD-Bot` select karo (dusri service banegi).
2. Service ki **Settings → Root Directory** me `bridge` likho.
3. **Variables** lagao:
   | Variable | Value |
   |---|---|
   | `BRIDGE_TOKEN` | Khud lamba secret banao (main bot ke `TIKTOK_DM_BRIDGE_TOKEN` me bhi yehi) |
   | `TIKTOK_BOT_USERNAME` | Bot ID ka username, @ ke baghair |
   | `SESSION_DIR` | `/data` |
4. **Settings → Volumes → Add Volume**, mount path `/data` (session save rahega, QR bar bar nahi scan karna padega).
5. **Settings → Networking → Generate Domain**. Domain copy karo — main bot me `TIKTOK_DM_BRIDGE_URL` me yehi domain lagana hai (`https://...`).
6. Domain ke aage `/health` kholo → `tiktok-dm-bridge-v1` aana chahiye.
7. Domain ke aage `/login` kholo, apna `BRIDGE_TOKEN` likho.
8. Login ke 2 tareeqay hain:
   - **📧 Gmail se login**: "Gmail se Login" dabao → screen par TikTok ka "Continue with Google" khulega → screen par click karke bot ID wala Gmail select karo, ya neeche box me email/password likh kar "Type Karo" + Enter dabao. Password sirf tumhari apni bridge service par jata hai — **chat me kabhi mat bhejna**, bridge use save bhi nahi karta.
   - **📷 QR scan**: "QR Scan se Login" dabao → bot ID wale phone par TikTok app → Profile → ☰ → My QR code → Scan → QR scan karke confirm karo.
9. `/login` page par "✅ Bot account login ho gaya" aaye to set hai. Phir kisi dusri ID se bot ko inbox me `.menu` bhejo.

## Main bot service ke variables (poori list)
| Variable | Lazmi? | Value |
|---|---|---|
| `OWNER_TIKTOK_USERNAME` | ✅ | Tumhara username, @ baghair |
| `TIKTOK_BOT_USERNAME` | ✅ | Bot ID ka username, @ baghair |
| `ADMIN_TOKEN` | ✅ | Khud lamba secret, sirf Railway me |
| `TIKTOK_DM_BRIDGE_URL` | Inbox ke liye ✅ | Is bridge service ka domain |
| `TIKTOK_DM_BRIDGE_TOKEN` | Inbox ke liye ✅ | Bridge ke `BRIDGE_TOKEN` wali same value |
| `DM_POLL_SECONDS` | Optional | Default 10 |
| `BASE_URL`, `AI_API_URL`, `DL_API_URL`, `BOT_NAME` | Optional | Khali chhor sakte ho |
| `PORT` | Nahi | Railway khud deta hai |

## Sach wali limits
- TikTok ka official DM bot API nahi — ye unofficial web automation hai. TikTok page badle to selectors toot sakte hain, phir update lagega.
- **Bot ID alag rakho, asal ID kabhi mat lagao** — automation par ID band (ban) hone ka risk hai.
- QR/session password jaisa hai — `/login` link aur token kisi ko na do.
- Paired users ke account se automatic follow/like/view nahi hota; follow/like sirf bot ID se hota hai, users ko campaign DM jata hai.
- Volume na lagao to har redeploy par QR dobara scan karna padega.
