# Azure for Students (no credit card)

The cheapest card-free option for a *server with its own public IPv4*. Signup does
**not** ask for a card, and a student subscription has no payment method attached,
so it cannot bill you. When the free allowance ends the subscription is simply
disabled.

What you actually get for 12 months (new Azure customers):

| Item | Allowance | Cost |
| :--- | :--- | :--- |
| `Standard_B2ats_v2` (2 vCPU, 1 GiB) | **750 h/month free** | **$0** — enough for one always-on VM |
| `Standard_B1s` (1 vCPU, 1 GiB) | 750 h/month free | $0 |
| `Standard_B2pts_v2` (ARM, 2 vCPU) | 750 h/month free | $0 |
| OS disk + public IPv4 | via the $100 credit | ≈ $6–7/mo, so ~14 months of credit |
| **Everything** | **$100 credit + free VM hours** | **$0 out of pocket** |

A month is ~730 h, so the 750 free hours cover an always-on bot with room to
spare — don't run two VMs on the same size, that splits the allowance.

The `B1s` free allowance is 750 h *total* for that size family per month, not per
VM: one VM only.

The $100 credit is renewable each year while you can still verify student status.

## 1. Get the subscription

1. Open <https://azure.microsoft.com/en-us/free/students> → **Apply now**
   (or <https://signup.azure.com/student>).
2. Sign in with a Microsoft account, then verify student status. Two accepted proofs:
   - **College email** (`.edu`, `.ac.in`, or your institution's domain) — instant, preferred.
   - **Document upload** — a photo of your student ID showing the current
     enrolment date, or a fee receipt / enrolment letter.
3. No card is requested. The subscription appears in <https://portal.azure.com>
   within a few minutes, showing **$100**.

If signup says your school is not eligible, or verification fails repeatedly:
apply to the **GitHub Student Developer Pack** instead
(<https://education.github.com/pack>) — GitHub accepts a school-ID photo — then
claim the **Azure** benefit from the pack, which opens the same student offer.

## 2. Create the VM

Portal → **Virtual machines** → **Create** → **Azure virtual machine**.

| Field | Value |
| :--- | :--- |
| Resource group | *Create new* → `bumblebee-rg` |
| Virtual machine name | `bumblebee` |
| Region | **Central India** (or South India) |
| Image | **Ubuntu Server 24.04 LTS - x64 Gen2** |
| Size | **Standard_B2ats_v2** (2 vCPU, 1 GiB) — see note below |
| Authentication type | **SSH public key** |
| Username | `azureuser` |
| SSH public key source | *Use existing public key* → paste the key from `~/.ssh/*.pub` |
| Public inbound ports | **SSH (22)** |
| OS disk type | Standard SSD, default size |

**Size note.** If the size picker shows *"not available"* or creation fails with
`Operation could not be completed as it results in exceeding approved Total
Regional Cores quota` (common on student subscriptions, `Current Limit: 0`),
try in order:

1. another region (South India → Central India → East Asia),
2. `Standard_B1s`, then `Standard_B1ls`,
3. request a quota increase: **Subscriptions → Usage + quotas → Request increase**
   → *Total Regional vCPUs* → 2. Student subscriptions are usually approved.

Do **not** open port 10000. The bot makes outbound connections only, and this
host never sleeps, so remote health checks are unnecessary. SSH is enough.

## 3. Install

From your machine:

```bash
chmod 600 ~/.ssh/bumblebee-azure.key
rsync -av --exclude node_modules --exclude dashboard --exclude .git \
  -e "ssh -i ~/.ssh/bumblebee-azure.key" \
  ./ azureuser@<PUBLIC_IP>:/tmp/bumblebee/

ssh -i ~/.ssh/bumblebee-azure.key azureuser@<PUBLIC_IP> \
  'sudo bash /tmp/bumblebee/deploy/setup-vps.sh'
```

The script installs Node 22, creates the `bumblebee` system user, copies the app
to `/opt/bumblebee`, installs production deps, installs the systemd unit, starts
it and waits for `"bot":"online"`.

Verify the IP is clean — this is the whole point of moving:

```bash
ssh -i ~/.ssh/bumblebee-azure.key azureuser@<PUBLIC_IP> \
  'curl -s localhost:10000/diag'
```

Want `"online": true`, `"status": 200`, and **no `429`**. If you see a 429, that
Azure IP is shared/dirty too: delete the VM and create another (a new VM usually
gets a new IP), or pick another region.

## 4. Cut over from Render

1. Confirm the VM reports `"bot":"online"` first.
2. Render → bumblebee → **Settings → Suspend service**. Two processes on one
   token kick each other off the gateway.
3. Delete `.github/workflows/keepalive.yml` — it pings the Render URL.

## 5. Staying inside the credit

- Set a budget alert: **Cost Management → Budgets → Add**, $50, email at 50/90%.
- **Inactivity rule:** Azure may remove compute from a student subscription that
  has had no activity for 90 days. Signing into the portal counts as activity, so
  log in every couple of months. A running bot's API calls also count.
- When the $100 runs out the subscription is **disabled, not billed**. Nothing
  charges a card. Renew by re-verifying student status, or move to a new host.

## 6. Updating the bot

`/opt/bumblebee` has no `.git`. Re-run step 3 (rsync + script); the script is
idempotent and restarts the service.

```bash
ssh -i ~/.ssh/bumblebee-azure.key azureuser@<PUBLIC_IP> \
  'journalctl -u bumblebee -f'
```
